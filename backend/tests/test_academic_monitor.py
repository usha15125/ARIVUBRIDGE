"""Unit tests for the Persistent AI Academic Monitor API & service."""

import uuid
from collections.abc import Generator
from datetime import date, datetime, timedelta, timezone
from types import SimpleNamespace
from typing import Any

import jwt
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies.auth import get_jwt_verifier
from app.api.v1.endpoints.academic_monitor import _get_monitor_db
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
from app.models.lgf import LgfConceptSnapshot
from app.models.monitoring import AcademicActivity, LearningGoal
from app.models.user import StudentProfile, User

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
            "iss": TEST_ISSUER,
            "aud": TEST_AUDIENCE,
            "role": "authenticated",
            "email": email,
            "email_verified": True,
            "iat": int(now.timestamp()),
            "exp": int((now + timedelta(minutes=30)).timestamp()),
        },
        _PRIV_KEY,
        algorithm="ES256",
        headers={"kid": "mon-kid"},
    )


def _make_monitor_env() -> tuple[TestClient, sessionmaker[Session], dict[str, uuid.UUID]]:
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    for tbl in (
        User.__table__,
        StudentProfile.__table__,
        Subject.__table__,
        Topic.__table__,
        Concept.__table__,
        ConceptPrerequisite.__table__,
        AssessmentQuestion.__table__,
        AssessmentSession.__table__,
        AssessmentEvidenceRecord.__table__,
        LgfConceptSnapshot.__table__,
        AcademicActivity.__table__,
        LearningGoal.__table__,
    ):
        tbl.create(bind=engine)

    sf = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    student_a_id = uuid.uuid4()
    student_b_id = uuid.uuid4()
    faculty_id = uuid.uuid4()
    now = datetime.now(timezone.utc)
    sess_1 = uuid.uuid4()
    sess_2 = uuid.uuid4()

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
                    preferred_language="en",
                    is_active=True,
                ),
                User(
                    id=faculty_id,
                    email="fac@college.edu",
                    full_name="Faculty User",
                    role="faculty",
                    preferred_language="en",
                    is_active=True,
                ),
                Subject(
                    id="statistics",
                    title_i18n={"en": "Statistics", "ta": "புள்ளியியல்", "hi": "सांख्यिकी"},
                    description_i18n={"en": "Core stats", "ta": "TA", "hi": "HI"},
                    estimated_minutes=10,
                ),
                Subject(
                    id="cs",
                    title_i18n={"en": "Computer Science", "ta": "கணினி அறிவியல்", "hi": "कंप्यूटर विज्ञान"},
                    description_i18n={"en": "Core CS", "ta": "TA", "hi": "HI"},
                    estimated_minutes=10,
                ),
                Topic(
                    id="stat-central",
                    subject_id="statistics",
                    name_i18n={"en": "Central Tendency", "ta": "TA", "hi": "HI"},
                    description_i18n={"en": "Desc", "ta": "TA", "hi": "HI"},
                ),
                Topic(
                    id="stat-spread",
                    subject_id="statistics",
                    name_i18n={"en": "Dispersion", "ta": "TA", "hi": "HI"},
                    description_i18n={"en": "Desc", "ta": "TA", "hi": "HI"},
                ),
                Topic(
                    id="cs-alg",
                    subject_id="cs",
                    name_i18n={"en": "Algorithms", "ta": "TA", "hi": "HI"},
                    description_i18n={"en": "Desc", "ta": "TA", "hi": "HI"},
                ),
                Concept(
                    id="stat_mean",
                    subject_id="statistics",
                    topic_id="stat-central",
                    label_i18n={"en": "Mean & Median", "ta": "சராசரி", "hi": "माध्य"},
                ),
                Concept(
                    id="stat_variance",
                    subject_id="statistics",
                    topic_id="stat-spread",
                    label_i18n={"en": "Variance", "ta": "மாறுபாடு", "hi": "प्रसरण"},
                ),
                Concept(
                    id="cs_search",
                    subject_id="cs",
                    topic_id="cs-alg",
                    label_i18n={"en": "Binary Search", "ta": "தேடல்", "hi": "खोज"},
                ),
                ConceptPrerequisite(
                    prerequisite_concept_id="stat_mean",
                    dependent_concept_id="stat_variance",
                ),
                AssessmentQuestion(
                    id="q-var",
                    subject_id="statistics",
                    topic_id="stat-spread",
                    concept_id="stat_variance",
                    difficulty="foundational",
                    prompt_i18n={"en": "Q", "ta": "Q", "hi": "Q"},
                    options_i18n=[{"id": "a", "label": {"en": "A", "ta": "A", "hi": "A"}}],
                    correct_option_id="a",
                    explanation_i18n={"en": "E", "ta": "E", "hi": "E"},
                    prerequisite_concept_ids=["stat_mean"],
                ),
                AssessmentQuestion(
                    id="q-search",
                    subject_id="cs",
                    topic_id="cs-alg",
                    concept_id="cs_search",
                    difficulty="intermediate",
                    prompt_i18n={"en": "Q", "ta": "Q", "hi": "Q"},
                    options_i18n=[{"id": "a", "label": {"en": "A", "ta": "A", "hi": "A"}}],
                    correct_option_id="a",
                    explanation_i18n={"en": "E", "ta": "E", "hi": "E"},
                    prerequisite_concept_ids=[],
                ),
                # Student A has two submitted sessions + evidence; Student B has ZERO.
                AssessmentSession(
                    id=sess_1,
                    student_id=student_a_id,
                    subject_id="statistics",
                    status="submitted",
                    selected_topic_ids=["stat-spread"],
                    question_ids=["q-var"],
                    total_questions=2,
                    correct_count=0,
                    incorrect_count=2,
                    unanswered_count=0,
                    score_percent=0.0,
                    completed_at=now - timedelta(days=2),
                    submitted_at=now - timedelta(days=2),
                ),
                AssessmentSession(
                    id=sess_2,
                    student_id=student_a_id,
                    subject_id="cs",
                    status="submitted",
                    selected_topic_ids=["cs-alg"],
                    question_ids=["q-search"],
                    total_questions=1,
                    correct_count=1,
                    incorrect_count=0,
                    unanswered_count=0,
                    score_percent=100.0,
                    completed_at=now - timedelta(days=1),
                    submitted_at=now - timedelta(days=1),
                ),
            ]
        )
        # 2 incorrect attempts on stat_variance -> needs_more_practice (prerequisite stat_mean is not_assessed!)
        for offset in (2, 1):
            db.add(
                AssessmentEvidenceRecord(
                    session_id=sess_1,
                    student_id=student_a_id,
                    subject_id="statistics",
                    topic_id="stat-spread",
                    concept_id="stat_variance",
                    question_id="q-var",
                    selected_option_id="b",
                    correct_option_id="a",
                    is_correct=False,
                    difficulty="foundational",
                    answered_at=now - timedelta(days=offset),
                )
            )
        # 1 correct attempt on cs_search -> developing (insufficient evidence for strong_evidence)
        db.add(
            AssessmentEvidenceRecord(
                session_id=sess_2,
                student_id=student_a_id,
                subject_id="cs",
                topic_id="cs-alg",
                concept_id="cs_search",
                question_id="q-search",
                selected_option_id="a",
                correct_option_id="a",
                is_correct=True,
                difficulty="intermediate",
                answered_at=now - timedelta(days=1),
            )
        )
        db.commit()

    settings = Settings(
        _env_file=None,
        supabase_url="https://demo-ref.supabase.co",
        supabase_jwt_audience=TEST_AUDIENCE,
        supabase_jwt_algorithms=["ES256", "RS256", "EdDSA"],
    )
    app = create_app(settings)

    def _override_db() -> Generator[Session, None, None]:
        db = sf()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = _override_db
    app.dependency_overrides[_get_monitor_db] = _override_db
    app.dependency_overrides[get_jwt_verifier] = lambda: SupabaseJWTVerifier(
        settings=settings, jwk_client=_FakeJWKClient()
    )
    return (
        TestClient(app),
        sf,
        {"student_a": student_a_id, "student_b": student_b_id, "faculty": faculty_id},
    )


