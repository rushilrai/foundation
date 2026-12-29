import { z } from 'zod'

export const MAX_HEADER_LINKS = 5

// Resumes are uploaded as .docx only.
export function isDocxFileName(fileName: string): boolean {
  return /\.docx$/i.test(fileName.trim())
}

const ResumeLinkSchema = z.object({
  label: z.string(),
  url: z.string(),
})

const ResumeHeaderSchema = z.object({
  name: z.string(),
  phone: z.string(),
  email: z.string(),
  location: z.string(),
  links: z.array(ResumeLinkSchema).max(MAX_HEADER_LINKS),
})

const ResumeEducationSchema = z.object({
  school: z.string(),
  location: z.string(),
  dates: z.string(),
  degree: z.string(),
  details: z.string(),
})

const ResumeRoleSchema = z.object({
  title: z.string(),
  meta: z.string(),
  bullets: z.array(z.string()),
})

const ResumeExperienceSchema = z.object({
  company: z.string(),
  companyMeta: z.string(),
  roles: z.array(ResumeRoleSchema),
})

const ResumeProjectSchema = z.object({
  name: z.string(),
  // Hyperlink target on the project title; '' = no link.
  url: z.string(),
  dates: z.string(),
  bullets: z.array(z.string()),
})

// An inline hyperlink inside a skill line's value (e.g. a certification);
// text must appear verbatim in the value.
const ResumeSkillLinkSchema = z.object({
  text: z.string(),
  url: z.string(),
})

// One labelled line of the SKILLS section, rendered as "Label: value".
const ResumeSkillLineSchema = z.object({
  label: z.string(),
  value: z.string(),
  links: z.array(ResumeSkillLinkSchema),
})

export const ResumeDataSchema = z.object({
  header: ResumeHeaderSchema,
  education: z.array(ResumeEducationSchema),
  experience: z.array(ResumeExperienceSchema),
  projects: z.array(ResumeProjectSchema),
  skills: z.array(ResumeSkillLineSchema),
  extras: z.array(z.string()),
})

export type ResumeSkillLine = z.infer<typeof ResumeSkillLineSchema>
export type ResumeData = z.infer<typeof ResumeDataSchema>
