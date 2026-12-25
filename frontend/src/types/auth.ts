export type LanguageCode = 'en' | 'ta' | 'hi'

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