def test_real_assessment_history_lgf_statuses_and_prerequisite_recommendations() -> None:
    client, _sf, ids = _make_monitor_env()
    headers = {"Authorization": f"Bearer {_mint_token(ids['student_a'], 'a@college.edu')}"}

    resp = client.get("/api/v1/academic-monitor/me", headers=headers)
    assert resp.status_code == 200
    data = resp.json()

    assert data["student_id"] == str(ids["student_a"])
    assert data["has_real_data"] is True
    ov = data["overview"]
    assert ov["total_completed_assessments"] == 2
    assert ov["total_submitted_evidence_records"] == 3
    assert ov["concepts_assessed"] == 2
    assert ov["total_catalog_concepts"] == 3
    assert ov["needs_more_practice_count"] == 1
    assert ov["developing_count"] == 1
    assert ov["not_assessed_count"] == 1

    # Subject progress reflects actual records strictly.
    subjects = {s["subject_id"]: s for s in data["subjects"]}
    assert subjects["statistics"]["accuracy_percent"] == 0.0
    assert subjects["statistics"]["completed_assessments"] == 1
    assert subjects["cs"]["accuracy_percent"] == 100.0

    # Chronological trend oldest -> newest
    assert len(data["assessment_trends"]) == 2
    assert data["assessment_trends"][0]["subject_id"] == "statistics"
    assert data["assessment_trends"][1]["subject_id"] == "cs"

    # Concept statuses distinguish not_assessed from needs_more_practice
    concepts = {c["concept_id"]: c for c in data["concepts"]}
    assert concepts["stat_mean"]["status"] == "not_assessed"
    assert concepts["stat_variance"]["status"] == "needs_more_practice"
    assert concepts["stat_variance"]["prerequisite_ids"] == ["stat_mean"]
    assert concepts["cs_search"]["status"] == "developing"

    # Prerequisite-based recommendation links stat_variance difficulty -> stat_mean prerequisite
    rec_codes = {r["reason_code"] for r in data["recommendations"]}
    assert "why_prereq" in rec_codes
    assert "why_evidence" in rec_codes
    prereq_rec = next(r for r in data["recommendations"] if r["reason_code"] == "why_prereq")
    assert prereq_rec["prerequisite_id"] == "stat_mean"
    assert prereq_rec["action_path"] == "/dashboard/knowledge-graph"

    # Timeline contains strictly real submitted sessions newest-first
    assert len(data["timeline"]) == 2
    assert data["timeline"][0]["subject_id"] == "cs"
    assert data["timeline"][1]["subject_id"] == "statistics"


