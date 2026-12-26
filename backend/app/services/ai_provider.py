"""Replaceable backend-only AI provider abstraction for the AI Faculty Mentor.

Security invariants:
- API keys are read strictly from backend Settings (never hardcoded or logged).
- API keys are transmitted via the ``x-goog-api-key`` HTTP header, never in URLs.
- Never fabricates fake AI responses when unconfigured, timed out, or unavailable.
"""

import logging
from dataclasses import dataclass
from typing import Literal, Protocol

import httpx

from app.core.config import Settings

logger = logging.getLogger(__name__)

GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models"


class AIProviderError(RuntimeError):
    """Safe, sanitized error raised when an AI provider call cannot complete."""

    def __init__(self, status_code: int, error_code: str, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.error_code = error_code
        self.message = message


@dataclass(frozen=True)
class ProviderChatTurn:
    """Single conversation turn forwarded to the AI provider."""

    role: Literal["user", "model"]
    text: str


@dataclass(frozen=True)
class AIProviderReply:
    """Successful response returned by an AI provider."""

    text: str
    provider: str
    model: str
    finish_reason: str | None = None
    was_truncated: bool = False


class AIProvider(Protocol):
    """Minimal provider interface so Gemini can be swapped cleanly in the future."""

    @property
    def provider_name(self) -> str: ...

    @property
    def model_name(self) -> str: ...

    def is_configured(self) -> bool: ...

    def generate_reply(
        self,
        *,
        system_instruction: str,
        history: list[ProviderChatTurn],
        max_output_tokens: int,
    ) -> AIProviderReply: ...


def _extract_safe_upstream_error(
    response: httpx.Response,
    api_key: str,
) -> tuple[str | None, str]:
    """Extract sanitized error status/message from a Gemini error response without leaking keys."""
    upstream_status: str | None = None
    raw_message = ""
    try:
        payload = response.json()
        error_obj = payload.get("error") if isinstance(payload, dict) else None
        if isinstance(error_obj, dict):
            status_val = error_obj.get("status")
            if isinstance(status_val, str) and status_val.strip():
                upstream_status = status_val.strip()
            msg_val = error_obj.get("message")
            if isinstance(msg_val, str):
                raw_message = msg_val
    except ValueError:
        raw_message = ""

    sanitized = " ".join(raw_message.split())
    if api_key:
        sanitized = sanitized.replace(api_key, "[REDACTED]")
    if len(sanitized) > 240:
        sanitized = sanitized[:237] + "..."
    return upstream_status, sanitized


class GeminiAIProvider:
    """Google Gemini REST provider using httpx with strict timeouts and safe errors."""

    def __init__(
        self,
        settings: Settings,
        *,
        transport: httpx.BaseTransport | None = None,
    ) -> None:
        self._settings = settings
        self._transport = transport

    @property
    def provider_name(self) -> str:
        return "gemini"

    @property
    def model_name(self) -> str:
        return self._settings.gemini_model

    def is_configured(self) -> bool:
        return self._settings.is_gemini_configured()

    def generate_reply(
        self,
        *,
        system_instruction: str,
        history: list[ProviderChatTurn],
        max_output_tokens: int,
    ) -> AIProviderReply:
        api_key = self._settings.get_gemini_api_key()
        if not self.is_configured() or not api_key:
            raise AIProviderError(
                status_code=503,
                error_code="AI_NOT_CONFIGURED",
                message=(
                    "AI Faculty Mentor is not configured yet. Set a valid "
                    "GEMINI_API_KEY in backend/.env and restart the backend server."
                ),
            )

        url = f"{GEMINI_API_BASE_URL}/{self._settings.gemini_model}:generateContent"
        payload = {
            "systemInstruction": {
                "parts": [{"text": system_instruction}],
            },
            "contents": [
                {"role": turn.role, "parts": [{"text": turn.text}]}
                for turn in history
            ],
            "generationConfig": {
                "temperature": 0.4,
                "maxOutputTokens": max_output_tokens,
            },
        }

        try:
            with httpx.Client(
                timeout=self._settings.gemini_timeout_seconds,
                transport=self._transport,
            ) as client:
                response = client.post(
                    url,
                    headers={
                        "Content-Type": "application/json",
                        "x-goog-api-key": api_key,
                    },
                    json=payload,
                )
        except httpx.TimeoutException as exc:
            logger.warning("Gemini request timed out after %.1fs", self._settings.gemini_timeout_seconds)
            raise AIProviderError(
                status_code=504,
                error_code="AI_TIMEOUT",
                message="The AI Mentor took too long to respond. Please try again.",
            ) from exc
        except httpx.RequestError as exc:
            logger.warning("Gemini request failed (%s)", type(exc).__name__)
            raise AIProviderError(
                status_code=502,
                error_code="AI_UNAVAILABLE",
                message="Unable to reach the AI Mentor service right now. Please retry.",
            ) from exc

        if response.status_code >= 400:
            upstream_status, upstream_message = _extract_safe_upstream_error(
                response,
                api_key,
            )
            logger.warning(
                "Gemini upstream error (model=%s, http_status=%s, status=%s, message=%s)",
                self._settings.gemini_model,
                response.status_code,
                upstream_status or "UNKNOWN",
                upstream_message or "none",
            )
            if response.status_code == 429:
                raise AIProviderError(
                    status_code=429,
                    error_code="AI_RATE_LIMITED",
                    message=(
                        "The AI Mentor is temporarily rate-limited or quota-exceeded. "
                        "Please wait a moment and try again."
                    ),
                )
            if response.status_code in (401, 403):
                raise AIProviderError(
                    status_code=502,
                    error_code="AI_AUTH_ERROR",
                    message=(
                        "The AI Mentor API key was rejected or lacks permission. "
                        "Please verify GEMINI_API_KEY in backend/.env."
                    ),
                )
            if response.status_code == 404:
                raise AIProviderError(
                    status_code=502,
                    error_code="AI_MODEL_NOT_FOUND",
                    message=(
                        f"The configured Gemini model ('{self._settings.gemini_model}') "
                        "is unavailable or not supported for this account. "
                        "Please update GEMINI_MODEL in backend/.env and restart the backend server."
                    ),
                )
            if response.status_code == 400:
                raise AIProviderError(
                    status_code=502,
                    error_code="AI_BAD_REQUEST",
                    message=(
                        "The AI Mentor request was rejected by the provider. "
                        "Please rephrase your question or verify the backend Gemini settings."
                    ),
                )
            if response.status_code >= 500:
                raise AIProviderError(
                    status_code=502,
                    error_code="AI_UNAVAILABLE",
                    message=(
                        "The AI Mentor service is temporarily overloaded or unavailable. "
                        "Please try again in a moment."
                    ),
                )
            raise AIProviderError(
                status_code=502,
                error_code="AI_PROVIDER_ERROR",
                message="The AI Mentor provider could not complete this request. Please retry later.",
            )

        finish_reason: str | None = None
        try:
            data = response.json()
            candidates = data.get("candidates") or []
            if not candidates:
                prompt_feedback = data.get("promptFeedback") or {}
                block_reason = prompt_feedback.get("blockReason")
                logger.warning(
                    "Gemini returned no candidates (model=%s, block_reason=%s)",
                    self._settings.gemini_model,
                    block_reason or "none",
                )
                reply_text = ""
            else:
                first_candidate = candidates[0] if isinstance(candidates[0], dict) else {}
                raw_finish = first_candidate.get("finishReason")
                finish_reason = raw_finish.strip() if isinstance(raw_finish, str) and raw_finish.strip() else None
                parts = (first_candidate.get("content") or {}).get("parts") or []
                text_chunks = [
                    str(part.get("text", "")).strip()
                    for part in parts
                    if isinstance(part, dict) and part.get("text")
                ]
                reply_text = "\n\n".join(chunk for chunk in text_chunks if chunk).strip()
                if not reply_text:
                    logger.warning(
                        "Gemini returned empty text (model=%s, finish_reason=%s)",
                        self._settings.gemini_model,
                        finish_reason or "none",
                    )
                elif finish_reason == "MAX_TOKENS":
                    usage = data.get("usageMetadata") if isinstance(data.get("usageMetadata"), dict) else {}
                    logger.warning(
                        "Gemini reply truncated at MAX_TOKENS (model=%s, max_output_tokens=%s, output_tokens=%s, thought_tokens=%s)",
                        self._settings.gemini_model,
                        max_output_tokens,
                        usage.get("candidatesTokenCount"),
                        usage.get("thoughtsTokenCount"),
                    )
        except (ValueError, IndexError, KeyError, TypeError) as exc:
            logger.warning("Gemini response parsing failed (%s)", type(exc).__name__)
            raise AIProviderError(
                status_code=502,
                error_code="AI_INVALID_RESPONSE",
                message="Received an unexpected response from the AI Mentor provider.",
            ) from exc

        if not reply_text:
            raise AIProviderError(
                status_code=502,
                error_code="AI_EMPTY_RESPONSE",
                message="The AI Mentor did not return a usable answer. Please rephrase and try again.",
            )

        return AIProviderReply(
            text=reply_text,
            provider=self.provider_name,
            model=self.model_name,
            finish_reason=finish_reason,
            was_truncated=finish_reason == "MAX_TOKENS",
        )
