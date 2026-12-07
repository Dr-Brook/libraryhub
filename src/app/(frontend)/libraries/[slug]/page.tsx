import { notFound } from 'next/navigation'
import { Header } from '../../../../components/Header'
import { Footer } from '../../../../components/Footer'
import { RichText, richTextToPlain } from '../../../../components/RichText'
import { ArrowRight, CategoryIcon, PinIcon, SparkleIcon } from '../../../../components/icons'
import { DataError } from '../../../../components/DataError'
import { categoryLabel } from '../../../../lib/categories'
import { DEFAULT_TILE, STATE_LABEL, STATE_TILE, monogram } from '../../../../lib/presentation'
import { findLibraryBySlug, findOfferings } from '../../../../lib/queries'

export default async function LibraryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { library, failed } = await findLibraryBySlug(slug)

  if (failed) {
    throw new Error('Could not load this library: the database is unreachable or has not been migrated.')
  }

  if (!library) notFound()

  const { docs: offerings, failed: offeringsFailed } = await findOfferings(
    { library: { equals: library.id } },
    { limit: 100 },
  )

  const location = [library.city, library.county, STATE_LABEL[library.state] ?? library.state]
    .filter(Boolean)
    .join(', ')

  const hours = typeof library.hours === 'string' ? library.hours.split(/,\s*/).filter(Boolean) : []

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Record header */}
        <section className="relative overflow-hidden border-b border-ink/10 bg-paper-2/60">
          <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-gold-300/30 blur-[100px]" />
          <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
            <a
              href="/libraries"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft/60 transition-colors hover:text-gold-700"
            >
              <ArrowRight className="h-3.5 w-3.5 rotate-180" />
              All libraries
            </a>

            <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <span
                  className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-linear-to-br font-display text-xl font-semibold ${
                    STATE_TILE[library.state] ?? DEFAULT_TILE
                  }`}
                >
                  {monogram(library.name)}
                </span>
                <div className="min-w-0">
                  {library.featured && <span className="badge-gold">Featured</span>}
                  <h1 className="mt-1 text-3xl leading-tight sm:text-4xl">{library.name}</h1>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft/75">
                    <PinIcon className="h-4 w-4 shrink-0" />
                    {location}
                  </p>
                </div>
              </div>

              {library.website && (
                <a
                  href={library.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ink shrink-0"
                >
                  Visit website
                  <ArrowRight className="h-4 w-4 -rotate-45" />
                </a>
              )}
            </div>

            {(library.categories?.length ?? 0) > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {(library.categories ?? []).map((category: string) => (
                  <a
                    key={category}
                    href={`/libraries?category=${category}`}
                    className="chip"
                  >
                    <CategoryIcon category={category} className="h-3.5 w-3.5" />
                    {categoryLabel(category)}
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="py-12 sm:py-14">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1.6fr_0.85fr] lg:gap-14">
            <div>
              <p className="eyebrow">About this library</p>
              {library.description ? (
                <RichText data={library.description} className="mt-4 space-y-4" />
              ) : (
                <p className="mt-4 text-[15px] leading-relaxed text-ink-soft/85">
                  No description has been added for this library yet.
                </p>
              )}

              <div className="mt-12">
                <div className="flex items-baseline justify-between gap-4 border-b border-ink/10 pb-3">
                  <h2 className="text-2xl">Programs &amp; services</h2>
                  <span className="text-sm text-ink-soft/70">
                    {offerings.length} {offerings.length === 1 ? 'offering' : 'offerings'}
                  </span>
                </div>

                {offeringsFailed ? (
                  <DataError
                    title="Couldn't load the programs"
                    message={<>The library record loaded, but its offerings didn&apos;t. Check the server logs.</>}
                    className="mt-6"
                  />
                ) : offerings.length === 0 ? (
                  <div className="mt-6 rounded-2xl border border-dashed border-ink/20 bg-white/60 px-6 py-12 text-center">
                    <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-gold-50 text-gold-700">
                      <SparkleIcon className="h-5 w-5" />
                    </span>
                    <p className="mt-4 font-display text-lg text-ink">No programs listed yet</p>
                    <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-soft/70">
                      We haven&apos;t catalogued this library&apos;s offerings yet — check back soon.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {offerings.map((offering: any) => {
                      const snippet = richTextToPlain(offering.description)

                      return (
                        <div key={offering.id} className="card flex flex-col p-5">
                          <div className="flex items-start justify-between gap-3">
                            <span className="icon-tile h-10 w-10 rounded-lg">
                              <CategoryIcon category={offering.category} className="h-[18px] w-[18px]" />
                            </span>
                            <span className="tag">{categoryLabel(offering.category)}</span>
                          </div>

                          <h3 className="mt-4 text-base leading-snug text-ink">{offering.title}</h3>

                          {snippet && (
                            <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-ink-soft/75">
                              {snippet}
                            </p>
                          )}

                          {offering.url && (
                            <a
                              href={offering.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-auto flex items-center gap-1.5 border-t border-ink/5 pt-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-700 transition-colors hover:text-gold-600"
                            >
                              Visit program
                              <ArrowRight className="h-3.5 w-3.5 -rotate-45" />
                            </a>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Visit panel */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="card p-5">
                <p className="eyebrow">Visit</p>

                <dl className="mt-4 space-y-4 text-sm">
                  {library.address && (
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft/50">
                        Address
                      </dt>
                      <dd className="mt-1 flex items-start gap-1.5 leading-relaxed text-ink-soft/85">
                        <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" />
                        <span>{library.address}</span>
                      </dd>
                    </div>
                  )}

                  {library.phone && (
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft/50">
                        Phone
                      </dt>
                      <dd className="mt-1">
                        <a
                          href={`tel:${String(library.phone).replace(/[^\d+]/g, '')}`}
                          className="font-medium text-ink underline decoration-gold-500/40 underline-offset-4 transition-colors hover:text-gold-700"
                        >
                          {library.phone}
                        </a>
                      </dd>
                    </div>
                  )}

                  {hours.length > 0 && (
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft/50">
                        Hours
                      </dt>
                      <dd className="mt-1">
                        <ul className="space-y-1 leading-relaxed text-ink-soft/85">
                          {hours.map((entry: string) => (
                            <li key={entry}>{entry}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  )}

                  {!library.address && !library.phone && hours.length === 0 && (
                    <p className="leading-relaxed text-ink-soft/70">
                      Contact details for this library haven&apos;t been added yet.
                    </p>
                  )}
                </dl>

                {library.website && (
                  <a
                    href={library.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-ink mt-5 w-full"
                  >
                    Visit website
                    <ArrowRight className="h-4 w-4 -rotate-45" />
                  </a>
                )}
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
