"""Supabase Auth JWT verification using asymmetric JWKS signing keys.

Security guarantees:
- Validates cryptographic signature against Supabase's JWKS endpoint (ES256, RS256, or EdDSA).
- Rejects symmetric algorithms (HS256) and unsigned tokens (alg=none).
- Strictly validates ``exp``, ``iss``, ``aud``, ``sub`` (must be a valid UUID), and ``role``.
- Never logs raw tokens, Authorization headers, or personal credentials.
- Never falls back to legacy shared secrets or fake/hardcoded users.
"""

import logging
import uuid
from dataclasses import dataclass
from typing import Any, Optional

import jwt
from jwt import PyJWKClient
from jwt.exceptions import (
    ExpiredSignatureError,
    InvalidAlgorithmError,
    InvalidAudienceError,
    InvalidIssuerError,
    InvalidTokenError as PyJWTInvalidTokenError,
    MissingRequiredClaimError,
    PyJWKClientConnectionError,
    PyJWKClientError,
)

from app.core.config import Settings

logger = logging.getLogger(__name__)


class AuthNotConfiguredError(RuntimeError):
    """Raised when Supabase Auth issuer / JWKS settings are missing or placeholders."""


class TokenVerificationError(ValueError):
    """Raised when a bearer token fails verification or required claim checks."""

    def __init__(self, message: str, error_code: str = "INVALID_TOKEN") -> None:
        super().__init__(message)
        self.error_code = error_code


class SigningKeyUnavailableError(RuntimeError):
    """Raised when the Supabase JWKS signing-key endpoint cannot be reached."""


@dataclass(frozen=True)
class VerifiedTokenClaims:
    """Subset of validated claims extracted from a Supabase Auth access token.

    Authorization roles (``student`` / ``faculty``) are NEVER read from untrusted
    client-editable ``user_metadata`` claims; they are loaded from PostgreSQL ``users``.
    """

    user_id: uuid.UUID
    issuer: str
    audience: str
    supabase_role: str
    email: Optional[str] = None
    email_verified: Optional[bool] = None
    session_id: Optional[str] = None


_jwk_client_cache: dict[tuple[str, int, int], PyJWKClient] = {}


def get_jwk_client(
    jwks_url: str,
    cache_ttl_seconds: int = 300,
    timeout_seconds: int = 5,
) -> PyJWKClient:
    """Return a cached PyJWKClient scoped to the JWKS URL and cache policy."""
    key = (jwks_url, cache_ttl_seconds, timeout_seconds)
    client = _jwk_client_cache.get(key)
    if client is None:
        client = PyJWKClient(
            jwks_url,
            cache_keys=True,
            max_cached_keys=16,
            cache_jwk_set=True,
            lifespan=cache_ttl_seconds,
            timeout=timeout_seconds,
        )
        _jwk_client_cache[key] = client
    return client


def clear_jwk_client_cache() -> None:
    """Clear cached JWKS clients (useful in tests or key rotation resets)."""
    _jwk_client_cache.clear()


def _parse_user_uuid(raw_sub: Any) -> uuid.UUID:
    """Parse and validate the JWT ``sub`` claim as a UUID."""
    if not isinstance(raw_sub, str) or not raw_sub.strip():
        raise TokenVerificationError("Token subject claim is missing.", error_code="INVALID_SUBJECT")
    try:
        return uuid.UUID(raw_sub.strip())
    except ValueError as exc:
        raise TokenVerificationError(
            "Token subject claim must be a valid UUID.",
            error_code="INVALID_SUBJECT",
        ) from exc


