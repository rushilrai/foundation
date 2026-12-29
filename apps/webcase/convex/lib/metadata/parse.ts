// Pure HTML metadata parsing: title, description and image from <title>,
// Open Graph, Twitter and <meta name="description"> tags, plus a short
// plain-text extract of the body for summaries. No I/O here.
//
// Pages are hostile input of up to 512 KB, so everything here is linear:
// readTags goes through the page once, and the rest reads its list of tags.

import { decodeHTML, decodeHTMLAttribute } from 'entities/decode'

import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
} from '../../../shared/limits'
import { capText } from '../text'
import { cleanImageUrl } from './url'

// Body text kept for the summary prompt.
const MAX_TEXT_LENGTH = 2000

export type PageMetadata = {
  title?: string
  description?: string
  image?: string
  // Plain text from the body, for the summary prompt only.
  text?: string
}

// Longest HTML fragment (an oEmbed `html`, an API's text field) turned
// into plain text; anything longer is cut first.
const MAX_FRAGMENT_LENGTH = 20_000

// Plain text of a small HTML fragment from an API: tags dropped (a <br> or
// <p> becomes a space), entities decoded, whitespace collapsed, capped at
// `max`. Undefined when nothing is left. Never returns markup.
export const textOfHtml = (
  fragment: string,
  max: number,
): string | undefined => {
  const text = decodeHTML(
    fragment.slice(0, MAX_FRAGMENT_LENGTH).replace(/<[^<>]*>?/g, ' '),
  )

  // An encoded bracket (&lt;) decodes to a real one: drop those too.
  return capText(text.replace(/[<>]/g, ' '), max)
}

// One piece of markup: html.slice(start, end).
type Tag = {
  // Lowercase. An end tag's starts with "/", a comment's is COMMENT.
  name: string
  attributes: Map<string, string>
  start: number
  end: number
}

