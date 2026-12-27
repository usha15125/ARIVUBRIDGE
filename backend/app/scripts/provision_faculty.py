"""Secure offline CLI to provision an authorized ARIVUBRIDGE faculty account.

Usage (from backend/):

  Mode 1 — Automatic (requires SUPABASE_SERVICE_ROLE_KEY in backend/.env):
      .venv\\Scripts\\python.exe -m app.scripts.provision_faculty --mode create \\
          --email faculty@institution.edu --full-name "Dr. Name" --institution "College"

      Password is read securely via getpass prompt (never passed as a CLI flag).

  Mode 2 — Link existing Supabase Auth user (no service-role key required):
      1. Create the faculty user in Supabase Dashboard -> Authentication -> Users
         (enable Auto Confirm User or verify the email).
      2. Copy that user's UUID and run:
      .venv\\Scripts\\python.exe -m app.scripts.provision_faculty --mode link \\
          --user-id <SUPABASE_AUTH_UUID> --email faculty@institution.edu \\
          --full-name "Dr. Name" --institution "College"
"""

import argparse
import getpass
import sys
import uuid

from app.core.config import get_settings
from app.core.database import DatabaseNotConfiguredError, get_session_factory
from app.services.faculty_provisioning_service import (
    FacultyProvisioningError,
    link_faculty_user_record,
    provision_faculty_account,
)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Backend-only CLI for provisioning an authorized ARIVUBRIDGE faculty account."
    )
    parser.add_argument(
        "--mode",
        choices=("create", "link"),
        required=True,
        help="'create' creates in Supabase Auth + DB (needs SUPABASE_SERVICE_ROLE_KEY); 'link' links an existing Auth UUID.",
    )
    parser.add_argument("--user-id", help="Supabase Auth user UUID (required for --mode link).")
    parser.add_argument("--email", required=True, help="Faculty email address.")
    parser.add_argument("--full-name", required=True, help="Faculty display name.")
    parser.add_argument("--institution", default=None, help="Institution or college name.")
    parser.add_argument(
        "--language",
        choices=("en", "ta", "hi"),
        default="en",
        help="Preferred language (en, ta, hi).",
    )
    args = parser.parse_args()

    settings = get_settings()
    try:
        session_factory = get_session_factory(settings)
    except DatabaseNotConfiguredError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1

    try:
        with session_factory() as db:
            if args.mode == "link":
                if not args.user_id:
                    print("ERROR: --user-id is required when using --mode link.", file=sys.stderr)
                    return 2
                try:
                    auth_uuid = uuid.UUID(args.user_id.strip())
                except ValueError:
                    print("ERROR: --user-id must be a valid UUID.", file=sys.stderr)
                    return 2
                result = link_faculty_user_record(
                    db,
                    auth_user_id=auth_uuid,
                    email=args.email,
                    full_name=args.full_name,
                    institution=args.institution,
                    preferred_language=args.language,
                )
            else:
                if not settings.has_supabase_service_role_key():
                    print(
                        "ERROR: SUPABASE_SERVICE_ROLE_KEY is not set in backend/.env. "
                        "Either add it locally to backend/.env (never frontend/.env.local) "
                        "or create the user in Supabase Dashboard and re-run with --mode link.",
                        file=sys.stderr,
                    )
                    return 2
                pw1 = getpass.getpass("Enter faculty password (min 8 chars, hidden): ")
                pw2 = getpass.getpass("Confirm faculty password (hidden): ")
                if pw1 != pw2:
                    print("ERROR: Passwords do not match.", file=sys.stderr)
                    return 2
                result = provision_faculty_account(
                    db,
                    settings,
                    email=args.email,
                    password=pw1,
                    full_name=args.full_name,
                    institution=args.institution,
                    preferred_language=args.language,
                )
    except FacultyProvisioningError as exc:
        print(f"ERROR ({exc.status_code}): {exc.message}", file=sys.stderr)
        return 1

    print(f"OK: {result.message}")
    print(f"  user_id : {result.user_id}")
    print(f"  email   : {result.email}")
    print(f"  role    : {result.role}")
    print(f"  created : {result.created}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
