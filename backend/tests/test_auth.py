"""Unit tests for Supabase Auth JWKS verification, /api/v1/auth/me, and RBAC."""

import uuid
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from typing import Any, Optional

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from jwt.exceptions import PyJWKClientConnectionError
from pydantic import ValidationError

from app.api.dependencies.auth import get_jwt_verifier
from app.core.config import Settings
from app.core.database import get_db
from app.core.security import SupabaseJWTVerifier
from app.main import create_app
from app.models.user import StudentProfile, User
from app.schemas.auth import AuthenticatedUserResponse, RoleAccessCheckResponse

TEST_ISSUER = "https://demo-ref.supabase.co/auth/v1"
TEST_JWKS_URL = "https://demo-ref.supabase.co/auth/v1/.well-known/jwks.json"
TEST_AUDIENCE = "authenticated"


def _generate_ec_keypair() -> tuple[ec.EllipticCurvePrivateKey, ec.EllipticCurvePublicKey]:
    private_key = ec.generate_private_key(ec.SECP256R1())
    return private_key, private_key.public_key()


TEST_PRIVATE_KEY, TEST_PUBLIC_KEY = _generate_ec_keypair()
OTHER_PRIVATE_KEY, _ = _generate_ec_keypair()


class _FakeJWKClient:
    """In-memory JWKS key provider returning the ephemeral test public key."""

    def __init__(self, public_key: Any = TEST_PUBLIC_KEY, raise_conn_error: bool = False) -> None:
        self._public_key = public_key
        self._raise_conn_error = raise_conn_error

    def get_signing_key_from_jwt(self, _token: str) -> Any:
        if self._raise_conn_error:
            raise PyJWKClientConnectionError("JWKS endpoint unreachable")
        return SimpleNamespace(key=self._public_key)


class _FakeScalarResult:
    def __init__(self, user: Optional[User]) -> None:
        self._user = user

    def scalar_one_or_none(self) -> Optional[User]:
        return self._user


class _FakeDBSession:
    def __init__(self, users_by_id: dict[uuid.UUID, User]) -> None:
        self._users = users_by_id

    def execute(self, statement: Any) -> _FakeScalarResult:
        compiled_params = statement.compile().params
        # Lookup matches the single UUID bound in `.where(User.id == claims.user_id)`.
        target_id = next(iter(compiled_params.values()), None)
        return _FakeScalarResult(self._users.get(target_id))


def _mint_es256_token(
    *,
    sub: Any = None,
    iss: str = TEST_ISSUER,
    aud: str = TEST_AUDIENCE,
    role: str = "authenticated",
    expires_delta: timedelta = timedelta(minutes=15),
    private_key: Any = TEST_PRIVATE_KEY,
    extra_claims: Optional[dict[str, Any]] = None,
) -> str:
    now = datetime.now(timezone.utc)
    payload: dict[str, Any] = {
        "sub": str(sub if sub is not None else uuid.uuid4()),
        "iss": iss,
        "aud": aud,
        "role": role,
        "iat": int(now.timestamp()),
        "exp": int((now + expires_delta).timestamp()),
    }
    if extra_claims:
        payload.update(extra_claims)
    return jwt.encode(payload, private_key, algorithm="ES256", headers={"kid": "test-es256-kid"})


def _make_settings(**overrides: Any) -> Settings:
    defaults: dict[str, Any] = {
        "_env_file": None,
        "supabase_url": "https://demo-ref.supabase.co",
        "supabase_jwt_audience": TEST_AUDIENCE,
        "supabase_jwt_algorithms": ["ES256", "RS256", "EdDSA"],
    }
    defaults.update(overrides)
    return Settings(**defaults)


def _make_user(
    *,
    user_id: uuid.UUID,
    role: str,
    is_active: bool = True,
    with_student_profile: bool = False,
) -> User:
    user = User(
        id=user_id,
        email=f"{role}@arivubridge.edu",
        full_name=f"Test {role.title()}",
        role=role,
        password_hash=None,
        institution="Epistara College",
        preferred_language="en",
        is_active=is_active,
    )
    if with_student_profile:
        user.student_profile = StudentProfile(
            user_id=user_id,
            academic_year="year_2",
            degree="BSc Data Science",
            department="Data Science",
            semester="4",
            subjects_of_interest=["statistics", "data_science"],
            explanation_style="example_based",
            learning_pace="moderate",
            accessibility_preferences={"largerText": False},
        )
    return user


def _build_test_client(
    users: list[User],
    *,
    settings: Optional[Settings] = None,
    jwk_client: Optional[Any] = None,
) -> TestClient:
    active_settings = settings or _make_settings()
    app = create_app(active_settings)
    users_by_id = {u.id: u for u in users}

    def _override_db() -> Any:
        yield _FakeDBSession(users_by_id)

    def _override_verifier() -> SupabaseJWTVerifier:
        return SupabaseJWTVerifier(
            settings=active_settings,
            jwk_client=jwk_client if jwk_client is not None else _FakeJWKClient(),
        )

    app.dependency_overrides[get_db] = _override_db
    app.dependency_overrides[get_jwt_verifier] = _override_verifier
    return TestClient(app)


