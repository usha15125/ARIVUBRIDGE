"""Unit tests for secure, idempotent student account provisioning."""

import uuid
from collections.abc import Generator
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from typing import Any, Optional

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, func, select
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies.auth import get_jwt_verifier
from app.api.v1.endpoints.auth import _get_provisioning_db
from app.core.config import Settings
from app.core.database import get_db
from app.core.security import SupabaseJWTVerifier
from app.main import create_app
from app.models.user import ClassEnrollment, FacultyClass, StudentProfile, User
from app.schemas.auth import StudentProvisionResponse

TEST_ISSUER = "https://demo-ref.supabase.co/auth/v1"
TEST_AUDIENCE = "authenticated"

_PRIV_KEY = ec.generate_private_key(ec.SECP256R1())
_PUB_KEY = _PRIV_KEY.public_key()
_OTHER_PRIV_KEY = ec.generate_private_key(ec.SECP256R1())


class _FakeJWKClient:
    def get_signing_key_from_jwt(self, _token: str) -> Any:
        return SimpleNamespace(key=_PUB_KEY)


def _mint_token(
    *,
    sub: uuid.UUID,
    email: Optional[str] = "student@college.edu",
    email_verified: Optional[bool] = True,
    expires_delta: timedelta = timedelta(minutes=15),
    private_key: Any = _PRIV_KEY,
    extra_claims: Optional[dict[str, Any]] = None,
) -> str:
    now = datetime.now(timezone.utc)
    payload: dict[str, Any] = {
        "sub": str(sub),
        "iss": TEST_ISSUER,
        "aud": TEST_AUDIENCE,
        "role": "authenticated",
        "iat": int(now.timestamp()),
        "exp": int((now + expires_delta).timestamp()),
    }
    if email is not None:
        payload["email"] = email
    if email_verified is not None:
        payload["email_verified"] = email_verified
    if extra_claims:
        payload.update(extra_claims)
    return jwt.encode(payload, private_key, algorithm="ES256", headers={"kid": "prov-kid"})


def _make_test_env() -> tuple[TestClient, sessionmaker[Session]]:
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
    ):
        tbl.create(bind=engine)

    session_factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    settings = Settings(
        _env_file=None,
        supabase_url="https://demo-ref.supabase.co",
        supabase_jwt_audience=TEST_AUDIENCE,
        supabase_jwt_algorithms=["ES256", "RS256", "EdDSA"],
    )
    app = create_app(settings)

    def _override_db() -> Generator[Session, None, None]:
        session = session_factory()
        try:
            yield session
        finally:
            session.close()

    def _override_verifier() -> SupabaseJWTVerifier:
        return SupabaseJWTVerifier(settings=settings, jwk_client=_FakeJWKClient())

    app.dependency_overrides[get_db] = _override_db
    app.dependency_overrides[_get_provisioning_db] = _override_db
    app.dependency_overrides[get_jwt_verifier] = _override_verifier
    return TestClient(app), session_factory


def test_valid_student_provisioning_creates_user_and_minimal_profile() -> None:
    client, sf = _make_test_env()
    user_id = uuid.uuid4()
    token = _mint_token(sub=user_id, email="Asha@College.edu")

    resp = client.post(
        "/api/v1/auth/provision-student",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "full_name": "Asha Learner",
            "institution": "Epistara College",
            "academic_year": "year_2",
            "preferred_language": "ta",
        },
    )
    assert resp.status_code == 201
    body = StudentProvisionResponse.model_validate(resp.json())
    assert body.created is True
    assert body.status == "created"
    assert body.user.id == user_id
    assert body.user.email == "asha@college.edu"
    assert body.user.role == "student"
    assert body.user.preferred_language == "ta"
    assert body.user.student_profile is not None
    assert body.user.student_profile.academic_year == "year_2"
    # Never invent academic details not supplied by the student.
    assert body.user.student_profile.degree is None
    assert body.user.student_profile.department is None
    assert body.user.student_profile.semester is None

    with sf() as db:
        stored = db.get(User, user_id)
        assert stored is not None
        assert stored.password_hash is None
        assert stored.role == "student"

    # Subsequent /auth/me call succeeds using the newly provisioned row.
    me_resp = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_resp.status_code == 200
    assert me_resp.json()["role"] == "student"


def test_invalid_and_expired_jwt_rejected_with_401() -> None:
    client, _ = _make_test_env()
    forged = _mint_token(sub=uuid.uuid4(), private_key=_OTHER_PRIV_KEY)
    expired = _mint_token(sub=uuid.uuid4(), expires_delta=timedelta(minutes=-5))

    for bad in (forged, expired):
        resp = client.post(
            "/api/v1/auth/provision-student",
            headers={"Authorization": f"Bearer {bad}"},
            json={},
        )
        assert resp.status_code == 401


def test_missing_or_unverified_email_rejected() -> None:
    client, sf = _make_test_env()

    no_email = _mint_token(sub=uuid.uuid4(), email=None)
    resp_missing = client.post(
        "/api/v1/auth/provision-student",
        headers={"Authorization": f"Bearer {no_email}"},
        json={},
    )
    assert resp_missing.status_code == 400

    unverified = _mint_token(sub=uuid.uuid4(), email="unverified@college.edu", email_verified=False)
    resp_unverified = client.post(
        "/api/v1/auth/provision-student",
        headers={"Authorization": f"Bearer {unverified}"},
        json={},
    )
    assert resp_unverified.status_code == 403

    with sf() as db:
        assert db.execute(select(func.count(User.id))).scalar_one() == 0


