"""Unit tests for the Phase 23 Persistent Faculty Intelligence Dashboard API."""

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
from app.api.v1.endpoints.faculty import _get_faculty_db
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
from app.models.monitoring import FacultyInterventionNote
from app.models.user import ClassEnrollment, FacultyClass, StudentProfile, User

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
        headers={"kid": "fac-kid"},
    )


def _make_faculty_env() -> tuple[TestClient, sessionmaker[Session], dict[str, uuid.UUID]]:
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
        LgfConceptSnapshot.__table__,
        FacultyInterventionNote.__table__,
    ):
        tbl.create(bind=engine)

    sf = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    fac_a = uuid.uuid4()
    fac_b = uuid.uuid4()
    fac_empty = uuid.uuid4()
    stu_a = uuid.uuid4()
    stu_b = uuid.uuid4()
    cls_a = uuid.uuid4()
    cls_b = uuid.uuid4()
    sess_a = uuid.uuid4()
    now = datetime.now(timezone.utc)

    with sf() as db:
        db.add_all(
            [
                User(id=fac_a, email="fa@college.edu", full_name="Prof A", role="faculty", preferred_language="en", is_active=True),
                User(id=fac_b, email="fb@college.edu", full_name="Prof B", role="faculty", preferred_language="en", is_active=True),
                User(id=fac_empty, email="fc@college.edu", full_name="Prof Empty", role="faculty", preferred_language="en", is_active=True),
                User(id=stu_a, email="sa@college.edu", full_name="Student Alpha", role="student", institution="Epistara College", preferred_language="ta", is_active=True),
                User(id=stu_b, email="sb@college.edu", full_name="Student Beta", role="student", institution="Epistara College", preferred_language="en", is_active=True),
                StudentProfile(user_id=stu_a, degree="MSc Data Science", department="Data Science", semester="1"),
                FacultyClass(id=cls_a, code="DS-101", name_i18n={"en": "MSc DS Sem 1", "ta": "DS 1", "hi": "DS 1"}, programme_i18n={"en": "MSc DS"}, faculty_user_id=fac_a),
                FacultyClass(id=cls_b, code="CS-201", name_i18n={"en": "BSc CS Sem 2"}, programme_i18n={"en": "BSc CS"}, faculty_user_id=fac_b),
                ClassEnrollment(class_id=cls_a, student_id=stu_a),
                ClassEnrollment(class_id=cls_b, student_id=stu_b),
                Subject(id="statistics", title_i18n={"en": "Statistics", "ta": "புள்ளியியல்", "hi": "सांख्यिकी"}, description_i18n={"en": "Stats"}, estimated_minutes=10),
                Topic(id="t-1", subject_id="statistics", name_i18n={"en": "Central"}, description_i18n={"en": "D"}),
                Topic(id="t-2", subject_id="statistics", name_i18n={"en": "Spread"}, description_i18n={"en": "D"}),
                Concept(id="stat_mean", subject_id="statistics", topic_id="t-1", label_i18n={"en": "Mean", "ta": "சராசரி", "hi": "माध्य"}),
                Concept(id="stat_var", subject_id="statistics", topic_id="t-2", label_i18n={"en": "Variance", "ta": "மாறுபாடு", "hi": "प्रसरण"}),
                ConceptPrerequisite(prerequisite_concept_id="stat_mean", dependent_concept_id="stat_var"),
                AssessmentQuestion(id="q-var", subject_id="statistics", topic_id="t-2", concept_id="stat_var", difficulty="foundational", prompt_i18n={"en": "Q"}, options_i18n=[{"id": "a", "label": {"en": "A"}}], correct_option_id="a", explanation_i18n={"en": "E"}, prerequisite_concept_ids=["stat_mean"]),
                AssessmentSession(id=sess_a, student_id=stu_a, subject_id="statistics", status="submitted", selected_topic_ids=["t-2"], question_ids=["q-var"], total_questions=2, correct_count=0, incorrect_count=2, unanswered_count=0, score_percent=0.0, completed_at=now - timedelta(days=1), submitted_at=now - timedelta(days=1)),
            ]
        )
        for _ in range(2):
            db.add(AssessmentEvidenceRecord(session_id=sess_a, student_id=stu_a, subject_id="statistics", topic_id="t-2", concept_id="stat_var", question_id="q-var", selected_option_id="b", correct_option_id="a", is_correct=False, difficulty="foundational", answered_at=now - timedelta(days=1)))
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
    app.dependency_overrides[_get_faculty_db] = _override_db
    app.dependency_overrides[get_jwt_verifier] = lambda: SupabaseJWTVerifier(
        settings=settings, jwk_client=_FakeJWKClient()
    )
    return (
        TestClient(app),
        sf,
        {"fac_a": fac_a, "fac_b": fac_b, "fac_empty": fac_empty, "stu_a": stu_a, "stu_b": stu_b, "cls_a": cls_a, "cls_b": cls_b},
    )


