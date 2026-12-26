"""Unit tests for the Phase 19 Persistent Learning Gap Fingerprint (LGF) Engine."""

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
from app.api.v1.endpoints.lgf import _get_lgf_db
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
from app.services.lgf_service import (
    classify_concept_status,
    compute_evidence_fingerprint,
    determine_confidence,
    determine_consistency,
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
        headers={"kid": "lgf-kid"},
    )


def _make_lgf_env() -> tuple[TestClient, sessionmaker[Session], dict[str, uuid.UUID]]:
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
                Topic(
                    id="stat-central",
                    subject_id="statistics",
                    name_i18n={"en": "Central Tendency", "ta": "மையப்போக்கு", "hi": "केंद्रीय प्रवृत्ति"},
                    description_i18n={"en": "Desc", "ta": "Desc", "hi": "Desc"},
                ),
                Topic(
                    id="stat-spread",
                    subject_id="statistics",
                    name_i18n={"en": "Dispersion", "ta": "பரவல்", "hi": "प्रसार"},
                    description_i18n={"en": "Desc", "ta": "Desc", "hi": "Desc"},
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
                    label_i18n={"en": "Variance", "ta": "வேறுபாட்டளவு", "hi": "प्रसरण"},
                ),
                Concept(
                    id="stat_prob",
                    subject_id="statistics",
                    topic_id="stat-spread",
                    label_i18n={"en": "Probability", "ta": "நிகழ்தகவு", "hi": "प्रायिकता"},
                ),
                ConceptPrerequisite(
                    prerequisite_concept_id="stat_mean",
                    dependent_concept_id="stat_variance",
                ),
                AssessmentQuestion(
                    id="q-mean-1",
                    subject_id="statistics",
                    topic_id="stat-central",
                    concept_id="stat_mean",
                    difficulty="foundational",
                    prompt_i18n={"en": "Mean Q1", "ta": "Mean Q1", "hi": "Mean Q1"},
                    options_i18n=[
                        {"id": "a", "label": {"en": "A", "ta": "A", "hi": "A"}},
                        {"id": "b", "label": {"en": "B", "ta": "B", "hi": "B"}},
                    ],
                    correct_option_id="a",
                    explanation_i18n={"en": "Exp", "ta": "Exp", "hi": "Exp"},
                    prerequisite_concept_ids=["ext_arithmetic"],
                ),
                AssessmentQuestion(
                    id="q-var-1",
                    subject_id="statistics",
                    topic_id="stat-spread",
                    concept_id="stat_variance",
                    difficulty="intermediate",
                    prompt_i18n={"en": "Var Q1", "ta": "Var Q1", "hi": "Var Q1"},
                    options_i18n=[
                        {"id": "a", "label": {"en": "A", "ta": "A", "hi": "A"}},
                        {"id": "b", "label": {"en": "B", "ta": "B", "hi": "B"}},
                    ],
                    correct_option_id="b",
                    explanation_i18n={"en": "Exp", "ta": "Exp", "hi": "Exp"},
                    prerequisite_concept_ids=["stat_mean"],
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
    app.dependency_overrides[_get_lgf_db] = _override_db
    app.dependency_overrides[get_jwt_verifier] = _override_verifier

    return (
        TestClient(app),
        sf,
        {"student_a": student_a_id, "student_b": student_b_id, "faculty": faculty_id},
    )


def _add_submitted_evidence(
    sf: sessionmaker[Session],
    student_id: uuid.UUID,
    items: list[tuple[str, str, str, bool, str]],
) -> uuid.UUID:
    """Insert a submitted session and evidence rows: (topic_id, concept_id, qid, is_correct, difficulty)."""
    sess_id = uuid.uuid4()
    now = datetime.now(timezone.utc)
    with sf() as db:
        db.add(
            AssessmentSession(
                id=sess_id,
                student_id=student_id,
                subject_id="statistics",
                status="submitted",
                selected_topic_ids=list({t for t, *_ in items}),
                question_ids=[q for _, _, q, _, _ in items],
                total_questions=len(items),
                correct_count=sum(1 for *_, ok, _ in items if ok),
                incorrect_count=sum(1 for *_, ok, _ in items if not ok),
                unanswered_count=0,
                score_percent=0.0,
                completed_at=now,
                submitted_at=now,
            )
        )
        for topic_id, concept_id, qid, ok, difficulty in items:
            db.add(
                AssessmentEvidenceRecord(
                    session_id=sess_id,
                    student_id=student_id,
                    subject_id="statistics",
                    topic_id=topic_id,
                    concept_id=concept_id,
                    question_id=qid,
                    selected_option_id="a" if ok else "b",
                    correct_option_id="a",
                    is_correct=ok,
                    difficulty=difficulty,
                    answered_at=now,
                )
            )
        db.commit()
    return sess_id


def test_deterministic_classification_and_confidence_rules() -> None:
    assert classify_concept_status(0, None) == "not_assessed"
    assert classify_concept_status(1, 0.0) == "developing"  # 1 wrong != gap
    assert classify_concept_status(1, 100.0) == "developing"  # 1 right != strong
    assert classify_concept_status(2, 100.0) == "strong_evidence"
    assert classify_concept_status(2, 50.0) == "developing"
    assert classify_concept_status(2, 0.0) == "needs_more_practice"
    assert classify_concept_status(3, 33.33) == "needs_more_practice"

    assert determine_consistency(1, 100.0) == "none"
    assert determine_consistency(3, 100.0) == "consistent"
    assert determine_consistency(3, 66.67) == "mixed"

    assert determine_confidence(0, "none") == "none"
    assert determine_confidence(1, "none") == "low"
    assert determine_confidence(2, "consistent") == "moderate"
    assert determine_confidence(3, "mixed") == "moderate"
    assert determine_confidence(3, "consistent") == "higher"

    id1, id2 = uuid.uuid4(), uuid.uuid4()
    assert compute_evidence_fingerprint([id1, id2]) == compute_evidence_fingerprint([id2, id1])


def test_empty_lgf_returns_no_fabricated_scores() -> None:
    client, _sf, ids = _make_lgf_env()
    token = _mint_token(ids["student_a"], "a@college.edu")

    resp = client.get("/api/v1/lgf/me", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["has_real_evidence"] is False
    assert data["metrics"]["concepts_assessed"] == 0
    assert data["metrics"]["total_evidence_records"] == 0
    assert data["metrics"]["total_snapshots"] == 0
    assert all(c["status"] == "not_assessed" and c["accuracy_percent"] is None for c in data["concepts"])


def test_single_attempt_never_labels_gap_and_multiple_attempts_preserve_history() -> None:
    client, sf, ids = _make_lgf_env()
    token = _mint_token(ids["student_a"], "a@college.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # Attempt 1: 1 incorrect answer on stat_mean -> developing (NOT needs_more_practice)
    sess_1 = _add_submitted_evidence(
        sf, ids["student_a"], [("stat-central", "stat_mean", "q-mean-1", False, "foundational")]
    )
    r1 = client.post("/api/v1/lgf/refresh", headers=headers, json={"source_session_id": str(sess_1)})
    assert r1.status_code == 200
    b1 = r1.json()
    assert b1["snapshots_created"] == 1
    assert b1["snapshots_skipped"] == 0
    mean_1 = next(c for c in b1["profile"]["concepts"] if c["concept_id"] == "stat_mean")
    assert mean_1["status"] == "developing"
    assert mean_1["confidence"] == "low"
    assert mean_1["has_sufficient_evidence"] is False
    assert b1["profile"]["provisional_gaps"] == []

    # Duplicate refresh with identical evidence creates ZERO duplicate snapshots.
    r_dup = client.post("/api/v1/lgf/refresh", headers=headers, json={})
    assert r_dup.status_code == 200
    assert r_dup.json()["snapshots_created"] == 0
    assert r_dup.json()["snapshots_skipped"] == 1

    # Attempt 2: second incorrect answer on stat_mean + 2 incorrect on stat_variance
    sess_2 = _add_submitted_evidence(
        sf,
        ids["student_a"],
        [
            ("stat-central", "stat_mean", "q-mean-1", False, "foundational"),
            ("stat-spread", "stat_variance", "q-var-1", False, "intermediate"),
            ("stat-spread", "stat_variance", "q-var-1", False, "intermediate"),
        ],
    )
    r2 = client.post("/api/v1/lgf/refresh", headers=headers, json={"source_session_id": str(sess_2)})
    assert r2.status_code == 200
    b2 = r2.json()
    assert b2["snapshots_created"] == 2
    assert b2["snapshots_skipped"] == 0

    mean_2 = next(c for c in b2["profile"]["concepts"] if c["concept_id"] == "stat_mean")
    assert mean_2["status"] == "needs_more_practice"
    assert mean_2["has_sufficient_evidence"] is True
    assert mean_2["accuracy_percent"] == 0.0

    # Prerequisite insight links stat_mean -> stat_variance with direct_evidence, never confirmed.
    prereqs = client.get("/api/v1/lgf/prerequisites", headers=headers).json()
    edge = next(
        p
        for p in prereqs
        if p["target_concept_id"] == "stat_variance" and p["prerequisite_id"] == "stat_mean"
    )
    assert edge["link_status"] == "prerequisite_needs_practice"
    assert edge["evidence_basis"] == "direct_evidence"
    assert edge["is_confirmed_gap"] is False
    assert edge["source"] == "knowledge_graph"

    ext_edge = next(
        p
        for p in prereqs
        if p["target_concept_id"] == "stat_mean" and p["prerequisite_id"] == "ext_arithmetic"
    )
    assert ext_edge["evidence_basis"] == "hypothesis_only"
    assert ext_edge["link_status"] == "prerequisite_insufficient_evidence"

    # Historical snapshots preserved: 2 rows for stat_mean (1 historical + 1 current) + 1 for stat_variance.
    history = client.get("/api/v1/lgf/history?concept_id=stat_mean", headers=headers).json()
    assert len(history) == 2
    assert sum(1 for h in history if h["is_current"]) == 1
    assert sum(1 for h in history if not h["is_current"]) == 1

    with sf() as db:
        total_snaps = db.execute(select(func.count(LgfConceptSnapshot.id))).scalar_one()
        assert total_snaps == 3


def test_assessment_submit_automatically_generates_lgf_snapshot() -> None:
    client, _sf, ids = _make_lgf_env()
    headers = {"Authorization": f"Bearer {_mint_token(ids['student_a'], 'a@college.edu')}"}

    created = client.post(
        "/api/v1/assessments/sessions",
        headers=headers,
        json={"subject_id": "statistics", "topic_ids": ["stat-central"]},
    )
    assert created.status_code == 201
    session_id = created.json()["session_id"]

    submitted = client.post(
        f"/api/v1/assessments/sessions/{session_id}/submit",
        headers=headers,
        json={"answers": {"q-mean-1": "a"}},
    )
    assert submitted.status_code == 200

    history = client.get("/api/v1/lgf/history", headers=headers)
    assert history.status_code == 200
    rows = history.json()
    assert len(rows) == 1
    assert rows[0]["concept_id"] == "stat_mean"
    assert rows[0]["source_session_id"] == session_id
    assert rows[0]["is_current"] is True


def test_lgf_ownership_rbac_and_spoofed_fields_blocked() -> None:
    client, sf, ids = _make_lgf_env()
    token_a = _mint_token(ids["student_a"], "a@college.edu")
    token_b = _mint_token(ids["student_b"], "b@college.edu")
    token_fac = _mint_token(ids["faculty"], "fac@college.edu")

    sess_b = _add_submitted_evidence(
        sf, ids["student_b"], [("stat-central", "stat_mean", "q-mean-1", True, "foundational")]
    )
    client.post(
        "/api/v1/lgf/refresh",
        headers={"Authorization": f"Bearer {token_b}"},
        json={"source_session_id": str(sess_b)},
    )

    # Unauthenticated -> 401
    assert client.get("/api/v1/lgf/me").status_code == 401
    assert client.post("/api/v1/lgf/refresh", json={}).status_code == 401

    # Faculty -> 403
    assert client.get("/api/v1/lgf/me", headers={"Authorization": f"Bearer {token_fac}"}).status_code == 403
    assert client.get("/api/v1/lgf/history", headers={"Authorization": f"Bearer {token_fac}"}).status_code == 403

    # Student A cannot see Student B's evidence or snapshots
    me_a = client.get("/api/v1/lgf/me", headers={"Authorization": f"Bearer {token_a}"}).json()
    assert me_a["has_real_evidence"] is False
    assert client.get("/api/v1/lgf/history", headers={"Authorization": f"Bearer {token_a}"}).json() == []

    # Student A cannot refresh using Student B's session_id -> 404
    cross = client.post(
        "/api/v1/lgf/refresh",
        headers={"Authorization": f"Bearer {token_a}"},
        json={"source_session_id": str(sess_b)},
    )
    assert cross.status_code == 404

    # Spoofed student_id rejected by extra="forbid" -> 422
    spoof = client.post(
        "/api/v1/lgf/refresh",
        headers={"Authorization": f"Bearer {token_a}"},
        json={"student_id": str(ids["student_b"])},
    )
    assert spoof.status_code == 422


def test_lgf_database_error_returns_503_safely() -> None:
    client, _sf, ids = _make_lgf_env()

    def _broken_db() -> Generator[Session, None, None]:
        class _Broken:
            def execute(self, *_args: Any, **_kwargs: Any) -> Any:
                raise OperationalError("SELECT 1", {}, Exception("simulated"))

            def rollback(self) -> None:
                pass

        yield _Broken()  # type: ignore[misc]

    client.app.dependency_overrides[_get_lgf_db] = _broken_db  # type: ignore[attr-defined]
    token = _mint_token(ids["student_a"], "a@college.edu")
    resp = client.get("/api/v1/lgf/me", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 503
    assert "simulated" not in resp.text