def test_duplicate_provisioning_is_idempotent() -> None:
    client, sf = _make_test_env()
    user_id = uuid.uuid4()
    token = _mint_token(sub=user_id, email="repeat@college.edu")

    first = client.post(
        "/api/v1/auth/provision-student",
        headers={"Authorization": f"Bearer {token}"},
        json={"full_name": "Repeat Student"},
    )
    second = client.post(
        "/api/v1/auth/provision-student",
        headers={"Authorization": f"Bearer {token}"},
        json={"full_name": "Different Name Should Not Overwrite"},
    )
    assert first.status_code == 201
    assert second.status_code == 200
    assert second.json()["created"] is False
    assert second.json()["status"] == "existing"
    assert second.json()["user"]["full_name"] == "Repeat Student"

    with sf() as db:
        assert db.execute(select(func.count(User.id))).scalar_one() == 1
        assert db.execute(select(func.count(StudentProfile.id))).scalar_one() == 1


def test_existing_faculty_account_is_preserved_without_downgrade() -> None:
    client, sf = _make_test_env()
    faculty_id = uuid.uuid4()
    with sf() as db:
        db.add(
            User(
                id=faculty_id,
                email="prof@college.edu",
                full_name="Dr. Faculty",
                role="faculty",
                preferred_language="en",
                is_active=True,
            )
        )
        db.commit()

    token = _mint_token(sub=faculty_id, email="prof@college.edu")
    resp = client.post(
        "/api/v1/auth/provision-student",
        headers={"Authorization": f"Bearer {token}"},
        json={},
    )
    assert resp.status_code == 200
    body = StudentProvisionResponse.model_validate(resp.json())
    assert body.created is False
    assert body.user.role == "faculty"
    assert body.user.student_profile is None

    with sf() as db:
        faculty = db.get(User, faculty_id)
        assert faculty is not None and faculty.role == "faculty"
        assert db.execute(select(func.count(StudentProfile.id))).scalar_one() == 0


def test_role_escalation_attempts_blocked_and_metadata_ignored() -> None:
    client, sf = _make_test_env()
    user_id = uuid.uuid4()
    token = _mint_token(
        sub=user_id,
        email="escalate@college.edu",
        extra_claims={"user_metadata": {"role": "faculty"}},
    )

    # Attempt 1: extra 'role' field in request body is forbidden (422).
    bad_body = client.post(
        "/api/v1/auth/provision-student",
        headers={"Authorization": f"Bearer {token}"},
        json={"full_name": "Sneaky User", "role": "faculty"},
    )
    assert bad_body.status_code == 422

    # Attempt 2: tampered user_metadata.role inside JWT is ignored; DB role is student.
    ok_resp = client.post(
        "/api/v1/auth/provision-student",
        headers={"Authorization": f"Bearer {token}"},
        json={"full_name": "Sneaky User"},
    )
    assert ok_resp.status_code == 201
    assert ok_resp.json()["user"]["role"] == "student"

    with sf() as db:
        stored = db.get(User, user_id)
        assert stored is not None and stored.role == "student"


def test_email_conflict_with_different_uuid_returns_409() -> None:
    client, sf = _make_test_env()
    with sf() as db:
        db.add(
            User(
                id=uuid.uuid4(),
                email="taken@college.edu",
                full_name="Original Owner",
                role="student",
                preferred_language="en",
                is_active=True,
            )
        )
        db.commit()

    token = _mint_token(sub=uuid.uuid4(), email="taken@college.edu")
    resp = client.post(
        "/api/v1/auth/provision-student",
        headers={"Authorization": f"Bearer {token}"},
        json={},
    )
    assert resp.status_code == 409


def test_database_failure_returns_503_without_leaking_internals() -> None:
    settings = Settings(
        _env_file=None,
        supabase_url="https://demo-ref.supabase.co",
        supabase_jwt_audience=TEST_AUDIENCE,
        supabase_jwt_algorithms=["ES256", "RS256", "EdDSA"],
    )
    app = create_app(settings)

    class _BrokenSession:
        def execute(self, *_args: Any, **_kwargs: Any) -> Any:
            raise OperationalError("SELECT 1", {}, Exception("sensitive db detail"))

        def rollback(self) -> None:
            return None

        def close(self) -> None:
            return None

    def _override_db() -> Generator[Any, None, None]:
        yield _BrokenSession()

    def _override_verifier() -> SupabaseJWTVerifier:
        return SupabaseJWTVerifier(settings=settings, jwk_client=_FakeJWKClient())

    app.dependency_overrides[_get_provisioning_db] = _override_db
    app.dependency_overrides[get_jwt_verifier] = _override_verifier

    client = TestClient(app)
    token = _mint_token(sub=uuid.uuid4(), email="dbfail@college.edu")
    resp = client.post(
        "/api/v1/auth/provision-student",
        headers={"Authorization": f"Bearer {token}"},
        json={},
    )
    assert resp.status_code == 503
    assert "sensitive db detail" not in resp.text
