"""Unit tests for the backend-only faculty provisioning workflow."""

import json
import uuid
from typing import Any

import httpx
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import Settings
from app.main import create_app
from app.models.user import StudentProfile, User
from app.services.faculty_provisioning_service import (
    FacultyProvisioningError,
    link_faculty_user_record,
    provision_faculty_account,
)


def _make_db() -> tuple[sessionmaker[Session], uuid.UUID]:
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    User.__table__.create(bind=engine)
    StudentProfile.__table__.create(bind=engine)
    sf = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    stu_id = uuid.uuid4()
    with sf() as db:
        db.add(
            User(
                id=stu_id,
                email="existing.student@college.edu",
                full_name="Existing Student",
                role="student",
                password_hash=None,
                preferred_language="en",
                is_active=True,
            )
        )
        db.commit()
    return sf, stu_id


def test_provision_faculty_creates_auth_and_db_record_and_is_idempotent() -> None:
    sf, _stu_id = _make_db()
    created_auth_id = uuid.uuid4()
    seen: dict[str, Any] = {}
    service_key = "sb-secret-service-role-key-never-log"

    def _admin_handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["apikey"] = request.headers.get("apikey")
        seen["auth"] = request.headers.get("authorization")
        seen["body"] = json.loads(request.content.decode("utf-8"))
        return httpx.Response(200, json={"id": str(created_auth_id), "email": "prof@college.edu"})

    settings = Settings(
        _env_file=None,
        supabase_url="https://demo-ref.supabase.co",
        supabase_service_role_key=service_key,  # type: ignore[arg-type]
    )
    transport = httpx.MockTransport(_admin_handler)

    with sf() as db:
        result = provision_faculty_account(
            db,
            settings,
            email="Prof@College.edu",
            password="StrongPassword123!",
            full_name="Dr. Faculty",
            institution="Epistara Institute",
            preferred_language="ta",
            transport=transport,
        )
        assert result.created is True
        assert result.user_id == created_auth_id
        assert result.email == "prof@college.edu"
        assert result.role == "faculty"

        # Verify key transmitted only in headers, never URL; email_confirm=True
        assert service_key not in seen["url"]
        assert seen["apikey"] == service_key
        assert seen["auth"] == f"Bearer {service_key}"
        assert seen["body"]["email_confirm"] is True

        # Verify DB row has NULL password_hash and NO student profile
        stored = db.get(User, created_auth_id)
        assert stored is not None
        assert stored.role == "faculty"
        assert stored.password_hash is None
        assert db.execute(select(StudentProfile).where(StudentProfile.user_id == created_auth_id)).scalar_one_or_none() is None

        # Second call is idempotent (no duplicate row)
        second = provision_faculty_account(
            db,
            settings,
            email="prof@college.edu",
            password="StrongPassword123!",
            full_name="Dr. Faculty",
            transport=transport,
        )
        assert second.created is False
        assert second.user_id == created_auth_id
        assert db.execute(select(func.count(User.id))).scalar_one() == 2


def test_refuses_to_modify_or_promote_existing_student_account() -> None:
    sf, stu_id = _make_db()
    called = False

    def _should_not_be_called(_request: httpx.Request) -> httpx.Response:
        nonlocal called
        called = True
        return httpx.Response(200, json={"id": str(uuid.uuid4())})

    settings = Settings(
        _env_file=None,
        supabase_url="https://demo-ref.supabase.co",
        supabase_service_role_key="real-key",  # type: ignore[arg-type]
    )

    with sf() as db:
        # Refuses by email before calling Auth API
        try:
            provision_faculty_account(
                db,
                settings,
                email="existing.student@college.edu",
                password="StrongPassword123!",
                full_name="Nope",
                transport=httpx.MockTransport(_should_not_be_called),
            )
            raise AssertionError("Expected FacultyProvisioningError")
        except FacultyProvisioningError as exc:
            assert exc.status_code == 409
            assert "student" in exc.message.lower()
        assert called is False

        # Refuses by UUID in link mode
        try:
            link_faculty_user_record(
                db,
                auth_user_id=stu_id,
                email="other@college.edu",
                full_name="Nope",
            )
            raise AssertionError("Expected FacultyProvisioningError")
        except FacultyProvisioningError as exc:
            assert exc.status_code == 409

        # Existing student row completely untouched
        stu = db.get(User, stu_id)
        assert stu is not None
        assert stu.role == "student"


def test_link_mode_missing_key_rejected_key_and_no_public_endpoint() -> None:
    sf, _stu_id = _make_db()
    linked_uuid = uuid.uuid4()

    with sf() as db:
        # Link mode succeeds without service-role key
        linked = link_faculty_user_record(
            db,
            auth_user_id=linked_uuid,
            email="linked.prof@college.edu",
            full_name="Prof Linked",
            institution="Epistara",
            preferred_language="hi",
        )
        assert linked.created is True
        assert linked.role == "faculty"

        # Missing service-role key fails safely with 503
        no_key_settings = Settings(
            _env_file=None,
            supabase_url="https://demo-ref.supabase.co",
            supabase_service_role_key=None,
        )
        try:
            provision_faculty_account(
                db,
                no_key_settings,
                email="new.prof@college.edu",
                password="StrongPassword123!",
                full_name="Prof New",
            )
            raise AssertionError("Expected 503")
        except FacultyProvisioningError as exc:
            assert exc.status_code == 503

        # Rejected 403 service-role key never leaks secret string
        secret = "do-not-leak-service-key"
        bad_key_settings = Settings(
            _env_file=None,
            supabase_url="https://demo-ref.supabase.co",
            supabase_service_role_key=secret,  # type: ignore[arg-type]
        )
        try:
            provision_faculty_account(
                db,
                bad_key_settings,
                email="new2.prof@college.edu",
                password="StrongPassword123!",
                full_name="Prof Two",
                transport=httpx.MockTransport(lambda _r: httpx.Response(403, json={"msg": secret})),
            )
            raise AssertionError("Expected 502")
        except FacultyProvisioningError as exc:
            assert exc.status_code == 502
            assert secret not in exc.message

    # Verify NO public HTTP route exists for faculty provisioning
    app = create_app(Settings(_env_file=None))
    client = TestClient(app)
    assert client.post("/api/v1/auth/provision-faculty", json={}).status_code == 404
