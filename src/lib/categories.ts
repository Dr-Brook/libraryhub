export type Category = {
  value: string
  label: string
}

export const CATEGORIES: Category[] = [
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

export function categoryLabel(value: string) {
  return CATEGORIES.find((category) => category.value === value)?.label || value
}
