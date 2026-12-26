"""Unit tests for persistent diagnostic assessments, hidden answer keys, scoring, and ownership."""

import uuid
from collections.abc import Generator
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from typing import Any

import jwt
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, func, select
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies.auth import get_jwt_verifier
from app.core.config import Settings
from app.core.database import get_db
from app.core.security import SupabaseJWTVerifier
from app.main import create_app
from app.models.assessment import (
    AssessmentEvidenceRecord,
    AssessmentQuestion,
    AssessmentSession,
)
from app.models.curriculum import Concept, ConceptPrerequisite, Subject, Topic
from app.models.user import ClassEnrollment, FacultyClass, StudentProfile, User
from app.scripts.seed_assessment_bank import load_question_bank_json, seed_assessment_bank

TEST_ISSUER = "https://demo-ref.supabase.co/auth/v1"
TEST_AUDIENCE = "authenticated"

_PRIV_KEY = ec.generate_private_key(ec.SECP256R1())
_PUB_KEY = _PRIV_KEY.public_key()


class _FakeJWKClient:
    def get_signing_key_from_jwt(self, _token: str) -> Any:
        return SimpleNamespace(key=_PUB_KEY)


def _mint_token(sub: uuid.UUID, email: str) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {
            "sub": str(sub),
            "email": email,
            "email_verified": True,
            "iss": TEST_ISSUER,
            "aud": TEST_AUDIENCE,
            "role": "authenticated",
            "iat": int(now.timestamp()),
            "exp": int((now + timedelta(minutes=15)).timestamp()),
        },
        _PRIV_KEY,
        algorithm="ES256",
        headers={"kid": "assess-kid"},
    )


def _setup_app() -> tuple[TestClient, sessionmaker[Session], uuid.UUID, uuid.UUID, uuid.UUID]:
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    for tbl in (
        User.__table__,
        StudentProfile.__table__,
        FacultyClass.__table__,
        ClassEnrollment.__table__,
        Subject.__table__,
        Topic.__table__,
        Concept.__table__,
        ConceptPrerequisite.__table__,
        AssessmentQuestion.__table__,
        AssessmentSession.__table__,
        AssessmentEvidenceRecord.__table__,
    ):
        tbl.create(bind=engine)

    sf = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    student_a_id = uuid.uuid4()
    student_b_id = uuid.uuid4()
    faculty_id = uuid.uuid4()
    with sf() as db:
        db.add_all(
            [
                User(
                    id=student_a_id,
                    email="a@college.edu",
                    full_name="Student A",
                    role="student",
                    preferred_language="en",
                    is_active=True,
                ),
                User(
                    id=student_b_id,
                    email="b@college.edu",
                    full_name="Student B",
                    role="student",
                    preferred_language="ta",
                    is_active=True,
                ),
                User(
                    id=faculty_id,
                    email="prof@college.edu",
                    full_name="Faculty",
                    role="faculty",
                    preferred_language="en",
                    is_active=True,
                ),
            ]
        )
        db.commit()
        seed_assessment_bank(db)

    settings = Settings(
        _env_file=None,
        supabase_url="https://demo-ref.supabase.co",
        supabase_jwt_audience=TEST_AUDIENCE,
        supabase_jwt_algorithms=["ES256", "RS256", "EdDSA"],
    )
    app = create_app(settings)

    def _override_db() -> Generator[Session, None, None]:
        session = sf()
        try:
            yield session
        finally:
            session.close()

    def _override_verifier() -> SupabaseJWTVerifier:
        return SupabaseJWTVerifier(settings=settings, jwk_client=_FakeJWKClient())

    app.dependency_overrides[get_db] = _override_db
    app.dependency_overrides[get_jwt_verifier] = _override_verifier
    return TestClient(app), sf, student_a_id, student_b_id, faculty_id


def test_seed_assessment_bank_is_idempotent_and_preserves_15_questions() -> None:
    _client, sf, _a, _b, _f = _setup_app()
    with sf() as db:
        first_subjects = db.execute(select(func.count(Subject.id))).scalar_one()
        first_topics = db.execute(select(func.count(Topic.id))).scalar_one()
        first_questions = db.execute(select(func.count(AssessmentQuestion.id))).scalar_one()
        assert first_subjects == 3
        assert first_topics == 15
        assert first_questions == 15

        # Running seed a second time inserts 0 duplicates and reports 0 conflicts.
        second = seed_assessment_bank(db)
        assert second.subjects_added == 0
        assert second.topics_added == 0
        assert second.concepts_added == 0
        assert second.prerequisites_added == 0
        assert second.questions_added == 0
        assert second.skipped_existing > 0
        assert second.conflicts == []
        assert db.execute(select(func.count(AssessmentQuestion.id))).scalar_one() == 15


