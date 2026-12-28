import { domainOf, fallbackTitle, parseHttpUrl } from '@shared/url'

import type { SharedPayload } from './schema'

// An http(s) URL up to whitespace, angle brackets, double quotes, backticks or
// the CJK punctuation that apps put right after a link. An apostrophe ends the
// host but is part of what follows it ("/Joe's+Pizza").
const HTTP_URL =
  /https?:\/\/[^\s<>"'`/?#，。、「」『』【】]+(?:[/?#][^\s<>"`，。、「」『』【】]*)?/i

// A host with at least one dot and a letters-only TLD, then an optional
// path, query or fragment: "example.com", "www.example.com/page?x=1".
const BARE_DOMAIN =
  /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}(?::\d{1,5})?(?:[/?#]\S*)?$/i

const TRAILING_PUNCTUATION = /[.,;:!?…'"”’»]$/
const CLOSERS: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

// The chat or Markdown emphasis marks `text` opens: those not right after a
// letter or digit, where a mark closes or is part of the word.
const openedIn = (text: string): string =>
  text.match(/(?<![\p{L}\p{N}*_~])[*_~]+/gu)?.join('') ?? ''

const count = (text: string, char: string) => text.split(char).length - 1

// Drops punctuation that ends the sentence around a link rather than the
// link itself: "…/page)." → "…/page", but "…/Foo_(bar)" keeps its bracket.
// `opened`: the emphasis marks opened before the link, whose closing ones
// go too ("*https://…*"). Any other is the link's own ("/some_user_").
const trimTrailing = (raw: string, opened: string): string => {
  let value = raw
  for (;;) {
    const last = value.at(-1)
    if (!last) return value
    const opener = CLOSERS[last]
    if (opener) {
      if (count(value, last) <= count(value, opener)) return value
    } else if (!TRAILING_PUNCTUATION.test(last) && !opened.includes(last)) {
      return value
    }
    value = value.slice(0, -1)
  }
}

// The normalised href for something a person typed or pasted, when the
// whole of it is a link: a full http(s) URL, or a bare domain, which is
// taken as https. Null otherwise.
export const toHttpUrl = (raw: string, opened = ''): string | null => {
  const value = trimTrailing(raw.trim(), opened)
  if (!value) return null

  if (/^https?:\/\//i.test(value)) {
    return parseHttpUrl(value)?.href ?? null
  }
  // Any other scheme (mailto:, javascript:, ftp://) is not a link we save.
  if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(value)) return null

  return BARE_DOMAIN.test(value)
    ? (parseHttpUrl(`https://${value}`)?.href ?? null)
    : null
}

// The first link in a piece of text: an http(s) URL anywhere in it, else
// the whole text when it is a bare domain ("example.com/page") or a lone
// "www." token among other words.
export const findUrl = (text: string | undefined): string | null => {
  if (!text?.trim()) return null

  const match = HTTP_URL.exec(text)
  if (match) {
    const href = toHttpUrl(match[0], openedIn(text.slice(0, match.index)))
    if (href) return href
  }

  const whole = toHttpUrl(text)
  if (whole) return whole

  const www = text.split(/\s+/).find((word) => /^www\./i.test(word))
  return www ? toHttpUrl(www, openedIn(text)) : null
}

// The link a share carried: `url` first, then the first link inside
// `text`, then inside `title`. Android apps often send it only in `text`.
export const findSharedUrl = ({
  url,
  title,
  text,
}: SharedPayload): string | null =>
  findUrl(url) ?? findUrl(text) ?? findUrl(title)

// What a link is saved with when its preview is missing: the fallback
// title (the title its site puts in the URL, e.g. a Maps place name, else
// host and path), the same one the server falls back to.
export const fallbackLink = (href: string) => {
  const parsed = parseHttpUrl(href)
  if (!parsed) return null

  return {
    url: parsed.href,
    title: fallbackTitle(parsed),
    domain: domainOf(parsed),
  }
}