def test_settings_rejects_disallowed_jwt_algorithms() -> None:
    with pytest.raises(ValidationError):
        _make_settings(supabase_jwt_algorithms=["HS256"])
    with pytest.raises(ValidationError):
        _make_settings(supabase_jwt_algorithms=["none"])
    with pytest.raises(ValidationError):
        _make_settings(supabase_jwt_algorithms=[])
    with pytest.raises(ValidationError):
        _make_settings(supabase_jwt_algorithms="ES256,HS256")
    with pytest.raises(ValidationError):
        _make_settings(supabase_jwt_algorithms="none")
    with pytest.raises(ValidationError):
        _make_settings(supabase_jwt_algorithms="")
    with pytest.raises(ValidationError):
        _make_settings(supabase_jwt_algorithms="ES256,UNKNOWN")


def test_settings_parses_comma_separated_and_json_algorithms_from_env_and_dotenv(
    tmp_path: Any,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    env_file = tmp_path / ".env"
    env_file.write_text(
        "SUPABASE_JWT_ALGORITHMS=ES256,RS256,EdDSA\n"
        "CORS_ORIGINS=http://localhost:5173, http://127.0.0.1:5173\n",
        encoding="utf-8",
    )
    from_dotenv = Settings(_env_file=env_file)
    assert from_dotenv.supabase_jwt_algorithms == ["ES256", "RS256", "EdDSA"]
    assert from_dotenv.cors_origins == ["http://localhost:5173", "http://127.0.0.1:5173"]

    monkeypatch.setenv("SUPABASE_JWT_ALGORITHMS", " ES256 , RS256 ")
    from_env = Settings(_env_file=None)
    assert from_env.supabase_jwt_algorithms == ["ES256", "RS256"]

    monkeypatch.setenv("SUPABASE_JWT_ALGORITHMS", '["ES256", "EdDSA"]')
    from_json_env = Settings(_env_file=None)
    assert from_json_env.supabase_jwt_algorithms == ["ES256", "EdDSA"]

    monkeypatch.setenv("SUPABASE_JWT_ALGORITHMS", "ES256,HS256")
    with pytest.raises(ValidationError):
        Settings(_env_file=None)


def test_settings_derives_issuer_and_jwks_and_detects_placeholders() -> None:
    s = _make_settings()
    assert s.get_supabase_jwt_issuer() == TEST_ISSUER
    assert s.get_supabase_jwks_url() == TEST_JWKS_URL
    assert s.is_supabase_auth_configured() is True

    # Handle Data API URLs copied from Dashboard -> Settings -> Data API (ends with /rest/v1).
    from_data_api = _make_settings(supabase_url="https://demo-ref.supabase.co/rest/v1/")
    assert from_data_api.get_supabase_jwt_issuer() == TEST_ISSUER
    assert from_data_api.get_supabase_jwks_url() == TEST_JWKS_URL

    # Explicit issuer / JWKS overrides remain respected verbatim.
    explicit = _make_settings(
        supabase_url="https://demo-ref.supabase.co/rest/v1",
        supabase_jwt_issuer="https://custom-issuer.example.com/auth/v1",
        supabase_jwks_url="https://custom-issuer.example.com/auth/v1/.well-known/jwks.json",
    )
    assert explicit.get_supabase_jwt_issuer() == "https://custom-issuer.example.com/auth/v1"
    assert (
        explicit.get_supabase_jwks_url()
        == "https://custom-issuer.example.com/auth/v1/.well-known/jwks.json"
    )

    placeholder = _make_settings(supabase_url="https://YOUR_PROJECT_REF.supabase.co")
    assert placeholder.has_placeholder_supabase_auth_config() is True
    assert placeholder.is_supabase_auth_configured() is False


def test_auth_endpoints_registered_in_openapi() -> None:
    client = _build_test_client([])
    paths = client.get("/openapi.json").json()["paths"]
    assert "/api/v1/auth/me" in paths
    assert "/api/v1/auth/student-check" in paths
    assert "/api/v1/auth/faculty-check" in paths


def test_missing_or_malformed_token_returns_401() -> None:
    client = _build_test_client([])

    missing = client.get("/api/v1/auth/me")
    assert missing.status_code == 401
    assert missing.headers.get("www-authenticate") == "Bearer"

    wrong_scheme = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Basic abc123"},
    )
    assert wrong_scheme.status_code == 401
    assert wrong_scheme.headers.get("www-authenticate") == "Bearer"

    malformed = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer not-a-jwt"},
    )
    assert malformed.status_code == 401
    assert malformed.headers.get("www-authenticate") == "Bearer"


