export const STATE_LABEL: Record<string, string> = {
  DC: 'District of Columbia',
  MD: 'Maryland',
  VA: 'Virginia',
}

export const STATE_TILE: Record<string, string> = {
  DC: 'from-gold-100 to-gold-300 text-gold-900',
  MD: 'from-sage-100 to-sage-500/70 text-sage-700',
  VA: 'from-clay-100 to-clay-500/70 text-clay-700',
}

export const DEFAULT_TILE = 'from-navy-50 to-navy-100 text-navy-600'

export function monogram(name: string) {
  const words = String(name)
    .split(/\s+/)
    .filter((word) => word.length > 2 && !['the', 'of', 'and'].includes(word.toLowerCase()))

  return (words[0]?.[0] ?? '') + (words[1]?.[0] ?? '')
}
