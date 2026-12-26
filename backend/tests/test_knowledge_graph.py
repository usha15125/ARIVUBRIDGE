"""Unit tests for the Phase 20 Personalized Knowledge Graph Engine."""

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
from app.api.v1.endpoints.knowledge_graph import _get_graph_db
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
from app.services.knowledge_graph_service import (
    DirectedEdge,
    analyze_directed_graph,
    get_ordered_ancestors,
)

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
        headers={"kid": "kg-kid"},
    )


def _make_graph_env() -> tuple[TestClient, sessionmaker[Session], dict[str, uuid.UUID]]:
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
                    description_i18n={"en": "Stats", "ta": "Stats TA", "hi": "Stats HI"},
                    estimated_minutes=10,
                ),
                Subject(
                    id="data_science",
                    title_i18n={"en": "Data Science", "ta": "தரவு அறிவியல்", "hi": "डेटा साइंस"},
                    description_i18n={"en": "DS", "ta": "DS TA", "hi": "DS HI"},
                    estimated_minutes=10,
                ),
                Topic(
                    id="stat-central",
                    subject_id="statistics",
                    name_i18n={"en": "Central Tendency", "ta": "மையப்போக்கு", "hi": "केंद्रीय प्रवृत्ति"},
                    description_i18n={"en": "Mean/Median", "ta": "சராசரி", "hi": "माध्य"},
                ),
                Topic(
                    id="stat-spread",
                    subject_id="statistics",
                    name_i18n={"en": "Variance", "ta": "மாறுபாடு", "hi": "प्रसरण"},
                    description_i18n={"en": "Spread", "ta": "பரவல்", "hi": "प्रसार"},
                ),
                Topic(
                    id="ds-prep",
                    subject_id="data_science",
                    name_i18n={"en": "Preprocessing", "ta": "முன்செயலாக்கம்", "hi": "प्रीप्रोसेसिंग"},
                    description_i18n={"en": "Prep", "ta": "Prep TA", "hi": "Prep HI"},
                ),
                Concept(
                    id="stat_mean",
                    subject_id="statistics",
                    topic_id="stat-central",
                    label_i18n={"en": "Mean & Median", "ta": "சராசரி & இடைநிலை", "hi": "माध्य और माध्यिका"},
                ),
                Concept(
                    id="stat_variance",
                    subject_id="statistics",
                    topic_id="stat-spread",
                    label_i18n={"en": "Variance & SD", "ta": "மாறுபாட்டளவு", "hi": "प्रसरण"},
                ),
                Concept(
                    id="ds_imputation",
                    subject_id="data_science",
                    topic_id="ds-prep",
                    label_i18n={"en": "Imputation", "ta": "நிரப்புதல்", "hi": "इम्प्यूटेशन"},
                ),
                ConceptPrerequisite(
                    prerequisite_concept_id="stat_mean",
                    dependent_concept_id="stat_variance",
                ),
                ConceptPrerequisite(
                    prerequisite_concept_id="stat_variance",
                    dependent_concept_id="ds_imputation",
                ),
                AssessmentQuestion(
                    id="q-mean",
                    subject_id="statistics",
                    topic_id="stat-central",
                    concept_id="stat_mean",
                    difficulty="foundational",
                    prompt_i18n={"en": "Q", "ta": "Q", "hi": "Q"},
                    options_i18n=[{"id": "a", "label": {"en": "A", "ta": "A", "hi": "A"}}],
                    correct_option_id="a",
                    explanation_i18n={"en": "E", "ta": "E", "hi": "E"},
                    prerequisite_concept_ids=["ext_arithmetic"],
                ),
            ]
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

    def _override_verifier() -> SupabaseJWTVerifier:
        return SupabaseJWTVerifier(settings=settings, jwk_client=_FakeJWKClient())

    app.dependency_overrides[get_db] = _override_db
    app.dependency_overrides[_get_graph_db] = _override_db
    app.dependency_overrides[get_jwt_verifier] = _override_verifier
    return (
        TestClient(app),
        sf,
        {"student_a": student_a_id, "student_b": student_b_id, "faculty": faculty_id},
    )


