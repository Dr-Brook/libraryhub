import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { ArrowRight, CategoryIcon, PinIcon, SearchIcon } from '../../components/icons'

const CATEGORIES = [
  { value: 'maker-tech-spaces', label: 'Maker & Tech Spaces' },
  { value: 'library-of-things', label: 'Library of Things' },
  { value: 'digital-streaming', label: 'Digital Streaming' },
  { value: 'career-business', label: 'Career & Business' },
  { value: 'government-services', label: 'Government Services' },
  { value: 'creative-maker', label: 'Creative Maker' },
  { value: 'historical-research', label: 'Historical Research' },
  { value: 'mobile-outreach', label: 'Mobile Outreach' },
  { value: 'education-steam', label: 'Education & STEAM' },
]

const STATES = ['DC', 'MD', 'VA']

const STATE_TILE: Record<string, string> = {
  DC: 'from-gold-100 to-gold-300 text-gold-900',
  MD: 'from-sage-100 to-sage-500/70 text-sage-700',
  VA: 'from-clay-100 to-clay-500/70 text-clay-700',
}

function monogram(name: string) {
  const words = String(name)
    .split(/\s+/)
    .filter((word) => word.length > 2 && !['the', 'of', 'and'].includes(word.toLowerCase()))

  return (words[0]?.[0] ?? '') + (words[1]?.[0] ?? '')
}

async function getLibraries(searchParams: { [key: string]: string | string[] | undefined }) {
  const category = typeof searchParams.category === 'string' ? searchParams.category : ''
  const state = typeof searchParams.state === 'string' ? searchParams.state : ''
  const search = typeof searchParams.search === 'string' ? searchParams.search : ''

  let url = `${process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3003'}/api/libraries?limit=100`
  if (category) url += `&where[categories][equals]=${category}`
  if (state) url += `&where[state][equals]=${state}`
  if (search) url += `&where[name][contains]=${encodeURIComponent(search)}`

  try {
    const res = await fetch(url, { next: { revalidate: 60 } })
    if (!res.ok) return []
    const data = await res.json()
    return data.docs || []
  } catch {
    return []
  }
}

export default async function LibrariesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const libraries = await getLibraries(params)
  const activeCategory = typeof params.category === 'string' ? params.category : ''
  const activeState = typeof params.state === 'string' ? params.state : ''
  const activeSearch = typeof params.search === 'string' ? params.search : ''
  const hasFilters = Boolean(activeCategory || activeState || activeSearch)

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-ink/10 bg-paper-2/60">
          <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-gold-300/30 blur-[100px]" />
          <div className="relative mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
            <p className="eyebrow">The catalogue</p>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-4xl leading-tight sm:text-5xl">Browse libraries</h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft/80 sm:text-base">
                  Every public library system we track across DC, Maryland and Virginia — filter by what
                  they offer, not just where they are.
                </p>
              </div>
              <p className="shrink-0 text-sm text-ink-soft/70">
                <span className="font-display text-2xl font-semibold text-ink">{libraries.length}</span>{' '}
                {libraries.length === 1 ? 'library' : 'libraries'}
                {hasFilters ? ' matched' : ' listed'}
              </p>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="sticky top-[61px] z-30 border-b border-ink/10 bg-paper/90 backdrop-blur-md sm:top-[73px]">
          <div className="mx-auto max-w-6xl px-5 py-4 sm:px-8">
            <form method="get" className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/50" />
                <label htmlFor="library-search" className="sr-only">
                  Search libraries
                </label>
                <input
                  id="library-search"
                  type="text"
                  name="search"
                  placeholder="Search by library name…"
                  defaultValue={activeSearch}
                  className="field pl-10"
                />
              </div>

              <div className="flex gap-3">
                <label htmlFor="state" className="sr-only">
                  Filter by state
                </label>
                <select id="state" name="state" defaultValue={activeState} className="field sm:w-40">
                  <option value="">All states</option>
                  {STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>

                {activeCategory && <input type="hidden" name="category" value={activeCategory} />}

                <button type="submit" className="btn btn-ink shrink-0">
                  Filter
                </button>
              </div>

              {hasFilters && (
                <a href="/libraries" className="link-quiet shrink-0 text-sm font-medium underline underline-offset-4">
                  Clear
                </a>
              )}
            </form>
          </div>
        </section>

        {/* Category pills */}
        <section className="border-b border-ink/10 bg-white">
          <div className="mx-auto max-w-6xl px-5 py-3 sm:px-8">
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
              <a href="/libraries" className={`chip ${!activeCategory ? 'chip-active' : ''}`}>
                All categories
              </a>
              {CATEGORIES.map((cat) => (
                <a
                  key={cat.value}
                  href={`/libraries?category=${cat.value}${activeState ? `&state=${activeState}` : ''}`}
                  className={`chip ${activeCategory === cat.value ? 'chip-active' : ''}`}
                >
                  <CategoryIcon category={cat.value} className="h-3.5 w-3.5" />
                  {cat.label}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="py-12 sm:py-14">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            {libraries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-ink/20 bg-white/60 px-6 py-16 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gold-50 text-gold-700">
                  <SearchIcon />
                </span>
                <p className="mt-5 font-display text-xl text-ink">No libraries found</p>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft/70">
                  Try a different filter or check back soon — we&apos;re adding more library systems
                  regularly.
                </p>
                <a href="/libraries" className="btn btn-outline-ink mt-6">
                  Clear filters
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {libraries.map((lib: any) => (
                  <a
                    key={lib.id}
                    href={`/libraries/${lib.slug}`}
                    className="card card-hover group flex flex-col p-5"
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-linear-to-br font-display text-base font-semibold ${
                          STATE_TILE[lib.state] ?? 'from-navy-50 to-navy-100 text-navy-600'
                        }`}
                      >
                        {monogram(lib.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base leading-snug text-ink transition-colors group-hover:text-navy-600">
                          {lib.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-ink-soft/70">
                          <PinIcon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            {lib.city ? `${lib.city}, ` : ''}
                            {lib.state}
                          </span>
                        </p>
                      </div>
                      {lib.featured && <span className="badge-gold shrink-0">Featured</span>}
                    </div>

                    {lib.categories && lib.categories.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {lib.categories.slice(0, 3).map((cat: string) => (
                          <span key={cat} className="tag">
                            {CATEGORIES.find((c) => c.value === cat)?.label || cat}
                          </span>
                        ))}
                        {lib.categories.length > 3 && (
                          <span className="tag">+{lib.categories.length - 3}</span>
                        )}
                      </div>
                    )}

                    <span className="mt-5 flex items-center gap-1.5 border-t border-ink/5 pt-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-700">
                      View library
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
