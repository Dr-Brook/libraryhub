import type { ReactNode } from 'react'

type IconProps = {
  className?: string
}

function Svg({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className ?? 'h-5 w-5'}
    >
      {children}
    </svg>
  )
}

export function ArrowRight({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </Svg>
  )
}

export function PinIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.6" />
    </Svg>
  )
}

export function SearchIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4 4" />
    </Svg>
  )
}

export function SparkleIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 3.5c.9 3.9 1.6 4.6 5.5 5.5-3.9.9-4.6 1.6-5.5 5.5-.9-3.9-1.6-4.6-5.5-5.5 3.9-.9 4.6-1.6 5.5-5.5Z" />
      <path d="M18 15c.4 1.7.8 2.1 2.5 2.5-1.7.4-2.1.8-2.5 2.5-.4-1.7-.8-2.1-2.5-2.5 1.7-.4 2.1-.8 2.5-2.5Z" />
    </Svg>
  )
}

const CATEGORY_PATHS: Record<string, ReactNode> = {
  'maker-tech-spaces': (
    <>
      <rect x="5" y="5" width="14" height="14" rx="2.5" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </>
  ),
  'library-of-things': (
    <>
      <path d="M3 8.5 12 4l9 4.5v9L12 22l-9-4.5z" />
      <path d="M3 8.5 12 13l9-4.5M12 13v9" />
    </>
  ),
  'digital-streaming': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8.5 16 12l-6 3.5z" />
    </>
  ),
  'career-business': (
    <>
      <rect x="3" y="7.5" width="18" height="12" rx="2.5" />
      <path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3 12.5h18" />
    </>
  ),
  'government-services': (
    <>
      <path d="M12 3 3 8h18z" />
      <path d="M5 8v9M9.5 8v9M14.5 8v9M19 8v9M3 20h18" />
    </>
  ),
  'creative-maker': (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.9 0-.7-.3-1.2-.6-1.7-.4-.5-.6-1-.6-1.6 0-1.1.9-2 2-2h1.6A4.6 4.6 0 0 0 21 9.3C20.4 5.7 16.6 3 12 3Z" />
      <circle cx="8.2" cy="9.6" r="1" />
      <circle cx="12" cy="7.6" r="1" />
      <circle cx="15.8" cy="9.6" r="1" />
    </>
  ),
  'historical-research': (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
      <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5" />
    </>
  ),
  'mobile-outreach': (
    <>
      <path d="M3 16.5V8h8.5l3 3H18a3 3 0 0 1 3 3v2.5" />
      <path d="M2 16.5h2.5M9 16.5h6.5M20.5 16.5H21" />
      <circle cx="6.2" cy="17.8" r="1.8" />
      <circle cx="17.6" cy="17.8" r="1.8" />
    </>
  ),
  'education-steam': (
    <>
      <path d="M2.5 9 12 4.5 21.5 9 12 13.5z" />
      <path d="M6 11.2v4.3c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4.3" />
      <path d="M21.5 9v5" />
    </>
  ),
}

export function CategoryIcon({ category, className }: IconProps & { category: string }) {
  return <Svg className={className}>{CATEGORY_PATHS[category] ?? CATEGORY_PATHS['education-steam']}</Svg>
}