def test_topological_sort_cycle_detection_and_missing_edges() -> None:
    # Acyclic graph + dangling edge
    analysis = analyze_directed_graph(
        ["a", "b", "c"],
        [
            DirectedEdge("a", "b"),
            DirectedEdge("b", "c"),
            DirectedEdge("missing_node", "a"),
        ],
    )
    assert analysis.is_valid_dag is True
    assert analysis.cycle_node_ids == []
    assert analysis.topological_order == ["a", "b", "c"]
    assert analysis.foundational_node_ids == ["a"]
    assert analysis.dependent_node_ids == ["b", "c"]
    assert len(analysis.dangling_edges) == 1
    assert get_ordered_ancestors("c", ["a", "b", "c"], [DirectedEdge("a", "b"), DirectedEdge("b", "c")], analysis.topological_order) == ["a", "b"]

    # Cyclic graph
    cyc = analyze_directed_graph(
        ["x", "y", "z"],
        [DirectedEdge("x", "y"), DirectedEdge("y", "x"), DirectedEdge("y", "z")],
    )
    assert cyc.is_valid_dag is False
    assert set(cyc.cycle_node_ids) == {"x", "y", "z"}
    # Ancestor traversal must remain cycle-safe without infinite loops.
    ancestors = get_ordered_ancestors(
        "z",
        ["x", "y", "z"],
        [DirectedEdge("x", "y"), DirectedEdge("y", "x"), DirectedEdge("y", "z")],
        cyc.topological_order,
    )
    assert set(ancestors) == {"x", "y"}


def test_graph_api_student_specific_lgf_filters_and_missing_refs() -> None:
    client, sf, ids = _make_graph_env()
    now = datetime.now(timezone.utc)
    sess_id = uuid.uuid4()
    with sf() as db:
        db.add(
            AssessmentSession(
                id=sess_id,
                student_id=ids["student_a"],
                subject_id="statistics",
                status="submitted",
                selected_topic_ids=["stat-central"],
                question_ids=["q-mean"],
                total_questions=2,
                correct_count=0,
                incorrect_count=2,
                unanswered_count=0,
                score_percent=0.0,
                completed_at=now,
                submitted_at=now,
            )
        )
        for _ in range(2):
            db.add(
                AssessmentEvidenceRecord(
                    session_id=sess_id,
                    student_id=ids["student_a"],
                    subject_id="statistics",
                    topic_id="stat-central",
                    concept_id="stat_mean",
                    question_id="q-mean",
                    selected_option_id="b",
                    correct_option_id="a",
                    is_correct=False,
                    difficulty="foundational",
                    answered_at=now,
                )
            )
        db.commit()

    headers_a = {"Authorization": f"Bearer {_mint_token(ids['student_a'], 'a@college.edu')}"}
    headers_b = {"Authorization": f"Bearer {_mint_token(ids['student_b'], 'b@college.edu')}"}

    # Full graph for Student A reflects real LGF needs_more_practice on stat_mean.
    resp_a = client.get("/api/v1/knowledge-graph/me", headers=headers_a)
    assert resp_a.status_code == 200
    data_a = resp_a.json()
    assert data_a["has_real_evidence"] is True
    assert data_a["validation"]["is_valid_dag"] is True
    assert data_a["validation"]["foundational_concept_ids"] == ["stat_mean"]
    assert any(
        ref["missing_prerequisite_id"] == "ext_arithmetic"
        for ref in data_a["missing_prerequisite_references"]
    )
    mean_a = next(n for n in data_a["nodes"] if n["id"] == "stat_mean")
    assert mean_a["status"] == "needs_more_practice"
    assert mean_a["total_attempts"] == 2
    assert mean_a["is_foundational"] is True
    var_a = next(n for n in data_a["nodes"] if n["id"] == "stat_variance")
    assert var_a["status"] == "not_assessed"
    assert var_a["accuracy_percent"] is None

    # Student B sees ONLY their own unassessed state (no leakage from Student A!).
    data_b = client.get("/api/v1/knowledge-graph/me", headers=headers_b).json()
    assert data_b["has_real_evidence"] is False
    assert all(n["status"] == "not_assessed" and n["total_attempts"] == 0 for n in data_b["nodes"])

    # Subject + search filters
    filtered = client.get(
        "/api/v1/knowledge-graph/me?subject_id=statistics&search=variance",
        headers=headers_a,
    ).json()
    assert [n["id"] for n in filtered["nodes"]] == ["stat_variance"]

    # Unknown subject -> 404
    assert client.get("/api/v1/knowledge-graph/me?subject_id=unknown", headers=headers_a).status_code == 404


