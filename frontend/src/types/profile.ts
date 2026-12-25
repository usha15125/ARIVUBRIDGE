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
  academicYear: AcademicYearKey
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
  isSampleData: true
  personal: StudentPersonalInfo
  academic: StudentAcademicInfo
  preferences: StudentLearningPreferences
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