def test_faculty_dashboard_classes_evidence_and_support_insights() -> None:
    client, _sf, ids = _make_faculty_env()
    headers_a = {"Authorization": f"Bearer {_mint_token(ids['fac_a'], 'fa@college.edu')}"}

    classes = client.get("/api/v1/faculty/classes", headers=headers_a)
    assert classes.status_code == 200
    assert len(classes.json()) == 1
    assert classes.json()[0]["code"] == "DS-101"
    assert classes.json()[0]["enrolled_students_count"] == 1
    assert classes.json()[0]["submitted_assessments_count"] == 1

    dash = client.get(f"/api/v1/faculty/dashboard?class_id={ids['cls_a']}", headers=headers_a)
    assert dash.status_code == 200
    body = dash.json()
    assert body["faculty_id"] == str(ids["fac_a"])
    assert body["overview"]["assigned_classes_count"] == 1
    assert body["overview"]["total_enrolled_students"] == 1
    assert body["overview"]["total_submitted_assessments"] == 1
    assert body["overview"]["concepts_requiring_attention_count"] == 1
    assert body["students"][0]["full_name"] == "Student Alpha"
    assert body["students"][0]["accuracy_percent"] == 0.0
    assert any(i["kind"] == "prerequisite_review" and i["prerequisite_id"] == "stat_mean" for i in body["support_insights"])

    # Authorized student detail
    detail = client.get(
        f"/api/v1/faculty/classes/{ids['cls_a']}/students/{ids['stu_a']}",
        headers=headers_a,
    )
    assert detail.status_code == 200
    d = detail.json()
    assert d["degree"] == "MSc Data Science"
    assert d["submitted_assessments_count"] == 1
    assert d["overall_accuracy_percent"] == 0.0
    assert len(d["recent_assessments"]) == 1


def test_faculty_empty_classes_and_no_assessments_honest_states() -> None:
    client, _sf, ids = _make_faculty_env()

    # Faculty with zero assigned classes
    headers_empty = {"Authorization": f"Bearer {_mint_token(ids['fac_empty'], 'fc@college.edu')}"}
    d_empty = client.get("/api/v1/faculty/dashboard", headers=headers_empty).json()
    assert d_empty["overview"]["has_assigned_classes"] is False
    assert d_empty["overview"]["assigned_classes_count"] == 0
    assert d_empty["classes"] == []
    assert d_empty["support_insights"][0]["kind"] == "no_classes"

    # Faculty B has assigned class + enrolled student with ZERO assessments
    headers_b = {"Authorization": f"Bearer {_mint_token(ids['fac_b'], 'fb@college.edu')}"}
    d_b = client.get("/api/v1/faculty/dashboard", headers=headers_b).json()
    assert d_b["overview"]["has_assigned_classes"] is True
    assert d_b["overview"]["has_real_activity"] is False
    assert d_b["overview"]["total_enrolled_students"] == 1
    assert d_b["students"][0]["full_name"] == "Student Beta"
    assert d_b["students"][0]["accuracy_percent"] is None
    assert d_b["support_insights"][0]["kind"] == "no_assessments"
    assert all(s["accuracy_percent"] is None for s in d_b["subject_summaries"])


