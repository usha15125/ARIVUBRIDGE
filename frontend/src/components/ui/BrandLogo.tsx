import { GraduationCap } from 'lucide-react'

interface BrandLogoProps {
  tone?: 'light' | 'dark'
  subtitle?: string
}

export function BrandLogo({ tone = 'light', subtitle }: BrandLogoProps) {
  const isLightText = tone === 'light'

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 ${
          isLightText
            ? 'bg-white/12 text-progress-300 ring-1 ring-white/20'
            : 'bg-navy-900 text-white shadow-sm'
        }`}
      >
        <GraduationCap className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p
          className={`text-lg font-bold tracking-tight ${
            isLightText ? 'text-white' : 'text-navy-900'
          }`}
        >
          ARIVU<span className={isLightText ? 'text-progress-300' : 'text-royal-600'}>BRIDGE</span>
        </p>
        {subtitle && (
          <p
            className={`truncate text-xs ${
              isLightText ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}
