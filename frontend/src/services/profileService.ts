import type { StudentProfile } from '../types/profile'

/**
 * Demonstration profile service layer for Phase 4 (Student Profile Management).
 *
 * Future FastAPI + PostgreSQL integration points:
 * - GET  `${import.meta.env.VITE_API_BASE_URL}/api/v1/student/profile`
 * - PUT  `${import.meta.env.VITE_API_BASE_URL}/api/v1/student/profile`
 *
 * Values below are strictly non-personal demonstration data stored only in
 * local React component state for this frontend phase.
 */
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

export function getProfileInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return 'AB'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