def test_faculty_rbac_isolation_enrollment_checks_and_503() -> None:
    client, _sf, ids = _make_faculty_env()
    headers_a = {"Authorization": f"Bearer {_mint_token(ids['fac_a'], 'fa@college.edu')}"}
    headers_stu = {"Authorization": f"Bearer {_mint_token(ids['stu_a'], 'sa@college.edu')}"}

    # Unauthenticated -> 401; Student -> 403
    assert client.get("/api/v1/faculty/dashboard").status_code == 401
    assert client.get("/api/v1/faculty/classes").status_code == 401
    assert client.get("/api/v1/faculty/dashboard", headers=headers_stu).status_code == 403
    assert client.get("/api/v1/faculty/classes", headers=headers_stu).status_code == 403

    # Faculty A cannot access Faculty B's class -> 404
    assert client.get(f"/api/v1/faculty/dashboard?class_id={ids['cls_b']}", headers=headers_a).status_code == 404

    # Faculty A cannot access non-enrolled Student B inside Class A -> 404
    assert client.get(f"/api/v1/faculty/classes/{ids['cls_a']}/students/{ids['stu_b']}", headers=headers_a).status_code == 404

    # Faculty A cannot access Student B inside Faculty B's Class B -> 404
    assert client.get(f"/api/v1/faculty/classes/{ids['cls_b']}/students/{ids['stu_b']}", headers=headers_a).status_code == 404

    # Database error -> safe 503
    class _BrokenDb:
        def execute(self, *_args: Any, **_kwargs: Any) -> Any:
            raise OperationalError("SELECT 1", {}, Exception("secret db detail"))

    client.app.dependency_overrides[_get_faculty_db] = lambda: _BrokenDb()  # type: ignore[attr-defined]
    resp = client.get("/api/v1/faculty/dashboard", headers=headers_a)
    assert resp.status_code == 503
    assert "secret db detail" not in resp.text


def test_class_creation_enrollment_by_email_duplicates_and_safe_removal() -> None:
    client, sf, ids = _make_faculty_env()
    headers_a = {"Authorization": f"Bearer {_mint_token(ids['fac_a'], 'fa@college.edu')}"}
    headers_b = {"Authorization": f"Bearer {_mint_token(ids['fac_b'], 'fb@college.edu')}"}
    headers_stu = {"Authorization": f"Bearer {_mint_token(ids['stu_a'], 'sa@college.edu')}"}

    # List real subjects
    subjs = client.get("/api/v1/faculty/subjects", headers=headers_a)
    assert subjs.status_code == 200
    assert subjs.json()[0]["id"] == "statistics"

    # Spoofed faculty_user_id rejected -> 422
    assert (
        client.post(
            "/api/v1/faculty/classes",
            headers=headers_a,
            json={
                "class_name": "Injected",
                "subject_id": "statistics",
                "academic_year": "2026-27",
                "semester": "1",
                "faculty_user_id": str(ids["fac_b"]),
            },
        ).status_code
        == 422
    )

    # Unknown subject -> 404
    assert (
        client.post(
            "/api/v1/faculty/classes",
            headers=headers_a,
            json={
                "class_name": "Bad Subject",
                "subject_id": "nonexistent",
                "academic_year": "2026-27",
                "semester": "1",
            },
        ).status_code
        == 404
    )

    # Valid class creation
    created = client.post(
        "/api/v1/faculty/classes",
        headers=headers_a,
        json={
            "class_name": "Stats Foundation Batch",
            "code": "STAT-2026A",
            "subject_id": "statistics",
            "academic_year": "2026-27",
            "semester": "1",
        },
    )
    assert created.status_code == 201
    new_cls = created.json()
    new_cls_id = new_cls["id"]
    assert new_cls["code"] == "STAT-2026A"
    assert new_cls["subject_id"] == "statistics"
    assert new_cls["academic_year"] == "2026-27"
    assert new_cls["semester"] == "1"

    # Duplicate code -> 409
    assert (
        client.post(
            "/api/v1/faculty/classes",
            headers=headers_a,
            json={
                "class_name": "Dup Code",
                "code": "STAT-2026A",
                "subject_id": "statistics",
                "academic_year": "2026-27",
                "semester": "1",
            },
        ).status_code
        == 409
    )

    # Student cannot create or manage classes -> 403
    assert (
        client.post(
            "/api/v1/faculty/classes",
            headers=headers_stu,
            json={
                "class_name": "Student Try",
                "subject_id": "statistics",
                "academic_year": "2026-27",
                "semester": "1",
            },
        ).status_code
        == 403
    )

    # Cross-faculty class detail & enroll attempts -> 404
    assert client.get(f"/api/v1/faculty/classes/{new_cls_id}", headers=headers_b).status_code == 404
    assert (
        client.post(
            f"/api/v1/faculty/classes/{new_cls_id}/enrollments",
            headers=headers_b,
            json={"student_email": "sa@college.edu"},
        ).status_code
        == 404
    )

    # Unknown email -> 404 (must NOT invent fake student account)
    assert (
        client.post(
            f"/api/v1/faculty/classes/{new_cls_id}/enrollments",
            headers=headers_a,
            json={"student_email": "ghost@college.edu"},
        ).status_code
        == 404
    )

    # Enrolling a faculty email -> 422
    assert (
        client.post(
            f"/api/v1/faculty/classes/{new_cls_id}/enrollments",
            headers=headers_a,
            json={"student_email": "fb@college.edu"},
        ).status_code
        == 422
    )

    # Valid student enrollment -> 201
    enrolled = client.post(
        f"/api/v1/faculty/classes/{new_cls_id}/enrollments",
        headers=headers_a,
        json={"student_email": "SA@College.edu"},
    )
    assert enrolled.status_code == 201
    assert enrolled.json()["student_id"] == str(ids["stu_a"])

    # Duplicate enrollment -> 409
    assert (
        client.post(
            f"/api/v1/faculty/classes/{new_cls_id}/enrollments",
            headers=headers_a,
            json={"student_email": "sa@college.edu"},
        ).status_code
        == 409
    )

    # Verify roster listing
    detail = client.get(f"/api/v1/faculty/classes/{new_cls_id}", headers=headers_a)
    assert detail.status_code == 200
    assert len(detail.json()["students"]) == 1
    assert detail.json()["students"][0]["email"] == "sa@college.edu"

    # Cross-faculty removal attempt -> 404
    assert (
        client.delete(
            f"/api/v1/faculty/classes/{new_cls_id}/enrollments/{ids['stu_a']}",
            headers=headers_b,
        ).status_code
        == 404
    )

    # Authorized removal -> 204, AND student user + assessment session remain intact!
    assert (
        client.delete(
            f"/api/v1/faculty/classes/{new_cls_id}/enrollments/{ids['stu_a']}",
            headers=headers_a,
        ).status_code
        == 204
    )
    with sf() as db:
        assert db.get(User, ids["stu_a"]) is not None
        assert len(list(db.query(AssessmentSession).filter(AssessmentSession.student_id == ids["stu_a"]).all())) == 1


