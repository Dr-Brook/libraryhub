import { Logo } from './Logo'

const columns = [
  {
    title: 'Browse',
    links: [
      { label: 'All libraries', href: '/libraries' },
      { label: 'Search offerings', href: '/search' },
      { label: 'About LibraryHub', href: '/about' },
    ],
  },
  {
    title: 'Regions',
    links: [
      { label: 'Washington, DC', href: '/libraries?state=DC' },
      { label: 'Maryland', href: '/libraries?state=MD' },
      { label: 'Virginia', href: '/libraries?state=VA' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo size={32} />
            <span className="font-display text-lg font-semibold text-white">LibraryHub</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-navy-200">
            A field guide to the maker spaces, tool libraries, streaming services and programs hiding in
            plain sight across DC, Maryland and Virginia.
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-400">
              {column.title}
            </p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-navy-200 transition-colors hover:text-gold-300"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-navy-300 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>&copy; {new Date().getFullYear()} LibraryHub — Discover DMV library offerings.</p>
          <p className="text-navy-400">Built for the DMV community. Not affiliated with any library system.</p>
        </div>
      </div>
    </footer>
  )
}
