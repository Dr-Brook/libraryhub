'use client'

import { usePathname } from 'next/navigation'

const navLinks = [
  { label: 'Libraries', href: '/libraries' },
  { label: 'Search', href: '/search' },
  { label: 'About', href: '/about' },
]

export function NavLinks() {
  const pathname = usePathname()

  return (
    <nav aria-label="Main" className="flex items-center gap-4 sm:gap-7">
      {navLinks.map((link) => {
        const active = pathname === link.href || pathname?.startsWith(`${link.href}/`)

        return (
          <a
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={`relative pb-1 text-[13px] font-medium transition-colors sm:text-sm ${
              active ? 'text-ink' : 'text-ink-soft/80 hover:text-ink'
            }`}
          >
            {link.label}
            <span
              className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gold-500 transition-transform duration-200 ${
                active ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
          </a>
        )
      })}
    </nav>
  )
}