def test_empty_assessment_history_never_fabricates_scores_or_gaps() -> None:
    client, _sf, ids = _make_monitor_env()
    headers = {"Authorization": f"Bearer {_mint_token(ids['student_b'], 'b@college.edu')}"}

    resp = client.get("/api/v1/academic-monitor/me", headers=headers)
    assert resp.status_code == 200
    data = resp.json()

    assert data["has_real_data"] is False
    assert data["overview"]["total_completed_assessments"] == 0
    assert data["overview"]["concepts_assessed"] == 0
    assert data["overview"]["needs_more_practice_count"] == 0
    assert data["assessment_trends"] == []
    assert data["timeline"] == []
    assert all(s["accuracy_percent"] is None for s in data["subjects"])
    assert all(c["status"] == "not_assessed" for c in data["concepts"])
    assert len(data["recommendations"]) == 1
    assert data["recommendations"][0]["kind"] == "start_diagnostic"


def test_goals_crud_ownership_rbac_and_activity_logging() -> None:
    client, sf, ids = _make_monitor_env()
    headers_a = {"Authorization": f"Bearer {_mint_token(ids['student_a'], 'a@college.edu')}"}
    headers_b = {"Authorization": f"Bearer {_mint_token(ids['student_b'], 'b@college.edu')}"}
    headers_fac = {"Authorization": f"Bearer {_mint_token(ids['faculty'], 'fac@college.edu')}"}

    # Unauth -> 401; Faculty -> 403
    assert client.get("/api/v1/academic-monitor/me").status_code == 401
    assert client.get("/api/v1/academic-monitor/me", headers=headers_fac).status_code == 403
    assert client.get("/api/v1/academic-monitor/goals", headers=headers_fac).status_code == 403

    # Spoofed student_id rejected -> 422
    assert (
        client.post(
            "/api/v1/academic-monitor/goals",
            headers=headers_a,
            json={
                "subject_id": "statistics",
                "title": "Revise Mean",
                "target_date": date.today().isoformat(),
                "student_id": str(ids["student_b"]),
            },
        ).status_code
        == 422
    )

    # Create goal due in 2 days -> triggers review_goal recommendation + goal_created activity
    due = (date.today() + timedelta(days=2)).isoformat()
    created = client.post(
        "/api/v1/academic-monitor/goals",
        headers=headers_a,
        json={"subject_id": "statistics", "concept_id": "stat_mean", "title": "Revise Mean", "target_date": due},
    )
    assert created.status_code == 201
    goal_id = created.json()["id"]

    mon = client.get("/api/v1/academic-monitor/me", headers=headers_a).json()
    assert mon["overview"]["active_goals_count"] == 1
    assert any(r["kind"] == "review_goal" for r in mon["recommendations"])

    # Student B cannot update or delete Student A's goal -> 404
    assert (
        client.patch(
            f"/api/v1/academic-monitor/goals/{goal_id}",
            headers=headers_b,
            json={"completed": True},
        ).status_code
        == 404
    )
    assert client.delete(f"/api/v1/academic-monitor/goals/{goal_id}", headers=headers_b).status_code == 404

    # Toggle complete -> logs goal_completed activity
    patched = client.patch(
        f"/api/v1/academic-monitor/goals/{goal_id}",
        headers=headers_a,
        json={"completed": True},
    )
    assert patched.status_code == 200
    assert patched.json()["completed"] is True
    assert patched.json()["completed_at"] is not None

    with sf() as db:
        acts = list(
            db.execute(select(AcademicActivity.activity_type)).scalars().all()
        )
        assert "goal_created" in acts
        assert "goal_completed" in acts

    # Delete goal -> 204
    assert client.delete(f"/api/v1/academic-monitor/goals/{goal_id}", headers=headers_a).status_code == 204
    assert client.get("/api/v1/academic-monitor/goals", headers=headers_a).json() == []


def test_monitor_database_error_returns_503_safely() -> None:
    client, _sf, ids = _make_monitor_env()
    headers = {"Authorization": f"Bearer {_mint_token(ids['student_a'], 'a@college.edu')}"}

    class _BrokenDb:
        def execute(self, *_args: Any, **_kwargs: Any) -> Any:
            raise OperationalError("SELECT 1", {}, Exception("sensitive db detail"))

    client.app.dependency_overrides[_get_monitor_db] = lambda: _BrokenDb()  # type: ignore[attr-defined]
    resp = client.get("/api/v1/academic-monitor/me", headers=headers)
    assert resp.status_code == 503
    assert "sensitive db detail" not in resp.text
