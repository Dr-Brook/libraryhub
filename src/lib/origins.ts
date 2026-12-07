/**
 * Reduce a configured URL to its origin. Payload compares the browser's Origin
 * header (never trailing-slashed) against these strings exactly, so a value
 * like `https://example.com/` would reject authenticated admin requests.
 */
export function normalizeOrigin(value: string): string {
  const trimmed = value.trim()

  try {
    return new URL(trimmed).origin
  } catch {
    return trimmed.replace(/\/+$/, '')
  }
}

/**
 * Sites are commonly reachable at both the apex and www hostnames, so allow
 * both as Payload CORS/CSRF origins.
 */
export function withWwwSibling(origin: string): string[] {
  try {
    const url = new URL(origin)
    const { hostname } = url
    if (!hostname.includes('.') || /^\d+(\.\d+){3}$/.test(hostname)) return [origin]

    const sibling = new URL(url.toString())
    sibling.hostname = hostname.startsWith('www.') ? hostname.slice(4) : `www.${hostname}`
    return [origin, sibling.origin]
  } catch {
    return [origin]
  }
}
