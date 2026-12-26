"""Unit tests for the Phase 22 Persistent Learning Analytics API & service."""

import uuid
from collections.abc import Generator
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from typing import Any

import jwt
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies.auth import get_jwt_verifier
from app.api.v1.endpoints.learning_analytics import _get_analytics_db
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
        headers={"kid": "la-kid"},
    )


def _make_analytics_env() -> tuple[TestClient, sessionmaker[Session], dict[str, uuid.UUID]]:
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
    ):
        tbl.create(bind=engine)

    sf = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    student_a_id = uuid.uuid4()
    student_b_id = uuid.uuid4()
    student_one_id = uuid.uuid4()
    faculty_id = uuid.uuid4()
    now = datetime.now(timezone.utc)

    sess_stat = uuid.uuid4()
    sess_cs = uuid.uuid4()
    sess_one = uuid.uuid4()

    with sf() as db:
        db.add_all(
            [
                User(id=student_a_id, email="a@college.edu", full_name="Student A", role="student", preferred_language="en", is_active=True),
                User(id=student_b_id, email="b@college.edu", full_name="Student B", role="student", preferred_language="en", is_active=True),
                User(id=student_one_id, email="one@college.edu", full_name="Student One", role="student", preferred_language="en", is_active=True),
                User(id=faculty_id, email="fac@college.edu", full_name="Faculty", role="faculty", preferred_language="en", is_active=True),
                Subject(id="statistics", title_i18n={"en": "Statistics", "ta": "புள்ளியியல்", "hi": "सांख्यिकी"}, description_i18n={"en": "Stats"}, estimated_minutes=10),
                Subject(id="cs", title_i18n={"en": "Computer Science", "ta": "கணினி அறிவியல்", "hi": "कंप्यूटर विज्ञान"}, description_i18n={"en": "CS"}, estimated_minutes=10),
                Subject(id="ds", title_i18n={"en": "Data Science", "ta": "தரவு அறிவியல்", "hi": "डेटा विज्ञान"}, description_i18n={"en": "DS"}, estimated_minutes=10),
                Topic(id="t-stat-1", subject_id="statistics", name_i18n={"en": "Central"}, description_i18n={"en": "D"}),
                Topic(id="t-stat-2", subject_id="statistics", name_i18n={"en": "Spread"}, description_i18n={"en": "D"}),
                Topic(id="t-cs-1", subject_id="cs", name_i18n={"en": "Algorithms"}, description_i18n={"en": "D"}),
                Topic(id="t-ds-1", subject_id="ds", name_i18n={"en": "ML"}, description_i18n={"en": "D"}),
                Concept(id="stat_mean", subject_id="statistics", topic_id="t-stat-1", label_i18n={"en": "Mean", "ta": "சராசரி", "hi": "माध्य"}),
                Concept(id="stat_var", subject_id="statistics", topic_id="t-stat-2", label_i18n={"en": "Variance", "ta": "மாறுபாடு", "hi": "प्रसरण"}),
                Concept(id="cs_algo", subject_id="cs", topic_id="t-cs-1", label_i18n={"en": "Sorting", "ta": "வரிசைப்படுத்தல்", "hi": "सॉर्टिंग"}),
                Concept(id="ds_reg", subject_id="ds", topic_id="t-ds-1", label_i18n={"en": "Regression", "ta": "பின்னடைவு", "hi": "रिग्रेशन"}),
                ConceptPrerequisite(prerequisite_concept_id="stat_mean", dependent_concept_id="stat_var"),
                AssessmentQuestion(id="q-var", subject_id="statistics", topic_id="t-stat-2", concept_id="stat_var", difficulty="foundational", prompt_i18n={"en": "Q"}, options_i18n=[{"id": "a", "label": {"en": "A"}}], correct_option_id="a", explanation_i18n={"en": "E"}, prerequisite_concept_ids=["stat_mean"]),
                AssessmentQuestion(id="q-algo", subject_id="cs", topic_id="t-cs-1", concept_id="cs_algo", difficulty="intermediate", prompt_i18n={"en": "Q"}, options_i18n=[{"id": "a", "label": {"en": "A"}}], correct_option_id="a", explanation_i18n={"en": "E"}, prerequisite_concept_ids=[]),
                AssessmentQuestion(id="q-reg", subject_id="ds", topic_id="t-ds-1", concept_id="ds_reg", difficulty="applied", prompt_i18n={"en": "Q"}, options_i18n=[{"id": "a", "label": {"en": "A"}}], correct_option_id="a", explanation_i18n={"en": "E"}, prerequisite_concept_ids=[]),
                # Student A: 2 submitted sessions (Stats 0/2, CS 2/2). DS unassessed!
                AssessmentSession(id=sess_stat, student_id=student_a_id, subject_id="statistics", status="submitted", selected_topic_ids=["t-stat-2"], question_ids=["q-var"], total_questions=2, correct_count=0, incorrect_count=2, unanswered_count=0, score_percent=0.0, completed_at=now - timedelta(days=3), submitted_at=now - timedelta(days=3)),
                AssessmentSession(id=sess_cs, student_id=student_a_id, subject_id="cs", status="submitted", selected_topic_ids=["t-cs-1"], question_ids=["q-algo"], total_questions=2, correct_count=2, incorrect_count=0, unanswered_count=0, score_percent=100.0, completed_at=now - timedelta(days=1), submitted_at=now - timedelta(days=1)),
                # Student One: only 1 submitted session -> insufficient trend!
                AssessmentSession(id=sess_one, student_id=student_one_id, subject_id="ds", status="submitted", selected_topic_ids=["t-ds-1"], question_ids=["q-reg"], total_questions=1, correct_count=1, incorrect_count=0, unanswered_count=0, score_percent=100.0, completed_at=now - timedelta(days=1), submitted_at=now - timedelta(days=1)),
            ]
        )
        # Student A evidence: 2 wrong on stat_var (needs_more_practice), 2 right on cs_algo (strong_evidence)
        for d in (3, 2):
            db.add(AssessmentEvidenceRecord(session_id=sess_stat, student_id=student_a_id, subject_id="statistics", topic_id="t-stat-2", concept_id="stat_var", question_id="q-var", selected_option_id="b", correct_option_id="a", is_correct=False, difficulty="foundational", answered_at=now - timedelta(days=d)))
        for d in (1, 1):
            db.add(AssessmentEvidenceRecord(session_id=sess_cs, student_id=student_a_id, subject_id="cs", topic_id="t-cs-1", concept_id="cs_algo", question_id="q-algo", selected_option_id="a", correct_option_id="a", is_correct=True, difficulty="intermediate", answered_at=now - timedelta(days=d)))
        # Student One: 1 right on ds_reg (developing, single attempt)
        db.add(AssessmentEvidenceRecord(session_id=sess_one, student_id=student_one_id, subject_id="ds", topic_id="t-ds-1", concept_id="ds_reg", question_id="q-reg", selected_option_id="a", correct_option_id="a", is_correct=True, difficulty="applied", answered_at=now - timedelta(days=1)))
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
    app.dependency_overrides[_get_analytics_db] = _override_db
    app.dependency_overrides[get_jwt_verifier] = lambda: SupabaseJWTVerifier(
        settings=settings, jwk_client=_FakeJWKClient()
    )
    return (
        TestClient(app),
        sf,
        {"student_a": student_a_id, "student_b": student_b_id, "student_one": student_one_id, "faculty": faculty_id},
    )