class SupabaseJWTVerifier:
    """Verifies Supabase-issued JWT access tokens via JWKS."""

    def __init__(
        self,
        settings: Settings,
        jwk_client: Optional[PyJWKClient] = None,
    ) -> None:
        self._settings = settings
        self._jwk_client_override = jwk_client

    def verify_access_token(self, token: str) -> VerifiedTokenClaims:
        """Validate a raw JWT bearer token and return typed claims."""
        if not token or not token.strip():
            raise TokenVerificationError("Bearer token is missing.", error_code="MISSING_TOKEN")

        if not self._settings.is_supabase_auth_configured():
            raise AuthNotConfiguredError(
                "Supabase Auth JWT verification is not configured. "
                "Set SUPABASE_URL (or SUPABASE_JWT_ISSUER and SUPABASE_JWKS_URL) in backend/.env."
            )

        issuer = self._settings.get_supabase_jwt_issuer()
        jwks_url = self._settings.get_supabase_jwks_url()
        assert issuer is not None and jwks_url is not None

        cleaned_token = token.strip()
        allowed_algorithms = list(self._settings.supabase_jwt_algorithms)

        # Reject disallowed algorithms before even querying JWKS.
        try:
            unverified_header = jwt.get_unverified_header(cleaned_token)
        except PyJWTInvalidTokenError as exc:
            raise TokenVerificationError(
                "Malformed authentication token.",
                error_code="MALFORMED_TOKEN",
            ) from exc

        alg = unverified_header.get("alg")
        if alg not in allowed_algorithms:
            logger.warning("Rejected token with disallowed JWT algorithm")
            raise TokenVerificationError(
                "Token signing algorithm is not permitted.",
                error_code="DISALLOWED_ALGORITHM",
            )

        jwk_client = self._jwk_client_override or get_jwk_client(
            jwks_url=jwks_url,
            cache_ttl_seconds=self._settings.supabase_jwks_cache_ttl_seconds,
            timeout_seconds=self._settings.supabase_jwks_timeout_seconds,
        )

        try:
            signing_key = jwk_client.get_signing_key_from_jwt(cleaned_token)
        except PyJWKClientConnectionError as exc:
            logger.warning("Unable to reach Supabase JWKS endpoint (%s)", type(exc).__name__)
            raise SigningKeyUnavailableError(
                "Authentication signing keys are temporarily unavailable."
            ) from exc
        except PyJWKClientError as exc:
            logger.warning("Signing key lookup failed (%s)", type(exc).__name__)
            raise TokenVerificationError(
                "Unable to verify token signing key.",
                error_code="INVALID_SIGNING_KEY",
            ) from exc

        try:
            payload = jwt.decode(
                cleaned_token,
                signing_key.key,
                algorithms=allowed_algorithms,
                audience=self._settings.supabase_jwt_audience,
                issuer=issuer,
                options={
                    "require": ["exp", "sub", "iss", "aud"],
                    "verify_signature": True,
                    "verify_exp": True,
                    "verify_iss": True,
                    "verify_aud": True,
                },
            )
        except ExpiredSignatureError as exc:
            raise TokenVerificationError(
                "Authentication token has expired.",
                error_code="TOKEN_EXPIRED",
            ) from exc
        except InvalidIssuerError as exc:
            raise TokenVerificationError(
                "Authentication token issuer is invalid.",
                error_code="INVALID_ISSUER",
            ) from exc
        except InvalidAudienceError as exc:
            raise TokenVerificationError(
                "Authentication token audience is invalid.",
                error_code="INVALID_AUDIENCE",
            ) from exc
        except (InvalidAlgorithmError, MissingRequiredClaimError, PyJWTInvalidTokenError) as exc:
            raise TokenVerificationError(
                "Authentication token is invalid.",
                error_code="INVALID_TOKEN",
            ) from exc

        user_id = _parse_user_uuid(payload.get("sub"))
        supabase_role = payload.get("role")
        if supabase_role != "authenticated":
            raise TokenVerificationError(
                "Token does not represent an authenticated Supabase user.",
                error_code="INVALID_TOKEN_ROLE",
            )

        raw_email = payload.get("email")
        email = raw_email.strip().lower() if isinstance(raw_email, str) and raw_email.strip() else None
        raw_email_verified = payload.get("email_verified")
        email_verified = raw_email_verified if isinstance(raw_email_verified, bool) else None
        raw_sid = payload.get("session_id")
        session_id = raw_sid if isinstance(raw_sid, str) and raw_sid.strip() else None

        return VerifiedTokenClaims(
            user_id=user_id,
            issuer=str(payload["iss"]),
            audience=self._settings.supabase_jwt_audience,
            supabase_role=supabase_role,
            email=email,
            email_verified=email_verified,
            session_id=session_id,
        )