const COMMENT = '!--'
// Any other "<" is text.
const TAG_OPEN = /<(!--|\/?[a-z][^\s/>]*|[!?/])/gi
// One attribute, in any quoting. Quotes count only right after "=", as in a
// browser, so a stray one doesn't swallow the page.
const ATTRIBUTE =
  /[\s/]*([^\s/>][^\s/>=]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"'][^\s>]*))?)?/y
// Elements whose content is text up to their end tag, whatever it looks like.
const RAW_TEXT_ELEMENTS = new Set(['script', 'style', 'title'])

const matchFrom = (
  pattern: RegExp,
  html: string,
  from: number,
): RegExpExecArray | null => {
  pattern.lastIndex = from
  return pattern.exec(html)
}

const isSelfClosing = (html: string, tag: Tag): boolean =>
  html[tag.end - 2] === '/'

// Every tag and comment, in order. One that never ends takes the rest of
// the page with it, as in a browser.
const readTags = (html: string): Array<Tag> => {
  const tags: Array<Tag> = []
  let opening = matchFrom(TAG_OPEN, html, 0)

  while (opening) {
    const start = opening.index
    const name = opening[1].toLowerCase()
    const attributes = new Map<string, string>()
    let close: number

    if (name === COMMENT) {
      // From its own dashes: <!--> is a whole comment.
      close = html.indexOf('-->', start + 2)
    } else {
      let cursor = start + opening[0].length
      let attribute = matchFrom(ATTRIBUTE, html, cursor)
      while (attribute) {
        const [text, key, double, single, bare] = attribute
        if (!attributes.has(key.toLowerCase())) {
          attributes.set(key.toLowerCase(), double ?? single ?? bare ?? '')
        }
        cursor += text.length
        attribute = matchFrom(ATTRIBUTE, html, cursor)
      }
      close = html.indexOf('>', cursor)
    }

    const end = close === -1 ? html.length : html.indexOf('>', close) + 1
    const tag = { name, attributes, start, end }
    tags.push(tag)

    const next =
      RAW_TEXT_ELEMENTS.has(name) && !isSelfClosing(html, tag)
        ? matchFrom(new RegExp(`</${name}[\\s/>]`, 'gi'), html, end)?.index
        : end
    opening = matchFrom(TAG_OPEN, html, next ?? html.length)
  }

  return tags
}

// The tags up to </head> or <body>: metadata lives there. A page may omit
// both.
const headOf = (tags: Array<Tag>): Array<Tag> => {
  const end = tags.findIndex(({ name }) => name === '/head' || name === 'body')

  return end === -1 ? tags : tags.slice(0, end)
}

// meta property/name → content, first occurrence wins.
const readMetaTags = (head: Array<Tag>): Map<string, string> => {
  const meta = new Map<string, string>()

  for (const { name, attributes } of head) {
    if (name !== 'meta') {
      continue
    }
    const key = (
      attributes.get('property') ??
      attributes.get('name') ??
      attributes.get('itemprop') ??
      ''
    ).toLowerCase()
    const content = attributes.get('content')
    if (key && content !== undefined && !meta.has(key)) {
      meta.set(key, decodeHTMLAttribute(content))
    }
  }

  return meta
}

const readTitleTag = (html: string, head: Array<Tag>): string | undefined => {
  const index = head.findIndex(({ name }) => name === 'title')
  const open = head[index]
  const close = head[index + 1]

  return open && close?.name === '/title'
    ? decodeHTML(html.slice(open.end, close.start))
    : undefined
}

// Site-wide descriptions that say nothing about the page. Google Maps
// serves this one for places that have no address in og:description.
const BOILERPLATE_DESCRIPTIONS = new Set([
  'find local businesses, view maps and get driving directions in google maps.',
])

const withoutBoilerplate = (
  description: string | undefined,
): string | undefined =>
  description && BOILERPLATE_DESCRIPTIONS.has(description.toLowerCase())
    ? undefined
    : description

const firstOf = (
  meta: Map<string, string>,
  keys: Array<string>,
): string | undefined => {
  for (const key of keys) {
    const value = meta.get(key)?.trim()
    if (value) {
      return value
    }
  }

  return undefined
}

// Elements whose content is not page text; skipped whole.
const SKIPPED_ELEMENTS = new Set([
  'script',
  'style',
  'noscript',
  'svg',
  'template',
  'iframe',
  'nav',
  'footer',
  'header',
  'form',
  'select',
])

// Visible text of the page, roughly: what is between the body's tags,
// without the SKIPPED_ELEMENTS.
const extractText = (html: string, tags: Array<Tag>): string | undefined => {
  const body = tags.findIndex(({ name }) => name === 'body')
  const parts: Array<string> = []
  let cursor = tags[body]?.start ?? 0
  let skippedUntil: string | undefined

  for (const tag of tags.slice(Math.max(body, 0))) {
    if (tag.name === skippedUntil) {
      skippedUntil = undefined
    } else if (skippedUntil) {
      continue
    } else {
      parts.push(html.slice(cursor, tag.start))
      if (SKIPPED_ELEMENTS.has(tag.name) && !isSelfClosing(html, tag)) {
        skippedUntil = `/${tag.name}`
      }
    }
    // A comment doesn't separate words, a tag may.
    if (tag.name !== COMMENT) {
      parts.push(' ')
    }
    cursor = tag.end
  }
  if (!skippedUntil) {
    parts.push(html.slice(cursor))
  }

  return capText(decodeHTML(parts.join('')), MAX_TEXT_LENGTH)
}

export const parseMetadata = (html: string, pageUrl: URL): PageMetadata => {
  const tags = readTags(html)
  const head = headOf(tags)
  const meta = readMetaTags(head)

  return {
    title: capText(
      firstOf(meta, ['og:title', 'twitter:title']) ?? readTitleTag(html, head),
      MAX_TITLE_LENGTH,
    ),
    description: withoutBoilerplate(
      capText(
        firstOf(meta, ['og:description', 'twitter:description', 'description']),
        MAX_DESCRIPTION_LENGTH,
      ),
    ),
    image: cleanImageUrl(
      firstOf(meta, [
        'og:image:secure_url',
        'og:image',
        'og:image:url',
        'twitter:image',
        'twitter:image:src',
      ]),
      pageUrl,
    ),
    text: extractText(html, tags),
  }
}