def test_real_analytics_accuracy_distribution_subjects_trends_and_insights() -> None:
    client, _sf, ids = _make_analytics_env()
    headers = {"Authorization": f"Bearer {_mint_token(ids['student_a'], 'a@college.edu')}"}

    resp = client.get("/api/v1/learning-analytics/me", headers=headers)
    assert resp.status_code == 200
    data = resp.json()

    assert data["student_id"] == str(ids["student_a"])
    assert data["has_real_data"] is True
    assert data["has_sufficient_trend"] is True

    # Overall accuracy: 2 correct / 4 submitted = 50.0%
    ov = data["overview"]
    assert ov["total_submitted_assessments"] == 2
    assert ov["total_submitted_answers"] == 4
    assert ov["correct_answers"] == 2
    assert ov["incorrect_answers"] == 2
    assert ov["overall_accuracy_percent"] == 50.0
    assert ov["concepts_assessed"] == 2
    assert ov["total_catalog_concepts"] == 4
    assert ov["evidence_coverage_percent"] == 50.0
    assert ov["reassessed_concepts_count"] == 2

    # LGF distribution separates all 4 statuses honestly
    dist = data["status_distribution"]
    assert dist["strong_evidence"] == 1
    assert dist["needs_more_practice"] == 1
    assert dist["developing"] == 0
    assert dist["not_assessed"] == 2

    # Subject-wise analytics: Statistics 0%, CS 100%, Data Science null (unassessed != 0%)
    subjects = {s["subject_id"]: s for s in data["subjects"]}
    assert subjects["statistics"]["accuracy_percent"] == 0.0
    assert subjects["statistics"]["completed_assessments"] == 1
    assert subjects["cs"]["accuracy_percent"] == 100.0
    assert subjects["ds"]["accuracy_percent"] is None
    assert subjects["ds"]["completed_assessments"] == 0

    # Chronological trend oldest -> newest
    assert [pt["subject_id"] for pt in data["progress_over_time"]] == ["statistics", "cs"]

    # Rule-based insights include prerequisite_link (stat_var -> stat_mean) and strong_evidence
    kinds = {ins["kind"] for ins in data["insights"]}
    assert "prerequisite_link" in kinds
    assert "strong_evidence" in kinds

    # Subject filter scopes analytics cleanly
    filtered = client.get("/api/v1/learning-analytics/me?subject_id=statistics", headers=headers)
    assert filtered.status_code == 200
    assert filtered.json()["overview"]["total_submitted_answers"] == 2
    assert filtered.json()["overview"]["overall_accuracy_percent"] == 0.0
    assert len(filtered.json()["subjects"]) == 1

    # Unknown subject -> 404
    assert client.get("/api/v1/learning-analytics/me?subject_id=unknown", headers=headers).status_code == 404


