"""End-to-end multi-step student & faculty journey tests (offline SQLite).

Verifies full cross-module integration and strict role/ownership isolation across:
- Provisioning -> Profile/Language -> Diagnostic Assessment -> LGF Snapshot ->
  Knowledge Graph Pathway -> Academic Monitor & Goals -> Learning Analytics ->
  AI Faculty Mentor persistence -> Settings
- Faculty Class Creation -> Enrollment by Email -> Dashboard -> Cohort Trends ->
  Private Intervention Notes CRUD -> Cross-faculty & student RBAC isolation
"""

import uuid
from collections.abc import Generator
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from typing import Any

import jwt
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies.auth import get_jwt_verifier
from app.api.v1.endpoints.academic_monitor import _get_monitor_db
from app.api.v1.endpoints.auth import _get_provisioning_db
from app.api.v1.endpoints.faculty import _get_faculty_db
from app.api.v1.endpoints.knowledge_graph import _get_graph_db
from app.api.v1.endpoints.learning_analytics import _get_analytics_db
from app.api.v1.endpoints.lgf import _get_lgf_db
from app.api.v1.endpoints.mentor import _get_mentor_db, get_ai_provider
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
from app.models.mentor import MentorConversation, MentorMessage
from app.models.monitoring import AcademicActivity, FacultyInterventionNote, LearningGoal
from app.models.user import ClassEnrollment, FacultyClass, StudentProfile, User
from app.services.ai_provider import AIProviderReply, ProviderChatTurn

TEST_ISSUER = "https://e2e-ref.supabase.co/auth/v1"
TEST_AUDIENCE = "authenticated"
_PRIV_KEY = ec.generate_private_key(ec.SECP256R1())
_PUB_KEY = _PRIV_KEY.public_key()


class _FakeJWKClient:
    def get_signing_key_from_jwt(self, _token: str) -> Any:
        return SimpleNamespace(key=_PUB_KEY)


class _DeterministicMentorProvider:
    def __init__(self) -> None:
        self.last_system_instruction = ""

    @property
    def provider_name(self) -> str:
        return "gemini"

    @property
    def model_name(self) -> str:
        return "gemini-3.5-flash-lite"

    def is_configured(self) -> bool:
        return True

    def generate_reply(
        self,
        *,
        system_instruction: str,
        history: list[ProviderChatTurn],
        max_output_tokens: int,
    ) -> AIProviderReply:
        self.last_system_instruction = system_instruction
        assert len(history) >= 1
        assert max_output_tokens > 0
        return AIProviderReply(
            text="Grounded step-by-step response.",
            provider=self.provider_name,
            model=self.model_name,
            finish_reason="STOP",
            was_truncated=False,
        )


def _mint(sub: uuid.UUID, email: str) -> str:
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
        headers={"kid": "e2e-kid"},
    )


