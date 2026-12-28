import Docxtemplater from 'docxtemplater'
import expressions from 'docxtemplater/expressions.js'
import PizZip from 'pizzip'

import type { ResumeData } from '../../../shared/resumeSchema'
import { locateSkillLinks } from '../../../shared/skillLinks'

// Six spaces between contact items, as in the original resume.
const CONTACT_SEPARATOR = '      '

// Fallback display when a link has no label — compact form of the URL.
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

export type TextSegment = {
  text: string
  href?: string
}

// A real scheme: a known one ("tel:5551234" included) or any other scheme
// not followed by a digit — so a host:port such as "localhost:3000/x" or
// "www.site.com:8080/x" still gets "https://".
const KNOWN_SCHEME_PATTERN = /^(https?|mailto|tel|sms|ftp):/i
const OTHER_SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:(?!\d)/i

export function withScheme(url: string): string {
  return KNOWN_SCHEME_PATTERN.test(url) || OTHER_SCHEME_PATTERN.test(url)
    ? url
    : `https://${url}`
}

// The contact line renders link labels only (like the original resume).
export function buildContactSegments(
  header: ResumeData['header'],
): Array<TextSegment> {
  const segments: Array<TextSegment> = []

  const push = (segment: TextSegment) => {
    if (!segment.text) {
      return
    }
    if (segments.length > 0) {
      segments.push({ text: CONTACT_SEPARATOR })
    }
    segments.push(segment)
  }

  push({ text: header.phone.trim() })

  const email = header.email.trim()
  push({ text: email, href: email ? `mailto:${email}` : undefined })

  for (const link of header.links) {
    const url = link.url.trim()
    const label = link.label.trim() || displayUrl(url)
    push({ text: label, href: url ? withScheme(url) : undefined })
  }

  push({ text: header.location.trim() })

  return segments
}

// A trailing parenthetical in a company name renders italic and not bold,
// e.g. "Morgan Stanley (via Accolite)" -> bold "Morgan Stanley " + italic
// "(via Accolite)". Names without one render whole in companyName.
export function splitCompany(company: string): {
  companyName: string
  companySuffix: string
} {
  const match = company.match(/^(.*\S\s+)(\([^()]*\))\s*$/)
  return match
    ? { companyName: match[1], companySuffix: match[2] }
    : { companyName: company, companySuffix: '' }
}

// Splits a skill line's value into plain and linked segments. Links with no
// url, or whose text is not in the value, stay plain.
function buildSkillSegments(
  line: ResumeData['skills'][number],
): Array<TextSegment> {
  const located = locateSkillLinks(line.value, line.links)
  const ranges = line.links
    .flatMap((link, index) => {
      const range = located[index]
      const url = link.url.trim()
      return range && url ? [{ ...range, href: withScheme(url) }] : []
    })
    .sort((a, b) => a.start - b.start)

  const segments: Array<TextSegment> = []
  let cursor = 0
  for (const { start, end, href } of ranges) {
    segments.push(
      { text: line.value.slice(cursor, start) },
      { text: line.value.slice(start, end), href },
    )
    cursor = end
  }
  segments.push({ text: line.value.slice(cursor) })

  return segments
}

export function renderResumeTemplate(
  templateBuffer: ArrayBuffer | Uint8Array,
  data: ResumeData,
): Uint8Array {
  const buffer =
    templateBuffer instanceof Uint8Array
      ? templateBuffer
      : new Uint8Array(templateBuffer)
  const zip = new PizZip(buffer)

  // oxlint-disable-next-line typescript/no-explicit-any -- accessing docxtemplater's undocumented internal FileTypeConfig static
  const fileTypeConfig = (Docxtemplater as any).FileTypeConfig.docx()
  fileTypeConfig.getTemplatedFiles = () => ['word/document.xml']

  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
    parser: expressions,
    fileTypeConfig,
  })

  const contact = buildContactSegments(data.header)
  const projects = data.projects.map((project) => {
    const url = project.url.trim()
    return {
      ...project,
      href: project.name && url ? withScheme(url) : undefined,
    }
  })
  const skills = data.skills.map((line) => ({
    ...line,
    segments: buildSkillSegments(line),
  }))

  doc.render({
    ...data,
    contact,
    experience: data.experience.map((entry) => ({
      ...entry,
      ...splitCompany(entry.company),
    })),
    projects,
    skills,
  })

  // In the order the template renders them.
  const hrefs = [
    ...contact,
    ...projects,
    ...skills.flatMap((line) => line.segments),
  ].flatMap(({ href }) => href ?? [])

  return addHyperlinkTargets(doc.getZip(), hrefs)
}

const DOCUMENT_PATH = 'word/document.xml'
const RELATIONSHIPS_PATH = 'word/_rels/document.xml.rels'
const HYPERLINK_TYPE =
  'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink'

function escapeXmlAttr(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// Every hyperlink in the template has the placeholder r:id="link", which
// rendered text can never contain (its quotes are escaped). Gives each one
// its own relationship, in document order.
function addHyperlinkTargets(zip: PizZip, hrefs: Array<string>): Uint8Array {
  let count = 0
  const documentXml = zip
    .file(DOCUMENT_PATH)!
    .asText()
    .replace(/r:id="link"/g, () => `r:id="rCvLink${++count}"`)
  if (count !== hrefs.length) {
    throw new Error(
      `Rendered resume has ${count} hyperlinks, expected ${hrefs.length}`,
    )
  }

  const relationships = hrefs.map(
    (href, index) =>
      `<Relationship Id="rCvLink${index + 1}" Type="${HYPERLINK_TYPE}" Target="${escapeXmlAttr(href)}" TargetMode="External"/>`,
  )
  const relsXml = zip
    .file(RELATIONSHIPS_PATH)!
    .asText()
    .replace('</Relationships>', (end) => relationships.join('') + end)

  zip.file(DOCUMENT_PATH, documentXml)
  zip.file(RELATIONSHIPS_PATH, relsXml)

  return zip.generate({ type: 'uint8array' })
}