def test_seed_assessment_bank_never_overwrites_manual_edits_and_reports_conflicts() -> None:
    _client, sf, _a, _b, _f = _setup_app()
    with sf() as db:
        # Simulate manual edits on an existing subject and question.
        subj = db.get(Subject, "statistics")
        assert subj is not None
        subj.estimated_minutes = 99

        first_q = db.execute(select(AssessmentQuestion).order_by(AssessmentQuestion.id)).scalars().first()
        assert first_q is not None
        custom_prompt = {"en": "Manually edited prompt", "ta": "தனிப்பயன்", "hi": "संपादित"}
        first_q.prompt_i18n = custom_prompt
        edited_qid = first_q.id
        db.commit()

        summary = seed_assessment_bank(db)
        assert summary.subjects_added == 0
        assert summary.topics_added == 0
        assert summary.concepts_added == 0
        assert summary.questions_added == 0
        assert "subjects:statistics" in summary.conflicts
        assert f"assessment_questions:{edited_qid}" in summary.conflicts

        # Confirm manual edits are preserved completely untouched.
        db.expire_all()
        reloaded_subj = db.get(Subject, "statistics")
        reloaded_q = db.get(AssessmentQuestion, edited_qid)
        assert reloaded_subj is not None and reloaded_subj.estimated_minutes == 99
        assert reloaded_q is not None and reloaded_q.prompt_i18n == custom_prompt
        assert db.execute(select(func.count(AssessmentQuestion.id))).scalar_one() == 15


def test_question_retrieval_never_exposes_answer_keys_or_explanations() -> None:
    client, _sf, a_id, _b, _f = _setup_app()
    headers = {"Authorization": f"Bearer {_mint_token(a_id, 'a@college.edu')}"}

    subjects = client.get("/api/v1/assessments/subjects", headers=headers)
    assert subjects.status_code == 200
    assert len(subjects.json()) == 3

    topics = client.get("/api/v1/assessments/subjects/statistics/topics", headers=headers)
    assert topics.status_code == 200
    assert len(topics.json()) == 5

    questions_resp = client.get(
        "/api/v1/assessments/questions?subject_id=statistics",
        headers=headers,
    )
    assert questions_resp.status_code == 200
    questions = questions_resp.json()
    assert len(questions) == 5
    for q in questions:
        assert "correct_option_id" not in q
        assert "correctOptionId" not in q
        assert "explanation" not in q
        assert "explanation_i18n" not in q
        assert {"en", "ta", "hi"}.issubset(set(q["prompt"].keys()))
        assert len(q["options"]) == 4


def test_session_create_submit_server_scoring_and_duplicate_protection() -> None:
    client, sf, a_id, _b, _f = _setup_app()
    headers = {"Authorization": f"Bearer {_mint_token(a_id, 'a@college.edu')}"}
    bank = load_question_bank_json()
    stat_questions = [q for q in bank["questions"] if q["subjectId"] == "statistics"]

    # Create session (and reject spoofed student_id).
    spoof = client.post(
        "/api/v1/assessments/sessions",
        headers=headers,
        json={"subject_id": "statistics", "student_id": str(uuid.uuid4())},
    )
    assert spoof.status_code == 422

    created_resp = client.post(
        "/api/v1/assessments/sessions",
        headers=headers,
        json={"subject_id": "statistics", "topic_ids": [q["topicId"] for q in stat_questions[:3]]},
    )
    assert created_resp.status_code == 201
    created = created_resp.json()
    session_id = created["session_id"]
    assert created["status"] == "in_progress"
    assert len(created["questions"]) == 3
    for q in created["questions"]:
        assert "correct_option_id" not in q
        assert "explanation" not in q

    # Results are blocked before submission (409).
    pre_results = client.get(f"/api/v1/assessments/sessions/{session_id}/results", headers=headers)
    assert pre_results.status_code == 409

    # Reject client-supplied score spoofing.
    bad_submit = client.post(
        f"/api/v1/assessments/sessions/{session_id}/submit",
        headers=headers,
        json={"answers": {}, "score_percent": 100},
    )
    assert bad_submit.status_code == 422

    # Submit 2 right answers + 1 wrong answer -> server must calculate 66.67%.
    session_qids = [q["id"] for q in created["questions"]]
    by_id = {q["id"]: q for q in bank["questions"]}
    answers: dict[str, str] = {}
    for idx, qid in enumerate(session_qids):
        correct_id = by_id[qid]["correctOptionId"]
        if idx < 2:
            answers[qid] = correct_id
        else:
            wrong_id = next(opt["id"] for opt in by_id[qid]["options"] if opt["id"] != correct_id)
            answers[qid] = wrong_id

    submit_resp = client.post(
        f"/api/v1/assessments/sessions/{session_id}/submit",
        headers=headers,
        json={"answers": answers},
    )
    assert submit_resp.status_code == 200
    res = submit_resp.json()
    assert res["status"] == "submitted"
    assert res["student_id"] == str(a_id)
    assert res["correct_count"] == 2
    assert res["incorrect_count"] == 1
    assert res["score_percent"] == 66.67
    assert len(res["reviews"]) == 3
    assert len(res["evidence_records"]) == 3
    # Explanations appear only after submission.
    assert "explanation" in res["reviews"][0]
    assert "attempt_id" in res["evidence_records"][0]
    assert res["evidence_records"][0]["student_id"] == str(a_id)

    # Duplicate submit rejected (409).
    dup = client.post(
        f"/api/v1/assessments/sessions/{session_id}/submit",
        headers=headers,
        json={"answers": answers},
    )
    assert dup.status_code == 409

    # History contains only this student's submitted session.
    hist = client.get("/api/v1/assessments/sessions", headers=headers)
    assert hist.status_code == 200
    assert len(hist.json()) == 1
    assert hist.json()[0]["session_id"] == session_id
    assert hist.json()[0]["score_percent"] == 66.67

    with sf() as db:
        assert db.execute(select(func.count(AssessmentEvidenceRecord.id))).scalar_one() == 3


