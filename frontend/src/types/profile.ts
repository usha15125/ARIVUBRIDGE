import type { LanguageCode } from './auth'

export type AcademicYearKey =
  | 'year_1'
  | 'year_2'
  | 'year_3'
  | 'year_4'
  | 'postgraduate'

export type ExplanationStyle = 'simple' | 'detailed' | 'example_based'

export type LearningPace = 'gradual' | 'moderate' | 'fast'

export type SubjectInterestKey =
  | 'dataStructures'
  | 'discreteMath'
  | 'operatingSystems'
  | 'dbms'
  | 'aiMl'
  | 'webDevelopment'
  | 'computerNetworks'
  | 'softSkills'

export interface AccessibilityPreferences {
  highContrast: boolean
  largerText: boolean
  reducedMotion: boolean
  screenReaderHints: boolean
}

export interface StudentPersonalInfo {
  fullName: string
  email: string
  institution: string
  academicYear: AcademicYearKey | ''
}

export interface StudentAcademicInfo {
  degree: string
  department: string
  semester: string
  subjectsOfInterest: SubjectInterestKey[]
}

export interface StudentLearningPreferences {
  preferredLanguage: LanguageCode
  explanationStyle: ExplanationStyle
  learningPace: LearningPace
  accessibility: AccessibilityPreferences
}

export interface StudentProfile {
  isSampleData: boolean
  personal: StudentPersonalInfo
  academic: StudentAcademicInfo
  preferences: StudentLearningPreferences
}

/** Mirrors backend StudentProfileCompletionResponse. */
export interface PersistedProfileCompletion {
  completed_fields: string[]
  missing_fields: string[]
  completion_percent: number
  is_complete: boolean
  total_tracked_fields: number
}

/** Mirrors backend StudentProfileDetailResponse. */
export interface PersistedStudentProfileResponse {
  id: string
  email: string
  role: 'student'
  is_active: boolean
  full_name: string
  institution: string | null
  preferred_language: LanguageCode
  academic_year: AcademicYearKey | null
  degree: string | null
  department: string | null
  semester: string | null
  subjects_of_interest: string[]
  explanation_style: ExplanationStyle
  learning_pace: LearningPace
  accessibility_preferences: Record<string, boolean>
  completion: PersistedProfileCompletion
}

/** Mirrors backend StudentProfileUpdateRequest (never sends id/role/email/is_active). */
export interface StudentProfileUpdatePayload {
  full_name?: string
  institution?: string | null
  preferred_language?: LanguageCode
  academic_year?: AcademicYearKey | null
  degree?: string | null
  department?: string | null
  semester?: string | null
  subjects_of_interest?: string[]
  explanation_style?: ExplanationStyle
  learning_pace?: LearningPace
  accessibility_preferences?: Partial<AccessibilityPreferences>
}

export type ProfileErrorField =
  | 'fullName'
  | 'email'
  | 'institution'
  | 'degree'
  | 'department'
  | 'semester'
  | 'subjectsOfInterest'

export type ProfileErrorKey =
  | 'fullNameRequired'
  | 'emailRequired'
  | 'emailInvalid'
  | 'institutionRequired'
  | 'degreeRequired'
  | 'departmentRequired'
  | 'semesterInvalid'
  | 'subjectsRequired'

export type ProfileErrorMap = Partial<Record<ProfileErrorField, ProfileErrorKey>>