def test_pathway_orders_foundational_prerequisites_first() -> None:
    client, sf, ids = _make_graph_env()
    now = datetime.now(timezone.utc)
    sess_id = uuid.uuid4()
    with sf() as db:
        db.add(
            AssessmentSession(
                id=sess_id,
                student_id=ids["student_a"],
                subject_id="statistics",
                status="submitted",
                selected_topic_ids=["stat-central"],
                question_ids=["q-mean"],
                total_questions=2,
                correct_count=0,
                incorrect_count=2,
                unanswered_count=0,
                score_percent=0.0,
                completed_at=now,
                submitted_at=now,
            )
        )
        for _ in range(2):
            db.add(
                AssessmentEvidenceRecord(
                    session_id=sess_id,
                    student_id=ids["student_a"],
                    subject_id="statistics",
                    topic_id="stat-central",
                    concept_id="stat_mean",
                    question_id="q-mean",
                    selected_option_id="b",
                    correct_option_id="a",
                    is_correct=False,
                    difficulty="foundational",
                    answered_at=now,
                )
            )
        db.commit()

    headers = {"Authorization": f"Bearer {_mint_token(ids['student_a'], 'a@college.edu')}"}
    resp = client.get("/api/v1/knowledge-graph/pathway/ds_imputation", headers=headers)
    assert resp.status_code == 200
    body = resp.json()
    assert [s["concept_id"] for s in body["steps"]] == [
        "stat_mean",
        "stat_variance",
        "ds_imputation",
    ]
    assert body["steps"][0]["kind"] == "review_prerequisite"
    assert body["steps"][0]["is_confirmed_gap"] is False
    assert body["steps"][1]["kind"] == "assess_prerequisite"
    assert body["suggested_next_concept"]["concept_id"] == "stat_mean"

    # Unknown concept -> 404
    assert client.get("/api/v1/knowledge-graph/pathway/nope", headers=headers).status_code == 404


def test_knowledge_graph_rbac_and_db_error_handling() -> None:
    client, _sf, ids = _make_graph_env()
    token_fac = _mint_token(ids["faculty"], "fac@college.edu")
    token_a = _mint_token(ids["student_a"], "a@college.edu")

    assert client.get("/api/v1/knowledge-graph/me").status_code == 401
    assert client.get("/api/v1/knowledge-graph/pathway/stat_mean").status_code == 401
    assert client.get("/api/v1/knowledge-graph/me", headers={"Authorization": f"Bearer {token_fac}"}).status_code == 403
    assert client.get("/api/v1/knowledge-graph/pathway/stat_mean", headers={"Authorization": f"Bearer {token_fac}"}).status_code == 403

    def _broken_db() -> Generator[Session, None, None]:
        class _Broken:
            def execute(self, *_args: Any, **_kwargs: Any) -> Any:
                raise OperationalError("SELECT 1", {}, Exception("simulated"))

            def rollback(self) -> None:
                pass

        yield _Broken()  # type: ignore[misc]

    client.app.dependency_overrides[_get_graph_db] = _broken_db  # type: ignore[attr-defined]
    resp = client.get("/api/v1/knowledge-graph/me", headers={"Authorization": f"Bearer {token_a}"})
    assert resp.status_code == 503
    assert "simulated" not in resp.text
