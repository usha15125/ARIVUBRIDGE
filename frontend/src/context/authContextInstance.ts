import type { Session } from '@supabase/supabase-js'
import { createContext } from 'react'
import type {
  ApplicationRole,
  AuthErrorCode,
  AuthLoginOutcome,
  AuthRegistrationOutcome,
  AuthStatus,
  AuthenticatedUser,
  RegisterFormValues,
} from '../types/auth'

export interface AuthContextValue {
  status: AuthStatus
  session: Session | null
  user: AuthenticatedUser | null
  role: ApplicationRole | null
  errorCode: AuthErrorCode | null
  isConfigured: boolean
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<AuthLoginOutcome>
  registerStudent: (
    values: RegisterFormValues,
  ) => Promise<AuthRegistrationOutcome>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  clearError: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
