import { Logo } from './Logo'
import { NavLinks } from './NavLinks'

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8 sm:py-4">
        <a href="/" className="group flex items-center gap-2.5">
          <Logo size={34} className="transition-transform duration-300 group-hover:-rotate-3" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">
              LibraryHub
            </span>
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.24em] text-gold-700">
              DMV
            </span>
          </span>
        </a>

        <div className="flex items-center gap-5 sm:gap-8">
          <NavLinks />
          <a href="/libraries" className="btn btn-ink hidden px-4 py-2.5 sm:inline-flex">
            Browse
          </a>
        </div>
      </div>
    </header>
  )
}
