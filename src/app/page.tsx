import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { ArrowRight, CategoryIcon, SearchIcon, SparkleIcon } from '../components/icons'

const CATEGORIES = [
  {
    value: 'maker-tech-spaces',
    label: 'Maker & Tech Spaces',
    desc: '3D printers, laser cutters, recording booths and soldering benches.',
  },
  {
    value: 'library-of-things',
    label: 'Library of Things',
    desc: 'Borrow telescopes, sewing machines, hotspots and instruments.',
  },
  {
    value: 'digital-streaming',
    label: 'Digital Streaming',
    desc: 'Free films, music, audiobooks and comics with your card.',
  },
  {
    value: 'career-business',
    label: 'Career & Business',
    desc: 'Resume reviews, job labs, interview rooms and coworking desks.',
  },
  {
    value: 'education-steam',
    label: 'Education & STEAM',
    desc: 'Coding clubs, tutoring, homework help and learning labs.',
  },
  {
    value: 'historical-research',
    label: 'Historical Research',
    desc: 'Archives, genealogy desks and local history collections.',
  },
]

const REGIONS = [
  {
    code: 'DC',
    name: 'District of Columbia',
    desc: 'Neighborhood branches and the MLK Jr. Memorial Library.',
    tile: 'from-gold-100 to-gold-300 text-gold-900',
    href: '/libraries?state=DC',
  },
  {
    code: 'MD',
    name: 'Maryland',
    desc: 'Montgomery, Prince George’s, Howard, Baltimore and beyond.',
    tile: 'from-sage-100 to-sage-500/70 text-sage-700',
    href: '/libraries?state=MD',
  },
  {
    code: 'VA',
    name: 'Virginia',
    desc: 'Fairfax, Arlington, Loudoun, Prince William and Richmond.',
    tile: 'from-clay-100 to-clay-500/70 text-clay-700',
    href: '/libraries?state=VA',
  },
]

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-ink text-paper">
          <div className="hero-grid pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute -left-40 -top-48 h-[440px] w-[440px] rounded-full bg-navy-500/45 blur-[130px]" />
          <div className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-gold-500/20 blur-[120px]" />

          <div className="relative mx-auto grid max-w-6xl gap-14 px-5 pb-16 pt-16 sm:px-8 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-24 lg:pt-28">
            <div className="animate-rise">
              <p className="eyebrow text-gold-300">Serving DC · Maryland · Virginia</p>
              <h1 className="mt-5 text-[2.5rem] leading-[1.06] text-white sm:text-5xl lg:text-[3.6rem]">
                Your library card unlocks{' '}
                <span className="relative inline-block text-gold-300">
                  more than books
                  <span className="absolute inset-x-0 -bottom-1.5 h-[3px] rounded-full bg-gold-500/50" />
                </span>
                .
              </h1>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-navy-200 sm:text-lg">
                From 3D printers and tool lending to free streaming and genealogy archives — discover the
                programs hiding in plain sight at libraries across the DMV.
              </p>

              <form
                action="/search"
                method="get"
                className="mt-8 flex w-full max-w-xl flex-col gap-2 rounded-2xl border border-white/15 bg-white/[0.06] p-2 backdrop-blur sm:flex-row sm:items-center"
              >
                <label htmlFor="hero-q" className="sr-only">
                  Search offerings
                </label>
                <div className="flex flex-1 items-center gap-2 px-3">
                  <SearchIcon className="h-4 w-4 shrink-0 text-navy-200" />
                  <input
                    id="hero-q"
                    name="q"
                    type="search"
                    placeholder="Try “3D printer”, “telescope”, “Kanopy”…"
                    className="w-full bg-transparent py-3 text-sm text-white placeholder:text-navy-300 focus:outline-none"
                  />
                </div>
                <button type="submit" className="btn btn-gold w-full sm:w-auto">
                  Search
                </button>
              </form>

              <div className="mt-6">
                <a
                  href="/libraries"
                  className="inline-flex items-center gap-2 text-sm font-medium text-gold-200 transition-colors hover:text-gold-300"
                >
                  Or browse every library system
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>

              <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
                {[
                  { value: '15', label: 'library systems' },
                  { value: '9', label: 'categories' },
                  { value: '3', label: 'states & DC' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="sr-only">{stat.label}</dt>
                    <dd>
                      <span className="font-display text-2xl text-white sm:text-3xl">{stat.value}</span>
                      <span className="mt-1 block text-xs leading-snug text-navy-300">{stat.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Catalogue preview */}
            <div className="relative animate-rise animate-delay-2">
              <div className="absolute inset-x-6 -bottom-3 top-6 rotate-2 rounded-2xl border border-white/10 bg-white/[0.04]" />
              <div className="relative rounded-2xl border border-white/15 bg-linear-to-b from-white/[0.11] to-white/[0.03] p-5 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.8)] backdrop-blur">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300">
                    <SparkleIcon className="h-3.5 w-3.5" />
                    What you can get
                  </span>
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-400/80" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  </span>
                </div>

                <ul className="mt-5 space-y-2.5">
                  {[
                    { category: 'maker-tech-spaces', title: '3D printing & laser cutting', meta: 'Maker labs' },
                    { category: 'library-of-things', title: 'Telescopes, tools, hotspots', meta: 'Library of Things' },
                    { category: 'digital-streaming', title: 'Kanopy, Hoopla & Libby', meta: 'Free with a card' },
                  ].map((item) => (
                    <li
                      key={item.title}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-3"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold-500/15 text-gold-300">
                        <CategoryIcon category={item.category} className="h-[18px] w-[18px]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-white">{item.title}</span>
                        <span className="block text-[11px] text-navy-300">{item.meta}</span>
                      </span>
                    </li>
                  ))}
                </ul>

                <a
                  href="/libraries"
                  className="mt-4 flex items-center justify-between rounded-xl px-1 py-1 text-xs font-medium text-gold-200 transition-colors hover:text-gold-300"
                >
                  Browse all 9 categories
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Explore by category</p>
                <h2 className="mt-3 max-w-xl text-3xl sm:text-4xl">What your library actually offers</h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-ink-soft/75">
                Six of the nine categories we track. Every entry links straight to the library systems that
                provide it.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map((cat) => (
                <a
                  key={cat.value}
                  href={`/libraries?category=${cat.value}`}
                  className="card card-hover group flex flex-col p-6"
                >
                  <span className="icon-tile">
                    <CategoryIcon category={cat.value} />
                  </span>
                  <h3 className="mt-5 text-lg text-ink">{cat.label}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-soft/75">{cat.desc}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-700">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Regions */}
        <section className="border-y border-ink/10 bg-paper-2/70 py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="eyebrow">Coverage</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">Three jurisdictions. One catalogue.</h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft/80 sm:text-base">
                Library cards are local, but the good stuff is everywhere. Start with the region you live in,
                or wander across the river.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {REGIONS.map((region) => (
                <a
                  key={region.code}
                  href={region.href}
                  className="card card-hover group flex items-start gap-4 p-5"
                >
                  <span
                    className={`grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-linear-to-br font-display text-lg font-semibold ${region.tile}`}
                  >
                    {region.code}
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5">
                      <span className="font-display text-base font-semibold text-ink">{region.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold-600 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-ink-soft/70">{region.desc}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-14 text-center text-paper sm:px-12">
              <div className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
              <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold-500/20 blur-[100px]" />
              <div className="relative">
                <p className="eyebrow text-gold-300">Start exploring</p>
                <h2 className="mx-auto mt-3 max-w-xl text-3xl text-white sm:text-4xl">
                  Find your next favourite library.
                </h2>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-navy-200 sm:text-base">
                  Fifteen library systems, nine categories of offering, and a card that costs nothing.
                </p>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <a href="/libraries" className="btn btn-gold">
                    Browse libraries
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a href="/search" className="btn btn-outline-light">
                    Search offerings
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