def _build_e2e_client() -> tuple[TestClient, sessionmaker[Session], _DeterministicMentorProvider, dict[str, uuid.UUID]]:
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
        MentorConversation.__table__,
        MentorMessage.__table__,
        AcademicActivity.__table__,
        LearningGoal.__table__,
        FacultyInterventionNote.__table__,
    ):
        tbl.create(bind=engine)

    sf = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    ids = {
        "student_a": uuid.uuid4(),
        "student_b": uuid.uuid4(),
        "faculty_a": uuid.uuid4(),
        "faculty_b": uuid.uuid4(),
    }

    with sf() as db:
        db.add_all(
            [
                User(
                    id=ids["faculty_a"],
                    email="faca@college.edu",
                    full_name="Faculty A",
                    role="faculty",
                    preferred_language="en",
                    is_active=True,
                ),
                User(
                    id=ids["faculty_b"],
                    email="facb@college.edu",
                    full_name="Faculty B",
                    role="faculty",
                    preferred_language="en",
                    is_active=True,
                ),
                Subject(
                    id="statistics",
                    title_i18n={"en": "Statistics", "ta": "புள்ளியியல்", "hi": "सांख्यिकी"},
                    description_i18n={"en": "Core stats", "ta": "புள்ளியியல்", "hi": "सांख्यिकी"},
                    estimated_minutes=10,
                ),
                Topic(
                    id="stat-central",
                    subject_id="statistics",
                    name_i18n={"en": "Central Tendency", "ta": "மையப்போக்கு", "hi": "केंद्रीय प्रवृत्ति"},
                    description_i18n={"en": "Mean & Median", "ta": "சராசரி", "hi": "माध्य"},
                ),
                Topic(
                    id="stat-spread",
                    subject_id="statistics",
                    name_i18n={"en": "Dispersion", "ta": "பரவல்", "hi": "प्रसार"},
                    description_i18n={"en": "Spread", "ta": "பரவல்", "hi": "प्रसार"},
                ),
                Concept(
                    id="stat_mean",
                    subject_id="statistics",
                    topic_id="stat-central",
                    label_i18n={"en": "Mean & Median", "ta": "சராசரி", "hi": "माध्य"},
                ),
                Concept(
                    id="stat_var",
                    subject_id="statistics",
                    topic_id="stat-spread",
                    label_i18n={"en": "Variance", "ta": "மாறுபாடு", "hi": "प्रसरण"},
                ),
                ConceptPrerequisite(
                    prerequisite_concept_id="stat_mean",
                    dependent_concept_id="stat_var",
                ),
                AssessmentQuestion(
                    id="q-mean-1",
                    subject_id="statistics",
                    topic_id="stat-central",
                    concept_id="stat_mean",
                    difficulty="foundational",
                    prompt_i18n={"en": "Q1", "ta": "Q1", "hi": "Q1"},
                    options_i18n=[
                        {"id": "a", "label": {"en": "A", "ta": "A", "hi": "A"}},
                        {"id": "b", "label": {"en": "B", "ta": "B", "hi": "B"}},
                    ],
                    correct_option_id="a",
                    explanation_i18n={"en": "Exp1", "ta": "Exp1", "hi": "Exp1"},
                    prerequisite_concept_ids=[],
                ),
                AssessmentQuestion(
                    id="q-mean-2",
                    subject_id="statistics",
                    topic_id="stat-central",
                    concept_id="stat_mean",
                    difficulty="intermediate",
                    prompt_i18n={"en": "Q2", "ta": "Q2", "hi": "Q2"},
                    options_i18n=[
                        {"id": "a", "label": {"en": "A", "ta": "A", "hi": "A"}},
                        {"id": "b", "label": {"en": "B", "ta": "B", "hi": "B"}},
                    ],
                    correct_option_id="a",
                    explanation_i18n={"en": "Exp2", "ta": "Exp2", "hi": "Exp2"},
                    prerequisite_concept_ids=[],
                ),
            ]
        )
        db.commit()

    settings = Settings(
        _env_file=None,
        supabase_url="https://e2e-ref.supabase.co",
        supabase_jwt_audience=TEST_AUDIENCE,
        supabase_jwt_algorithms=["ES256", "RS256", "EdDSA"],
    )
    app = create_app(settings)
    mentor_provider = _DeterministicMentorProvider()

    def _override_db() -> Generator[Session, None, None]:
        db = sf()
        try:
            yield db
        finally:
            db.close()

    for dep in (
        get_db,
        _get_provisioning_db,
        _get_lgf_db,
        _get_graph_db,
        _get_monitor_db,
        _get_analytics_db,
        _get_mentor_db,
        _get_faculty_db,
    ):
        app.dependency_overrides[dep] = _override_db

    app.dependency_overrides[get_jwt_verifier] = lambda: SupabaseJWTVerifier(
        settings=settings, jwk_client=_FakeJWKClient()
    )
    app.dependency_overrides[get_ai_provider] = lambda: mentor_provider
    return TestClient(app), sf, mentor_provider, ids


