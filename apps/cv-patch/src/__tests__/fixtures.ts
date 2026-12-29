import type { ResumeData } from '@shared/resumeSchema'

export const emptyResume: ResumeData = {
  header: { name: '', phone: '', email: '', location: '', links: [] },
  education: [],
  experience: [],
  projects: [],
  skills: [],
  extras: [],
}
