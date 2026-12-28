import { cutText } from '../../shared/text'

// Collapses whitespace, trims and caps the length with an ellipsis.
// Undefined when nothing is left. The one text cleaner for stored and
// parsed values.
export const capText = (
  value: string | undefined,
  max: number,
): string | undefined => {
  const text = value?.replace(/\s+/g, ' ').trim() ?? ''

  return text.length > max
    ? `${cutText(text, max - 1).trimEnd()}…`
    : cutText(text, max).trim() || undefined
}

// Like capText for a sentence whose whitespace is already collapsed: cuts
// at a word when there is one to cut at.
export const capWords = (text: string, max: number): string => {
  if (text.length <= max) {
    return cutText(text, max)
  }

  const cut = cutText(text, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${lastSpace > 0 ? cut.slice(0, lastSpace) : cut}…`
}