def test_end_to_end_student_and_faculty_journeys_with_strict_isolation() -> None:
    client, _sf, mentor_provider, ids = _build_e2e_client()

    tok_a = _mint(ids["student_a"], "stua@college.edu")
    tok_b = _mint(ids["student_b"], "stub@college.edu")
    tok_fa = _mint(ids["faculty_a"], "faca@college.edu")
    tok_fb = _mint(ids["faculty_b"], "facb@college.edu")

    ha = {"Authorization": f"Bearer {tok_a}"}
    hb = {"Authorization": f"Bearer {tok_b}"}
    hfa = {"Authorization": f"Bearer {tok_fa}"}
    hfb = {"Authorization": f"Bearer {tok_fb}"}

    # 1. Provision both students securely (role always student)
    pa = client.post(
        "/api/v1/auth/provision-student",
        headers=ha,
        json={"full_name": "Student A", "preferred_language": "en"},
    )
    assert pa.status_code in (200, 201)
    assert pa.json()["user"]["role"] == "student"

    pb = client.post(
        "/api/v1/auth/provision-student",
        headers=hb,
        json={"full_name": "Student B", "preferred_language": "en"},
    )
    assert pb.status_code in (200, 201)
    assert pb.json()["user"]["role"] == "student"

    # 2. Student A updates profile & language (Settings)
    upd = client.put(
        "/api/v1/students/me/profile",
        headers=ha,
        json={
            "full_name": "Student A",
            "degree": "BSc Statistics",
            "department": "Statistics",
            "semester": "2",
            "preferred_language": "ta",
            "explanation_style": "example_based",
            "learning_pace": "gradual",
        },
    )
    assert upd.status_code == 200
    assert upd.json()["preferred_language"] == "ta"

    # 3. Student A starts & submits assessment (answers NOT exposed before submit)
    q_resp = client.get("/api/v1/assessments/questions?subject_id=statistics", headers=ha)
    assert q_resp.status_code == 200
    assert "correct_option_id" not in q_resp.text

    created_sess = client.post(
        "/api/v1/assessments/sessions",
        headers=ha,
        json={"subject_id": "statistics", "topic_ids": ["stat-central"]},
    )
    assert created_sess.status_code == 201
    sess_id = created_sess.json()["session_id"]

    submitted = client.post(
        f"/api/v1/assessments/sessions/{sess_id}/submit",
        headers=ha,
        json={"answers": {"q-mean-1": "b", "q-mean-2": "b"}},
    )
    assert submitted.status_code == 200
    assert submitted.json()["correct_count"] == 0
    assert submitted.json()["total_questions"] == 2

    # Student B CANNOT view Student A's session results -> 404
    assert client.get(f"/api/v1/assessments/sessions/{sess_id}/results", headers=hb).status_code == 404

    # 4. Verify LGF automatically recorded needs_more_practice for Student A only
    lgf_a = client.get("/api/v1/lgf/me", headers=ha).json()
    mean_a = next(c for c in lgf_a["concepts"] if c["concept_id"] == "stat_mean")
    assert mean_a["status"] == "needs_more_practice"
    lgf_b = client.get("/api/v1/lgf/me", headers=hb).json()
    assert lgf_b["has_real_evidence"] is False

    # 5. Knowledge Graph pathway surfaces stat_mean before stat_var
    pathway = client.get("/api/v1/knowledge-graph/pathway/stat_var", headers=ha).json()
    assert pathway["suggested_next_concept"]["concept_id"] == "stat_mean"

    # 6. Academic Monitor + Learning Goal CRUD (Student B cannot delete Student A's goal)
    goal_resp = client.post(
        "/api/v1/academic-monitor/goals",
        headers=ha,
        json={
            "subject_id": "statistics",
            "concept_id": "stat_mean",
            "title": "Revisit Mean vs Median",
            "target_date": "2027-01-15",
        },
    )
    assert goal_resp.status_code == 201
    goal_id = goal_resp.json()["id"]
    assert client.delete(f"/api/v1/academic-monitor/goals/{goal_id}", headers=hb).status_code == 404

    # 7. Learning Analytics reflects real 0% accuracy (2 submitted answers), Student B has null/empty
    an_a = client.get("/api/v1/learning-analytics/me", headers=ha).json()
    assert an_a["overview"]["total_submitted_answers"] == 2
    assert an_a["overview"]["overall_accuracy_percent"] == 0.0
    an_b = client.get("/api/v1/learning-analytics/me", headers=hb).json()
    assert an_b["overview"]["total_submitted_answers"] == 0
    assert an_b["overview"]["overall_accuracy_percent"] is None

    # 8. AI Faculty Mentor persists conversation + uses Student A's profile & Tamil preference
    conv = client.post(
        "/api/v1/mentor/conversations",
        headers=ha,
        json={"subject_id": "statistics", "concept_id": "stat_mean", "preferred_language": "ta"},
    ).json()
    conv_id = conv["id"]
    msg_resp = client.post(
        f"/api/v1/mentor/conversations/{conv_id}/messages",
        headers=ha,
        json={"content": "Explain mean simply"},
    )
    assert msg_resp.status_code == 200
    assert msg_resp.json()["context_used"]["used_student_profile"] is True
    assert "BSc Statistics" in mentor_provider.last_system_instruction
    assert "Tamil" in mentor_provider.last_system_instruction
    assert "stua@college.edu" not in mentor_provider.last_system_instruction

    # Student B CANNOT access Student A's mentor conversation -> 404
    assert client.get(f"/api/v1/mentor/conversations/{conv_id}", headers=hb).status_code == 404

    # 9. Faculty A creates class, enrolls Student A, reads Dashboard, Trends, & Intervention Notes
    cls_resp = client.post(
        "/api/v1/faculty/classes",
        headers=hfa,
        json={
            "class_name": "BSc Stats Sem 2",
            "subject_id": "statistics",
            "academic_year": "2026-27",
            "semester": "2",
        },
    )
    assert cls_resp.status_code == 201
    cls_id = cls_resp.json()["id"]

    enr = client.post(
        f"/api/v1/faculty/classes/{cls_id}/enrollments",
        headers=hfa,
        json={"student_email": "stua@college.edu"},
    )
    assert enr.status_code == 201

    dash_a = client.get("/api/v1/faculty/dashboard", headers=hfa).json()
    assert dash_a["overview"]["assigned_classes_count"] == 1
    assert dash_a["overview"]["total_enrolled_students"] == 1
    assert dash_a["overview"]["total_submitted_assessments"] == 1

    trends = client.get(f"/api/v1/faculty/cohort-trends?class_id={cls_id}", headers=hfa).json()
    assert trends["has_sufficient_data"] is False  # only 1 date -> honest state

    note = client.post(
        "/api/v1/faculty/intervention-notes",
        headers=hfa,
        json={
            "class_id": cls_id,
            "subject_id": "statistics",
            "student_id": str(ids["student_a"]),
            "action_type": "review_concept",
            "note": "Schedule guided mean review.",
        },
    )
    assert note.status_code == 201
    note_id = note.json()["id"]

    # Mark follow-up complete, then reopen
    done = client.patch(
        f"/api/v1/faculty/intervention-notes/{note_id}",
        headers=hfa,
        json={"completed": True},
    )
    assert done.status_code == 200
    assert done.json()["completed"] is True

    # 10. Strict RBAC & cross-faculty isolation
    # Student A cannot access faculty dashboard or private intervention notes -> 403
    assert client.get("/api/v1/faculty/dashboard", headers=ha).status_code == 403
    assert client.get("/api/v1/faculty/intervention-notes", headers=ha).status_code == 403

    # Faculty A cannot access student-only assessment/LGF/mentor APIs -> 403
    assert client.get("/api/v1/lgf/me", headers=hfa).status_code == 403
    assert client.get("/api/v1/mentor/conversations", headers=hfa).status_code == 403

    # Faculty B cannot view Faculty A's class, trends, or private notes -> 404 / empty
    assert client.get(f"/api/v1/faculty/classes/{cls_id}", headers=hfb).status_code == 404
    assert client.patch(
        f"/api/v1/faculty/intervention-notes/{note_id}",
        headers=hfb,
        json={"note": "unauthorized edit"},
    ).status_code == 404
    assert client.get("/api/v1/faculty/intervention-notes", headers=hfb).json() == []
