import { Eye, EyeOff } from 'lucide-react'
import { useState, type InputHTMLAttributes, type ReactNode } from 'react'

interface FormInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id: string
  label: string
  icon?: ReactNode
  error?: string
  hint?: string
  optionalLabel?: string
  showPasswordLabel?: string
  hidePasswordLabel?: string
}

export function FormInput({
  id,
  label,
  icon,
  error,
  hint,
  optionalLabel,
  type = 'text',
  showPasswordLabel = 'Show password',
  hidePasswordLabel = 'Hide password',
  required,
  className = '',
  ...rest
}: FormInputProps) {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const isPasswordField = type === 'password'
  const resolvedType = isPasswordField && passwordVisible ? 'text' : type

  const errorId = error ? `${id}-error` : undefined
  const hintId = hint ? `${id}-hint` : undefined
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-800"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-rose-600" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {optionalLabel && (
          <span className="text-xs font-normal text-slate-500">
            {optionalLabel}
          </span>
        )}
      </div>

      <div className="relative">
        {icon && (
          <span
            className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 transition-colors duration-200 ${
              error ? 'text-rose-600' : 'text-slate-500'
            }`}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}

        <input
          id={id}
          type={resolvedType}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`h-11 w-full rounded-lg border bg-white text-sm text-slate-900 placeholder:text-slate-500 transition-all duration-200 focus:outline-none focus:ring-2 ${
            icon ? 'pl-10' : 'pl-3.5'
          } ${isPasswordField ? 'pr-11' : 'pr-3.5'} ${
            error
              ? 'border-rose-500 bg-rose-50/30 focus:border-rose-600 focus:ring-rose-200'
              : 'border-slate-400/80 hover:border-slate-500 focus:border-royal-600 focus:ring-royal-100'
          } ${className}`}
          {...rest}
        />

        {isPasswordField && (
          <button
            type="button"
            onClick={() => setPasswordVisible((prev) => !prev)}
            aria-label={passwordVisible ? hidePasswordLabel : showPasswordLabel}
            aria-pressed={passwordVisible}
            className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 transition-colors hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-royal-600"
          >
            {passwordVisible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {hint && !error && (
        <p id={hintId} className="text-xs leading-relaxed text-slate-500">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium leading-relaxed text-rose-600"
        >
          {error}
        </p>
      )}
    </div>
  )
}