def test_disallowed_algorithms_and_bad_signature_return_401() -> None:
    client = _build_test_client([])

    hs256_token = jwt.encode(
        {
            "sub": str(uuid.uuid4()),
            "iss": TEST_ISSUER,
            "aud": TEST_AUDIENCE,
            "role": "authenticated",
            "exp": int((datetime.now(timezone.utc) + timedelta(minutes=10)).timestamp()),
        },
        "ephemeral-test-only-value-not-used-by-app",
        algorithm="HS256",
    )
    assert (
        client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {hs256_token}"}).status_code
        == 401
    )

    unsigned_token = jwt.encode(
        {
            "sub": str(uuid.uuid4()),
            "iss": TEST_ISSUER,
            "aud": TEST_AUDIENCE,
            "role": "authenticated",
            "exp": int((datetime.now(timezone.utc) + timedelta(minutes=10)).timestamp()),
        },
        "",
        algorithm="none",
    )
    assert (
        client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {unsigned_token}"},
        ).status_code
        == 401
    )

    forged = _mint_es256_token(private_key=OTHER_PRIVATE_KEY)
    assert (
        client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {forged}"}).status_code
        == 401
    )


def test_expired_wrong_issuer_wrong_audience_bad_sub_and_anon_role_return_401() -> None:
    client = _build_test_client([])

    bad_tokens = [
        _mint_es256_token(expires_delta=timedelta(minutes=-5)),
        _mint_es256_token(iss="https://attacker.example.com/auth/v1"),
        _mint_es256_token(aud="wrong-audience"),
        _mint_es256_token(sub="not-a-valid-uuid"),
        _mint_es256_token(role="anon"),
    ]
    for token in bad_tokens:
        resp = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert resp.status_code == 401
        assert resp.headers.get("www-authenticate") == "Bearer"


def test_unconfigured_auth_and_unreachable_jwks_fail_closed_with_503() -> None:
    token = _mint_es256_token()

    unconfigured_client = _build_test_client(
        [],
        settings=_make_settings(supabase_url=None, supabase_jwt_issuer=None, supabase_jwks_url=None),
    )
    assert (
        unconfigured_client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {token}"},
        ).status_code
        == 503
    )

    outage_client = _build_test_client(
        [],
        jwk_client=_FakeJWKClient(raise_conn_error=True),
    )
    assert (
        outage_client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {token}"},
        ).status_code
        == 503
    )


def test_unprovisioned_and_inactive_users_return_403() -> None:
    inactive_id = uuid.uuid4()
    inactive_user = _make_user(user_id=inactive_id, role="student", is_active=False)
    client = _build_test_client([inactive_user])

    unknown_token = _mint_es256_token(sub=uuid.uuid4())
    assert (
        client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {unknown_token}"}).status_code
        == 403
    )

    inactive_token = _mint_es256_token(sub=inactive_id)
    assert (
        client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {inactive_token}"},
        ).status_code
        == 403
    )


def test_student_rbac_and_untrusted_metadata_is_ignored() -> None:
    student_id = uuid.uuid4()
    student = _make_user(user_id=student_id, role="student", with_student_profile=True)
    client = _build_test_client([student])

    # Even if a student tampers with user_metadata.role, DB role controls authorization.
    student_token = _mint_es256_token(
        sub=student_id,
        extra_claims={"user_metadata": {"role": "faculty"}},
    )
    headers = {"Authorization": f"Bearer {student_token}"}

    me_resp = client.get("/api/v1/auth/me", headers=headers)
    assert me_resp.status_code == 200
    me_body = AuthenticatedUserResponse.model_validate(me_resp.json())
    assert me_body.id == student_id
    assert me_body.role == "student"
    assert me_body.student_profile is not None
    assert me_body.student_profile.degree == "BSc Data Science"
    assert "password_hash" not in me_resp.json()
    assert student_token not in me_resp.text

    student_check = client.get("/api/v1/auth/student-check", headers=headers)
    assert student_check.status_code == 200
    assert RoleAccessCheckResponse.model_validate(student_check.json()).required_role == "student"

    faculty_check = client.get("/api/v1/auth/faculty-check", headers=headers)
    assert faculty_check.status_code == 403


def test_faculty_rbac_allows_faculty_and_blocks_student_route() -> None:
    faculty_id = uuid.uuid4()
    faculty = _make_user(user_id=faculty_id, role="faculty")
    client = _build_test_client([faculty])

    faculty_token = _mint_es256_token(sub=faculty_id)
    headers = {"Authorization": f"Bearer {faculty_token}"}

    me_resp = client.get("/api/v1/auth/me", headers=headers)
    assert me_resp.status_code == 200
    me_body = AuthenticatedUserResponse.model_validate(me_resp.json())
    assert me_body.id == faculty_id
    assert me_body.role == "faculty"
    assert me_body.student_profile is None

    faculty_check = client.get("/api/v1/auth/faculty-check", headers=headers)
    assert faculty_check.status_code == 200
    assert RoleAccessCheckResponse.model_validate(faculty_check.json()).required_role == "faculty"

    student_check = client.get("/api/v1/auth/student-check", headers=headers)
    assert student_check.status_code == 403