def test_empty_student_records_and_insufficient_trend() -> None:
    client, _sf, ids = _make_analytics_env()

    # Student B: zero records
    headers_b = {"Authorization": f"Bearer {_mint_token(ids['student_b'], 'b@college.edu')}"}
    data_b = client.get("/api/v1/learning-analytics/me", headers=headers_b).json()
    assert data_b["has_real_data"] is False
    assert data_b["has_sufficient_trend"] is False
    assert data_b["overview"]["overall_accuracy_percent"] is None
    assert data_b["progress_over_time"] == []
    assert all(s["accuracy_percent"] is None for s in data_b["subjects"])
    assert data_b["status_distribution"]["not_assessed"] == 4
    assert data_b["status_distribution"]["needs_more_practice"] == 0
    assert data_b["insights"][0]["kind"] == "no_data"

    # Student One: single submitted assessment -> insufficient trend (< 2 sessions)
    headers_one = {"Authorization": f"Bearer {_mint_token(ids['student_one'], 'one@college.edu')}"}
    data_one = client.get("/api/v1/learning-analytics/me", headers=headers_one).json()
    assert data_one["has_real_data"] is True
    assert data_one["has_sufficient_trend"] is False
    assert len(data_one["progress_over_time"]) == 1
    assert any(ins["kind"] == "needs_more_attempts" for ins in data_one["insights"])


def test_analytics_rbac_isolation_and_db_error_handling() -> None:
    client, _sf, ids = _make_analytics_env()
    assert client.get("/api/v1/learning-analytics/me").status_code == 401

    fac_headers = {"Authorization": f"Bearer {_mint_token(ids['faculty'], 'fac@college.edu')}"}
    assert client.get("/api/v1/learning-analytics/me", headers=fac_headers).status_code == 403

    # Safe 503 on database error
    a_headers = {"Authorization": f"Bearer {_mint_token(ids['student_a'], 'a@college.edu')}"}

    class _BrokenDb:
        def execute(self, *_args: Any, **_kwargs: Any) -> Any:
            raise OperationalError("SELECT 1", {}, Exception("private db error"))

    client.app.dependency_overrides[_get_analytics_db] = lambda: _BrokenDb()  # type: ignore[attr-defined]
    resp = client.get("/api/v1/learning-analytics/me", headers=a_headers)
    assert resp.status_code == 503
    assert "private db error" not in resp.text
