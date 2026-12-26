"""Unit tests for authenticated student profile APIs, isolation, and validation."""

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
from app.core.config import Settings
from app.core.database import get_db
from app.core.security import SupabaseJWTVerifier
from app.main import create_app
from app.models.user import ClassEnrollment, FacultyClass, StudentProfile, User
from app.schemas.student_profile import (
    StudentProfileCompletionResponse,
    StudentProfileDetailResponse,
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
        headers={"kid": "student-prof-kid"},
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
                    institution=None,
                    preferred_language="en",
                    is_active=True,
                ),
                User(
                    id=student_b_id,
                    email="b@college.edu",
                    full_name="Student B",
                    role="student",
                    institution="Other College",
                    preferred_language="hi",
                    is_active=True,
                ),
                StudentProfile(
                    user_id=student_b_id,
                    academic_year="year_3",
                    degree="BSc Physics",
                    department="Physics",
                    semester="6",
                    subjects_of_interest=["aiMl"],
                    explanation_style="detailed",
                    learning_pace="fast",
                    accessibility_preferences={},
                ),
                User(
                    id=faculty_id,
                    email="prof@college.edu",
                    full_name="Dr. Faculty",
                    role="faculty",
                    preferred_language="en",
                    is_active=True,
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


def test_student_profile_get_update_and_completion_flow() -> None:
    client, _sf, student_a_id, _b, _f = _setup_app()
    headers = {"Authorization": f"Bearer {_mint_token(student_a_id, 'a@college.edu')}"}

    # Initial GET lazily creates empty profile without inventing academic fields.
    initial_resp = client.get("/api/v1/students/me/profile", headers=headers)
    assert initial_resp.status_code == 200
    initial = StudentProfileDetailResponse.model_validate(initial_resp.json())
    assert initial.id == student_a_id
    assert initial.degree is None
    assert initial.department is None
    assert initial.semester is None
    assert initial.subjects_of_interest == []
    assert initial.completion.is_complete is False
    assert "degree" in initial.completion.missing_fields
    assert initial.completion.completion_percent == 25  # full_name + preferred_language (2/8)

    # Update profile completely.
    update_resp = client.put(
        "/api/v1/students/me/profile",
        headers=headers,
        json={
            "full_name": "Student A Updated",
            "institution": "Epistara College",
            "preferred_language": "ta",
            "academic_year": "year_2",
            "degree": "BSc Data Science",
            "department": "Data Science",
            "semester": "4",
            "subjects_of_interest": ["aiMl", "dbms", "aiMl"],
            "explanation_style": "example_based",
            "learning_pace": "gradual",
            "accessibility_preferences": {"largerText": True, "screenReaderHints": True},
        },
    )
    assert update_resp.status_code == 200
    updated = StudentProfileDetailResponse.model_validate(update_resp.json())
    assert updated.full_name == "Student A Updated"
    assert updated.institution == "Epistara College"
    assert updated.preferred_language == "ta"
    assert updated.subjects_of_interest == ["aiMl", "dbms"]  # deduplicated
    assert updated.accessibility_preferences["largerText"] is True
    assert updated.completion.is_complete is True
    assert updated.completion.completion_percent == 100

    # Dedicated completion endpoint reflects persisted 100% completion.
    comp_resp = client.get("/api/v1/students/me/profile/completion", headers=headers)
    assert comp_resp.status_code == 200
    comp = StudentProfileCompletionResponse.model_validate(comp_resp.json())
    assert comp.is_complete is True
    assert comp.missing_fields == []


def test_student_profile_rejects_invalid_and_privileged_fields() -> None:
    client, _sf, student_a_id, student_b_id, _f = _setup_app()
    headers = {"Authorization": f"Bearer {_mint_token(student_a_id, 'a@college.edu')}"}

    # Attempt to hijack role, id, email, or another student's profile -> 422 forbidden extra fields.
    for bad_payload in (
        {"role": "faculty"},
        {"id": str(student_b_id)},
        {"user_id": str(student_b_id)},
        {"email": "hijack@college.edu"},
        {"is_active": False},
        {"semester": "12"},
        {"full_name": "   "},
        {"preferred_language": "fr"},
        {"accessibility_preferences": {"unknownFlag": True}},
    ):
        resp = client.put("/api/v1/students/me/profile", headers=headers, json=bad_payload)
        assert resp.status_code == 422, f"Expected 422 for payload {bad_payload}"


def test_student_a_cannot_read_or_modify_student_b_profile() -> None:
    client, _sf, student_a_id, student_b_id, _f = _setup_app()
    headers_a = {"Authorization": f"Bearer {_mint_token(student_a_id, 'a@college.edu')}"}
    headers_b = {"Authorization": f"Bearer {_mint_token(student_b_id, 'b@college.edu')}"}

    # No arbitrary /{student_id}/profile route exists for students.
    direct_attempt = client.get(f"/api/v1/students/{student_b_id}/profile", headers=headers_a)
    assert direct_attempt.status_code == 404

    # Student A's /me/profile strictly returns A, never B.
    resp_a = client.get("/api/v1/students/me/profile", headers=headers_a)
    assert resp_a.status_code == 200
    assert resp_a.json()["id"] == str(student_a_id)
    assert resp_a.json()["full_name"] == "Student A"

    # Student B's profile remains completely intact.
    resp_b = client.get("/api/v1/students/me/profile", headers=headers_b)
    assert resp_b.status_code == 200
    assert resp_b.json()["full_name"] == "Student B"
    assert resp_b.json()["degree"] == "BSc Physics"


def test_unauthenticated_and_faculty_access_denied() -> None:
    client, _sf, _a, _b, faculty_id = _setup_app()

    for path in (
        "/api/v1/students/me/profile",
        "/api/v1/students/me/profile/completion",
    ):
        assert client.get(path).status_code == 401

    assert client.put("/api/v1/students/me/profile", json={}).status_code == 401

    faculty_headers = {"Authorization": f"Bearer {_mint_token(faculty_id, 'prof@college.edu')}"}
    assert client.get("/api/v1/students/me/profile", headers=faculty_headers).status_code == 403
    assert (
        client.put("/api/v1/students/me/profile", headers=faculty_headers, json={}).status_code
        == 403
    )
    assert (
        client.get("/api/v1/students/me/profile/completion", headers=faculty_headers).status_code
        == 403
    )


def test_profile_database_error_returns_503_safely() -> None:
    client, _sf, student_a_id, _b, _f = _setup_app()
    headers = {"Authorization": f"Bearer {_mint_token(student_a_id, 'a@college.edu')}"}
    from app.services import student_profile_service

    original = student_profile_service._ensure_student_profile_row

    def _boom(_db: Session, _user: User) -> StudentProfile:
        raise OperationalError("SELECT 1", {}, Exception("private db error"))

    student_profile_service._ensure_student_profile_row = _boom  # type: ignore[assignment]
    try:
        resp = client.get("/api/v1/students/me/profile", headers=headers)
        assert resp.status_code == 503
        assert "private db error" not in resp.text
    finally:
        student_profile_service._ensure_student_profile_row = original  # type: ignore[assignment]
