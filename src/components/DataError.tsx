import type { ReactNode } from 'react'

type DataErrorProps = {
  title?: string
  message?: ReactNode
  className?: string
}

export function DataError({
  title = "Couldn't load the catalogue",
  message,
  className,
}: DataErrorProps) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-clay-500/50 bg-clay-100/50 px-6 py-14 text-center ${
        className ?? ''
      }`}
    >
      <p className="font-display text-xl text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft/75">
        {message ?? (
          <>
            The database didn&apos;t respond. On a new deployment, run{' '}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">npm run db:migrate</code> and check
            the server logs.
          </>
        )}
      </p>
    </div>
  )
}
