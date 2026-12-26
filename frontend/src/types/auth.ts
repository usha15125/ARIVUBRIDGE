export type LanguageCode = 'en' | 'ta' | 'hi'

/** Matches backend PostgreSQL users.role constraint (no admin role). */
export type ApplicationRole = 'student' | 'faculty'

export type AcademicYearOption =
  | ''
  | 'year_1'
  | 'year_2'
  | 'year_3'
  | 'year_4'
  | 'postgraduate'

export interface LoginFormValues {
  email: string
  password: string
  rememberMe: boolean
}

export interface RegisterFormValues {
  fullName: string
  email: string
  institution: string
  academicYear: AcademicYearOption
  preferredLanguage: LanguageCode
  password: string
  confirmPassword: string
}

export type LoginFormErrors = Partial<Record<'email' | 'password', string>>

export type RegisterFormErrors = Partial<
  Record<
    | 'fullName'
    | 'email'
    | 'institution'
    | 'password'
    | 'confirmPassword',
    string
  >
>

/** Mirrors backend app/schemas/auth.py StudentProfileSummary. */
export interface StudentProfileSummary {
  academic_year: string | null
  degree: string | null
  department: string | null
  semester: string | null
  subjects_of_interest: string[]
  explanation_style: string
  learning_pace: string
  accessibility_preferences: Record<string, unknown>
}

/** Mirrors backend app/schemas/auth.py AuthenticatedUserResponse. */
export interface AuthenticatedUser {
  id: string
  email: string
  full_name: string
  role: ApplicationRole
  institution: string | null
  preferred_language: string
  is_active: boolean
  student_profile: StudentProfileSummary | null
}

/** Safe student onboarding metadata sent to POST /api/v1/auth/provision-student.
 *  Never includes a role field; backend strictly assigns ``student``. */
export interface StudentProvisionPayload {
  full_name?: string | null
  institution?: string | null
  academic_year?: Exclude<AcademicYearOption, ''> | null
  preferred_language?: LanguageCode
}

/** Mirrors backend app/schemas/auth.py StudentProvisionResponse. */
export interface StudentProvisionResponse {
  status: 'created' | 'existing'
  created: boolean
  message: string
  user: AuthenticatedUser
}

export type AuthStatus =
  | 'loading'
  | 'unauthenticated'
  | 'authenticated'
  | 'unauthorized'
  | 'error'

export type AuthErrorCode =
  | 'config_missing'
  | 'invalid_credentials'
  | 'email_not_confirmed'
  | 'user_already_exists'
  | 'weak_password'
  | 'rate_limited'
  | 'session_expired'
  | 'invalid_token'
  | 'invalid_recovery_link'
  | 'same_password'
  | 'not_provisioned'
  | 'account_inactive'
  | 'auth_not_configured'
  | 'backend_unreachable'
  | 'network_error'
  | 'generic_error'

export type AuthRegistrationOutcome =
  | {
      status: 'email_verification_required'
      email: string
    }
  | {
      status: 'provisioning_pending'
      email: string
      errorCode: AuthErrorCode
    }
  | {
      status: 'authenticated'
      user: AuthenticatedUser
    }
  | {
      status: 'error'
      errorCode: AuthErrorCode
    }

export type AuthLoginOutcome =
  | {
      status: 'authenticated'
      user: AuthenticatedUser
    }
  | {
      status: 'unauthorized'
      errorCode: AuthErrorCode
    }
  | {
      status: 'error'
      errorCode: AuthErrorCode
    }
