import type {
  PersistedStudentProfileResponse,
  StudentProfile,
  StudentProfileUpdatePayload,
  SubjectInterestKey,
} from '../types/profile'

const VALID_SUBJECT_KEYS: ReadonlySet<SubjectInterestKey> = new Set([
  'dataStructures',
  'discreteMath',
  'operatingSystems',
  'dbms',
  'aiMl',
  'webDevelopment',
  'computerNetworks',
  'softSkills',
])

const INITIAL_DEMO_PROFILE: StudentProfile = {
  isSampleData: true,
  personal: {
    fullName: 'Sample Learner',
    email: 'sample.learner@arivubridge.demo',
    institution: 'ARIVUBRIDGE Demo Campus',
    academicYear: 'year_2',
  },
  academic: {
    degree: 'B.E. Computer Science & Engineering',
    department: 'Computer Science',
    semester: '4',
    subjectsOfInterest: ['dataStructures', 'discreteMath', 'dbms', 'aiMl'],
  },
  preferences: {
    preferredLanguage: 'en',
    explanationStyle: 'example_based',
    learningPace: 'moderate',
    accessibility: {
      highContrast: false,
      largerText: false,
      reducedMotion: false,
      screenReaderHints: true,
    },
  },
}

export function cloneStudentProfile(profile: StudentProfile): StudentProfile {
  return {
    ...profile,
    personal: { ...profile.personal },
    academic: {
      ...profile.academic,
      subjectsOfInterest: [...profile.academic.subjectsOfInterest],
    },
    preferences: {
      ...profile.preferences,
      accessibility: { ...profile.preferences.accessibility },
    },
  }
}

export function getInitialStudentProfile(): StudentProfile {
  return cloneStudentProfile(INITIAL_DEMO_PROFILE)
}

/**
 * Converts a persisted backend profile response to the frontend StudentProfile
 * model WITHOUT inventing missing academic values.
 */
export function mapPersistedToStudentProfile(
  data: PersistedStudentProfileResponse,
): StudentProfile {
  const subjects = (data.subjects_of_interest ?? []).filter(
    (key): key is SubjectInterestKey =>
      VALID_SUBJECT_KEYS.has(key as SubjectInterestKey),
  )

  return {
    isSampleData: false,
    personal: {
      fullName: data.full_name,
      email: data.email,
      institution: data.institution ?? '',
      academicYear: data.academic_year ?? '',
    },
    academic: {
      degree: data.degree ?? '',
      department: data.department ?? '',
      semester: data.semester ?? '',
      subjectsOfInterest: subjects,
    },
    preferences: {
      preferredLanguage: data.preferred_language,
      explanationStyle: data.explanation_style,
      learningPace: data.learning_pace,
      accessibility: {
        highContrast: Boolean(data.accessibility_preferences?.highContrast),
        largerText: Boolean(data.accessibility_preferences?.largerText),
        reducedMotion: Boolean(data.accessibility_preferences?.reducedMotion),
        screenReaderHints: Boolean(
          data.accessibility_preferences?.screenReaderHints,
        ),
      },
    },
  }
}

/**
 * Maps editable UI fields to the strict FastAPI StudentProfileUpdateRequest.
 * Never includes read-only identity fields (id, email, role, is_active).
 */
export function mapStudentProfileToUpdatePayload(
  profile: StudentProfile,
): StudentProfileUpdatePayload {
  return {
    full_name: profile.personal.fullName.trim(),
    institution: profile.personal.institution.trim() || null,
    preferred_language: profile.preferences.preferredLanguage,
    academic_year: profile.personal.academicYear || null,
    degree: profile.academic.degree.trim() || null,
    department: profile.academic.department.trim() || null,
    semester: profile.academic.semester.trim() || null,
    subjects_of_interest: [...profile.academic.subjectsOfInterest],
    explanation_style: profile.preferences.explanationStyle,
    learning_pace: profile.preferences.learningPace,
    accessibility_preferences: { ...profile.preferences.accessibility },
  }
}

export function getProfileInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return 'AB'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
