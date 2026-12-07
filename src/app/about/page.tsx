import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { ArrowRight, CategoryIcon, SparkleIcon } from '../../components/icons'

const WHAT_YOU_FIND = [
  {
    category: 'maker-tech-spaces',
    title: 'Maker & Tech Spaces',
    desc: '3D printers, laser cutters, CNC machines and recording studios.',
  },
  {
    category: 'library-of-things',
    title: 'Library of Things',
    desc: 'Borrow tools, musical instruments, telescopes and hotspots.',
  },
  {
    category: 'digital-streaming',
    title: 'Digital Streaming',
    desc: 'Free access to films, music, audiobooks and e-books.',
  },
  {
    category: 'career-business',
    title: 'Career & Business',
    desc: 'Resume help, job search workshops and coworking rooms.',
  },
  {
    category: 'education-steam',
    title: 'Education & STEAM',
    desc: 'Coding clubs, tutoring, homework help and language classes.',
  },
  {
    category: 'historical-research',
    title: 'Historical Research',
    desc: 'Archives, genealogy resources and local history collections.',
  },
]

const REGIONS = [
  {
    code: 'DC',
    name: 'District of Columbia',
    desc: 'Eight wards, 26 neighborhood branches and the MLK Jr. Memorial Library.',
    tile: 'from-gold-100 to-gold-300 text-gold-900',
  },
  {
    code: 'MD',
    name: 'Maryland',
    desc: 'Montgomery, Prince George’s, Howard, Anne Arundel, Baltimore and more.',
    tile: 'from-sage-100 to-sage-500/70 text-sage-700',
  },
  {
    code: 'VA',
    name: 'Virginia',
    desc: 'Fairfax, Arlington, Loudoun, Prince William and Richmond.',
    tile: 'from-clay-100 to-clay-500/70 text-clay-700',
  },
]

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-ink/10 bg-paper-2/60">
          <div className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full bg-gold-300/30 blur-[100px]" />
          <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
            <p className="eyebrow">About LibraryHub</p>
            <h1 className="mt-4 max-w-2xl text-4xl leading-[1.08] sm:text-5xl">
              The library is the most underrated{' '}
              <span className="text-gold-700">institution in the DMV</span>.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft/80">
              We catalogue the parts of the library that nobody tells you about — the maker labs, the tool
              lending shelves, the streaming subscriptions and the genealogy desks.
            </p>
          </div>
        </section>

        {/* Mission */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <p className="eyebrow">Our mission</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">A field guide, not a card catalogue.</h2>
            </div>
            <div className="space-y-5 text-sm leading-relaxed text-ink-soft/85 sm:text-base">
              <p className="text-lg leading-relaxed text-ink sm:text-xl">
                Most people think of libraries as just books. But across DC, Maryland and Virginia, they
                offer 3D printers, laser cutters, streaming services, career coaching, tool lending and
                more.
              </p>
              <p>
                LibraryHub makes it easy to discover these offerings in one place, so a card you already
                hold can do more than you expected. We index library systems, tag the programs they run,
                and let you search by what you want to do rather than by which building happens to be
                nearest.
              </p>
              <p>
                Everything here points back to the library system that runs the program. Reservations,
                hours and eligibility always live with them.
              </p>
            </div>
          </div>
        </section>

        {/* What you'll find */}
        <section className="border-y border-ink/10 bg-paper-2/70 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">What you&apos;ll find</p>
                <h2 className="mt-3 text-3xl sm:text-4xl">Six of the things we track</h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-ink-soft/75">
                Nine categories in total, each mapped across every library system in the region.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {WHAT_YOU_FIND.map((item) => (
                <div key={item.title} className="card flex flex-col p-6">
                  <span className="icon-tile">
                    <CategoryIcon category={item.category} />
                  </span>
                  <h3 className="mt-5 text-lg text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft/75">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Coverage */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="eyebrow">Coverage area</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">Built for the whole region</h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft/80 sm:text-base">
                Public library systems across DC, Maryland and Virginia — including Montgomery, Prince
                George&apos;s, Howard, Anne Arundel and Baltimore counties in Maryland, and Fairfax,
                Arlington, Loudoun and Prince William in Virginia.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {REGIONS.map((region) => (
                <div key={region.code} className="card flex items-start gap-4 p-5">
                  <span
                    className={`grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-linear-to-br font-display text-lg font-semibold ${region.tile}`}
                  >
                    {region.code}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-ink">{region.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft/70">{region.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-20 sm:pb-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-gold-500 px-6 py-14 text-center sm:px-12">
              <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/25 blur-[90px]" />
              <div className="relative">
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-ink/10 text-ink">
                  <SparkleIcon />
                </span>
                <h2 className="mt-4 text-3xl text-ink sm:text-4xl">Ready to explore?</h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/75 sm:text-base">
                  Browse library systems by category, or search straight for the program you have in mind.
                </p>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <a href="/libraries" className="btn btn-ink">
                    Browse libraries
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="/search"
                    className="btn border border-ink/25 bg-transparent text-ink hover:bg-ink/10"
                  >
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
