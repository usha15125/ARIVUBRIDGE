import type { Session } from '@supabase/supabase-js'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { FacultyClassesPage } from '../pages/faculty/FacultyClassesPage'
import { ApiError } from '../services/apiClient'
import type { AuthenticatedUser } from '../types/auth'
import type {
  ApiFacultyClassDetailResponse,
  ApiFacultyClassSummary,
  ApiFacultySubjectOption,
} from '../types/facultyApi'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchFacultySubjects = vi.fn()
const mockFetchFacultyClasses = vi.fn()
const mockCreateFacultyClass = vi.fn()
const mockFetchFacultyClassDetail = vi.fn()
const mockEnrollStudentInClass = vi.fn()
const mockRemoveStudentFromClass = vi.fn()

vi.mock('../config/env', () => ({
  isSupabaseConfigured: () => true,
  getApiBaseUrl: () => 'http://127.0.0.1:8000',
  getSupabaseConfig: () => ({
    url: 'https://demo-ref.supabase.co',
    publishableKey: 'pub-test-key',
  }),
}))

vi.mock('../services/authService', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../services/authService')>()
  return {
    ...actual,
    getCurrentSession: (...args: unknown[]) => mockGetCurrentSession(...args),
    subscribeToAuthStateChanges: () => () => {},
  }
})

vi.mock('../services/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/apiClient')>()
  return {
    ...actual,
    fetchCurrentUser: (...args: unknown[]) => mockFetchCurrentUser(...args),
    fetchFacultySubjects: (...args: unknown[]) =>
      mockFetchFacultySubjects(...args),
    fetchFacultyClasses: (...args: unknown[]) =>
      mockFetchFacultyClasses(...args),
    createFacultyClass: (...args: unknown[]) => mockCreateFacultyClass(...args),
    fetchFacultyClassDetail: (...args: unknown[]) =>
      mockFetchFacultyClassDetail(...args),
    enrollStudentInClass: (...args: unknown[]) =>
      mockEnrollStudentInClass(...args),
    removeStudentFromClass: (...args: unknown[]) =>
      mockRemoveStudentFromClass(...args),
  }
})

const FAC_SESSION: Session = {
  access_token: 'faculty-classes-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'prof@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-12-26T00:00:00Z',
  },
}

const FAC_USER: AuthenticatedUser = {
  id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  email: 'prof@college.edu',
  full_name: 'Prof. Epistara',
  role: 'faculty',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const SUBJECTS: ApiFacultySubjectOption[] = [
  {
    id: 'statistics',
    title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
    description: { en: 'Stats core', ta: 'TA', hi: 'HI' },
  },
]

const CREATED_CLASS: ApiFacultyClassSummary = {
  id: 'cls-new',
  code: 'STAT-2026',
  name: { en: 'Stats Batch A', ta: 'Stats Batch A', hi: 'Stats Batch A' },
  programme: { en: 'Statistics', ta: 'Statistics', hi: 'Statistics' },
  subject_id: 'statistics',
  subject_title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
  academic_year: '2026-27',
  semester: '1',
  enrolled_students_count: 0,
  submitted_assessments_count: 0,
  concepts_requiring_attention: 0,
}

const DETAIL_WITH_STUDENT: ApiFacultyClassDetailResponse = {
  class_info: { ...CREATED_CLASS, enrolled_students_count: 1 },
  students: [
    {
      student_id: 'stu-1',
      full_name: 'Student Alpha',
      email: 'alpha@college.edu',
      institution: 'Epistara College',
      preferred_language: 'en',
      enrolled_at: '2026-12-26T10:00:00Z',
    },
  ],
}

function renderClassesPage() {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/faculty/classes']}>
          <Routes>
            <Route
              path="/faculty/classes"
              element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <FacultyClassesPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Phase 24 Faculty Class & Enrollment Management', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockGetCurrentSession.mockResolvedValue({ session: FAC_SESSION, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(FAC_USER)
    mockFetchFacultySubjects.mockResolvedValue(SUBJECTS)
    mockFetchFacultyClasses.mockResolvedValue([])
    mockCreateFacultyClass.mockResolvedValue(CREATED_CLASS)
    mockFetchFacultyClassDetail.mockResolvedValue({
      class_info: CREATED_CLASS,
      students: [],
    })
    mockEnrollStudentInClass.mockResolvedValue(DETAIL_WITH_STUDENT.students[0])
    mockRemoveStudentFromClass.mockResolvedValue(undefined)
  })

  it('creates a class, enrolls a student, handles duplicate error, removes enrollment, and translates EN/TA/HI', async () => {
    const user = userEvent.setup()
    renderClassesPage()

    await waitFor(() => {
      expect(screen.getByText(/no classes created yet/i)).toBeInTheDocument()
    })

    // Create class
    await user.type(screen.getByLabelText(/class name/i), 'Stats Batch A')
    await user.click(screen.getByRole('button', { name: /create class/i }))

    await waitFor(() => {
      expect(mockCreateFacultyClass).toHaveBeenCalledWith(
        'faculty-classes-token',
        expect.objectContaining({
          class_name: 'Stats Batch A',
          subject_id: 'statistics',
          academic_year: '2026-27',
          semester: '1',
        }),
      )
      expect(screen.getByText(/class created successfully/i)).toBeInTheDocument()
    })

    // Enroll student
    mockFetchFacultyClassDetail.mockResolvedValueOnce(DETAIL_WITH_STUDENT)
    mockFetchFacultyClasses.mockResolvedValueOnce([DETAIL_WITH_STUDENT.class_info])
    await user.type(
      screen.getByPlaceholderText(/student@college.edu/i),
      'alpha@college.edu',
    )
    await user.click(screen.getByRole('button', { name: /enroll student/i }))

    await waitFor(() => {
      expect(mockEnrollStudentInClass).toHaveBeenCalledWith(
        'faculty-classes-token',
        'cls-new',
        'alpha@college.edu',
      )
      expect(screen.getByText('Student Alpha')).toBeInTheDocument()
    })

    // Duplicate enrollment surfaces safe 409 error
    mockEnrollStudentInClass.mockRejectedValueOnce(
      new ApiError(409, 'HTTP_409', 'This student is already enrolled in this class.'),
    )
    await user.type(
      screen.getByPlaceholderText(/student@college.edu/i),
      'alpha@college.edu',
    )
    await user.click(screen.getByRole('button', { name: /enroll student/i }))
    await waitFor(() => {
      expect(screen.getByText(/already enrolled/i)).toBeInTheDocument()
    })

    // Remove enrollment
    mockFetchFacultyClassDetail.mockResolvedValueOnce({
      class_info: CREATED_CLASS,
      students: [],
    })
    await user.click(screen.getByRole('button', { name: /^remove$/i }))
    await waitFor(() => {
      expect(mockRemoveStudentFromClass).toHaveBeenCalledWith(
        'faculty-classes-token',
        'cls-new',
        'stu-1',
      )
      expect(screen.getByText(/remain intact/i)).toBeInTheDocument()
    })

    // Tamil & Hindi UI switching
    await user.click(screen.getByRole('button', { name: 'தமிழ்' }))
    expect(
      screen.getByRole('heading', { level: 1, name: /வகுப்பு மற்றும் மாணவர் சேர்க்கை மேலாண்மை/i }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }))
    expect(
      screen.getByRole('heading', { level: 1, name: /कक्षा एवं नामांकन प्रबंधन/i }),
    ).toBeInTheDocument()
  })
})
