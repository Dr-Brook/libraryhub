import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { ArrowRight, CategoryIcon, PinIcon, SearchIcon, SparkleIcon } from '../../components/icons'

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

const EXAMPLES = ['3D printer', 'telescope', 'Kanopy', 'laser cutter', 'genealogy', 'hotspot']

async function searchOfferings(query: string, category: string) {
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3003'
  let url = `${baseUrl}/api/offerings?limit=50&depth=1`
  if (query) url += `&where[title][contains]=${encodeURIComponent(query)}`
  if (category) url += `&where[category][equals]=${category}`

  try {
    const res = await fetch(url, { next: { revalidate: 60 } })
    if (!res.ok) return []
    const data = await res.json()
    return data.docs || []
  } catch {
    return []
  }
}

async function searchLibraries(query: string) {
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3003'
  let url = `${baseUrl}/api/libraries?limit=50&depth=1`
  if (query) url += `&where[name][contains]=${encodeURIComponent(query)}`

  try {
    const res = await fetch(url, { next: { revalidate: 60 } })
    if (!res.ok) return []
    const data = await res.json()
    return data.docs || []
  } catch {
    return []
  }
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const query = typeof params.q === 'string' ? params.q : ''
  const category = typeof params.category === 'string' ? params.category : ''

  const [offerings, libraries] = await Promise.all([
    searchOfferings(query, category),
    searchLibraries(query),
  ])

  const total = offerings.length + libraries.length
  const categoryLabel = CATEGORIES.find((c) => c.value === category)?.label

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero with search panel */}
        <section className="relative overflow-hidden bg-ink pb-24 pt-14 text-paper sm:pt-16">
          <div className="hero-grid pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-gold-500/15 blur-[100px]" />
          <div className="relative mx-auto max-w-3xl px-5 text-center sm:px-8">
            <p className="eyebrow text-gold-300">Find a program</p>
            <h1 className="mt-4 text-4xl leading-tight text-white sm:text-5xl">Search offerings</h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-navy-200 sm:text-base">
              Programs, services and resources across every library system in the DMV. Search by keyword or
              browse a category.
            </p>
          </div>
        </section>

        {/* Search panel */}
        <section className="relative z-10 mx-auto -mt-16 max-w-4xl px-5 sm:px-8">
          <div className="card p-4 shadow-panel sm:p-5">
            <form method="get" className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/50" />
                <label htmlFor="q" className="sr-only">
                  Search offerings
                </label>
                <input
                  id="q"
                  type="text"
                  name="q"
                  placeholder="Search for maker spaces, streaming, tools…"
                  defaultValue={query}
                  className="field py-3.5 pl-11"
                />
              </div>
              {category && <input type="hidden" name="category" value={category} />}
              <button type="submit" className="btn btn-gold px-7 py-3.5">
                Search
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-ink/5 pt-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-ink-soft/50">
                Try
              </span>
              {EXAMPLES.map((example) => (
                <a key={example} href={`/search?q=${encodeURIComponent(example)}`} className="chip py-1 text-[11px]">
                  {example}
                </a>
              ))}
            </div>

            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
              <a href="/search" className={`chip ${!category ? 'chip-active' : ''}`}>
                All categories
              </a>
              {CATEGORIES.map((cat) => (
                <a
                  key={cat.value}
                  href={`/search?category=${cat.value}${query ? `&q=${encodeURIComponent(query)}` : ''}`}
                  className={`chip ${category === cat.value ? 'chip-active' : ''}`}
                >
                  <CategoryIcon category={cat.value} className="h-3.5 w-3.5" />
                  {cat.label}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            {!query && !category ? (
              <div className="mx-auto max-w-md rounded-2xl border border-dashed border-ink/20 bg-white/60 px-6 py-14 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gold-50 text-gold-700">
                  <SparkleIcon />
                </span>
                <p className="mt-5 font-display text-xl text-ink">What are you looking for?</p>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-soft/70">
                  Start with a keyword above, or pick a category to see everything on offer.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/10 pb-4">
                  <h2 className="text-xl text-ink">
                    {query ? (
                      <>
                        Results for <span className="text-gold-700">“{query}”</span>
                      </>
                    ) : (
                      <>Browsing {categoryLabel}</>
                    )}
                  </h2>
                  <p className="text-sm text-ink-soft/70">
                    {total} {total === 1 ? 'match' : 'matches'}
                  </p>
                </div>

                {offerings.length > 0 && (
                  <div className="mt-8">
                    <p className="eyebrow">Programs &amp; services</p>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {offerings.map((offering: any) => (
                        <a
                          key={offering.id}
                          href={offering.url || `/libraries/${offering.library?.slug || ''}`}
                          className="card card-hover group flex flex-col p-5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="icon-tile h-10 w-10 rounded-lg">
                              <CategoryIcon category={offering.category} className="h-[18px] w-[18px]" />
                            </span>
                            <span className="tag">
                              {CATEGORIES.find((c) => c.value === offering.category)?.label ||
                                offering.category}
                            </span>
                          </div>
                          <h3 className="mt-4 text-base leading-snug text-ink transition-colors group-hover:text-navy-600">
                            {offering.title}
                          </h3>
                          {offering.library && (
                            <p className="mt-1.5 flex items-center gap-1 text-xs text-ink-soft/70">
                              <PinIcon className="h-3.5 w-3.5 shrink-0" />
                              {typeof offering.library === 'object' ? offering.library.name : 'Library'}
                            </p>
                          )}
                          <span className="mt-auto flex items-center gap-1.5 border-t border-ink/5 pt-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-700">
                            Open
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {libraries.length > 0 && (
                  <div className={offerings.length > 0 ? 'mt-12' : 'mt-8'}>
                    <p className="eyebrow">Library systems</p>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {libraries.map((lib: any) => (
                        <a
                          key={lib.id}
                          href={`/libraries/${lib.slug}`}
                          className="card card-hover group flex items-center justify-between gap-3 p-5"
                        >
                          <div className="min-w-0">
                            <h3 className="text-base leading-snug text-ink transition-colors group-hover:text-navy-600">
                              {lib.name}
                            </h3>
                            <p className="mt-1 flex items-center gap-1 text-xs text-ink-soft/70">
                              <PinIcon className="h-3.5 w-3.5 shrink-0" />
                              {lib.city ? `${lib.city}, ` : ''}
                              {lib.state}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-gold-600 transition-transform duration-200 group-hover:translate-x-1" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {total === 0 && (
                  <div className="mx-auto mt-10 max-w-md rounded-2xl border border-dashed border-ink/20 bg-white/60 px-6 py-14 text-center">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gold-50 text-gold-700">
                      <SearchIcon />
                    </span>
                    <p className="mt-5 font-display text-xl text-ink">No results found</p>
                    <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-soft/70">
                      Try a broader keyword — or browse a category to see what&apos;s on offer.
                    </p>
                    <a href="/search" className="btn btn-outline-ink mt-6">
                      Start over
                    </a>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