def test_intervention_notes_crud_ownership_enrollment_and_privacy() -> None:
    client, _sf, ids = _make_faculty_env()
    headers_a = {"Authorization": f"Bearer {_mint_token(ids['fac_a'], 'fa@college.edu')}"}
    headers_b = {"Authorization": f"Bearer {_mint_token(ids['fac_b'], 'fb@college.edu')}"}
    headers_stu = {"Authorization": f"Bearer {_mint_token(ids['stu_a'], 'sa@college.edu')}"}

    # Unauthenticated -> 401; Students -> 403
    assert client.get("/api/v1/faculty/intervention-notes").status_code == 401
    assert client.post("/api/v1/faculty/intervention-notes", json={}).status_code == 401
    assert client.get("/api/v1/faculty/intervention-notes", headers=headers_stu).status_code == 403

    # Spoofed faculty_user_id rejected -> 422
    assert (
        client.post(
            "/api/v1/faculty/intervention-notes",
            headers=headers_a,
            json={
                "class_id": str(ids["cls_a"]),
                "subject_id": "statistics",
                "action_type": "review_concept",
                "note": "Attempt spoof",
                "faculty_user_id": str(ids["fac_b"]),
            },
        ).status_code
        == 422
    )

    # Non-enrolled student -> 404
    assert (
        client.post(
            "/api/v1/faculty/intervention-notes",
            headers=headers_a,
            json={
                "class_id": str(ids["cls_a"]),
                "subject_id": "statistics",
                "student_id": str(ids["stu_b"]),
                "action_type": "recommend_practice",
                "note": "Should fail",
            },
        ).status_code
        == 404
    )

    # Cross-faculty create -> 404
    assert (
        client.post(
            "/api/v1/faculty/intervention-notes",
            headers=headers_b,
            json={
                "class_id": str(ids["cls_a"]),
                "subject_id": "statistics",
                "action_type": "review_concept",
                "note": "Unauthorized class",
            },
        ).status_code
        == 404
    )

    # Create note for enrolled student -> 201
    created = client.post(
        "/api/v1/faculty/intervention-notes",
        headers=headers_a,
        json={
            "class_id": str(ids["cls_a"]),
            "subject_id": "statistics",
            "concept_id": "stat_var",
            "student_id": str(ids["stu_a"]),
            "action_type": "plan_revision",
            "note": "Schedule Variance prerequisite recap session.",
        },
    )
    assert created.status_code == 201
    note = created.json()
    note_id = note["id"]
    assert note["student_name"] == "Student Alpha"
    assert note["completed"] is False

    # List notes scoped to Faculty A (Faculty B sees empty / 404 on cls_a)
    listed_a = client.get(f"/api/v1/faculty/intervention-notes?class_id={ids['cls_a']}", headers=headers_a)
    assert listed_a.status_code == 200
    assert len(listed_a.json()) == 1
    assert client.get(f"/api/v1/faculty/intervention-notes?class_id={ids['cls_a']}", headers=headers_b).status_code == 404
    assert client.get("/api/v1/faculty/intervention-notes", headers=headers_b).json() == []

    # Cross-faculty update -> 404
    assert (
        client.patch(
            f"/api/v1/faculty/intervention-notes/{note_id}",
            headers=headers_b,
            json={"completed": True},
        ).status_code
        == 404
    )

    # Authorized update -> 200
    updated = client.patch(
        f"/api/v1/faculty/intervention-notes/{note_id}",
        headers=headers_a,
        json={"completed": True, "action_type": "intervention_completed", "note": "Completed prerequisite recap."},
    )
    assert updated.status_code == 200
    assert updated.json()["completed"] is True
    assert updated.json()["action_type"] == "intervention_completed"
    assert updated.json()["note"] == "Completed prerequisite recap."