def test_invalid_questions_and_options_rejected_with_422() -> None:
    client, _sf, a_id, _b, _f = _setup_app()
    headers = {"Authorization": f"Bearer {_mint_token(a_id, 'a@college.edu')}"}

    created = client.post(
        "/api/v1/assessments/sessions",
        headers=headers,
        json={"subject_id": "statistics"},
    ).json()
    session_id = created["session_id"]
    valid_qid = created["questions"][0]["id"]

    # Unknown question ID.
    bad_q = client.post(
        f"/api/v1/assessments/sessions/{session_id}/submit",
        headers=headers,
        json={"answers": {"nonexistent-q": "a"}},
    )
    assert bad_q.status_code == 422

    # Unknown option ID.
    bad_opt = client.post(
        f"/api/v1/assessments/sessions/{session_id}/submit",
        headers=headers,
        json={"answers": {valid_qid: "invalid-option"}},
    )
    assert bad_opt.status_code == 422


def test_student_ownership_and_faculty_restrictions() -> None:
    client, _sf, a_id, b_id, faculty_id = _setup_app()
    headers_a = {"Authorization": f"Bearer {_mint_token(a_id, 'a@college.edu')}"}
    headers_b = {"Authorization": f"Bearer {_mint_token(b_id, 'b@college.edu')}"}
    headers_f = {"Authorization": f"Bearer {_mint_token(faculty_id, 'prof@college.edu')}"}

    # Unauthenticated -> 401.
    assert client.get("/api/v1/assessments/subjects").status_code == 401
    assert client.post("/api/v1/assessments/sessions", json={"subject_id": "statistics"}).status_code == 401

    # Faculty cannot create student assessment sessions -> 403.
    assert (
        client.post(
            "/api/v1/assessments/sessions",
            headers=headers_f,
            json={"subject_id": "statistics"},
        ).status_code
        == 403
    )

    # Student A creates a session; Student B cannot submit or read results (404) or see it in history.
    session_id = client.post(
        "/api/v1/assessments/sessions",
        headers=headers_a,
        json={"subject_id": "computer_science"},
    ).json()["session_id"]

    assert (
        client.post(
            f"/api/v1/assessments/sessions/{session_id}/submit",
            headers=headers_b,
            json={"answers": {}},
        ).status_code
        == 404
    )
    assert (
        client.get(f"/api/v1/assessments/sessions/{session_id}/results", headers=headers_b).status_code
        == 404
    )
    assert client.get("/api/v1/assessments/sessions", headers=headers_b).json() == []


def test_assessment_database_error_returns_503_safely() -> None:
    client, _sf, a_id, _b, _f = _setup_app()
    headers = {"Authorization": f"Bearer {_mint_token(a_id, 'a@college.edu')}"}
    from app.services import assessment_service

    original = assessment_service.select

    def _boom(*_args: Any, **_kwargs: Any) -> Any:
        raise OperationalError("SELECT 1", {}, Exception("secret db detail"))

    assessment_service.select = _boom  # type: ignore[assignment]
    try:
        resp = client.get("/api/v1/assessments/subjects", headers=headers)
        assert resp.status_code == 503
        assert "secret db detail" not in resp.text
    finally:
        assessment_service.select = original  # type: ignore[assignment]