def test_longitudinal_cohort_trends_real_dates_and_insufficient_data() -> None:
    client, sf, ids = _make_faculty_env()
    headers_a = {"Authorization": f"Bearer {_mint_token(ids['fac_a'], 'fa@college.edu')}"}
    headers_b = {"Authorization": f"Bearer {_mint_token(ids['fac_b'], 'fb@college.edu')}"}
    headers_stu = {"Authorization": f"Bearer {_mint_token(ids['stu_a'], 'sa@college.edu')}"}

    # Unauthenticated -> 401; Student -> 403; Cross-faculty -> 404
    assert client.get("/api/v1/faculty/cohort-trends").status_code == 401
    assert client.get("/api/v1/faculty/cohort-trends", headers=headers_stu).status_code == 403
    assert client.get(f"/api/v1/faculty/cohort-trends?class_id={ids['cls_b']}", headers=headers_a).status_code == 404

    # Faculty B (no submitted assessments) -> empty, insufficient data
    tb = client.get(f"/api/v1/faculty/cohort-trends?class_id={ids['cls_b']}", headers=headers_b).json()
    assert tb["has_sufficient_data"] is False
    assert tb["daily_trends"] == []
    assert tb["overall_accuracy_percent"] is None

    # Faculty A initially has only 1 submission date -> insufficient data (honest!)
    t1 = client.get(f"/api/v1/faculty/cohort-trends?class_id={ids['cls_a']}", headers=headers_a).json()
    assert t1["has_sufficient_data"] is False
    assert t1["distinct_dates_count"] == 1
    assert t1["concept_changes"] == []

    # Add a second submitted session on a later date -> now sufficient trend + concept delta!
    later_ts = datetime.now(timezone.utc)
    sess_2 = uuid.uuid4()
    with sf() as db:
        db.add(
            AssessmentSession(
                id=sess_2,
                student_id=ids["stu_a"],
                subject_id="statistics",
                status="submitted",
                selected_topic_ids=["t-2"],
                question_ids=["q-var"],
                total_questions=2,
                correct_count=2,
                incorrect_count=0,
                unanswered_count=0,
                score_percent=100.0,
                completed_at=later_ts,
                submitted_at=later_ts,
            )
        )
        for _ in range(2):
            db.add(
                AssessmentEvidenceRecord(
                    session_id=sess_2,
                    student_id=ids["stu_a"],
                    subject_id="statistics",
                    topic_id="t-2",
                    concept_id="stat_var",
                    question_id="q-var",
                    selected_option_id="a",
                    correct_option_id="a",
                    is_correct=True,
                    difficulty="foundational",
                    answered_at=later_ts,
                )
            )
        db.commit()

    t2 = client.get(f"/api/v1/faculty/cohort-trends?class_id={ids['cls_a']}", headers=headers_a).json()
    assert t2["has_sufficient_data"] is True
    assert t2["distinct_dates_count"] == 2
    assert t2["overall_accuracy_percent"] == 50.0
    assert t2["daily_trends"][0]["accuracy_percent"] == 0.0
    assert t2["daily_trends"][1]["accuracy_percent"] == 100.0
    assert len(t2["concept_changes"]) == 1
    assert t2["concept_changes"][0]["concept_id"] == "stat_var"
    assert t2["concept_changes"][0]["change_percent"] == 100.0

