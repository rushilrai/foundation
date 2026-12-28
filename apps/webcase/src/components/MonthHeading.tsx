import { SectionLabel } from '@/components/SectionLabel'

/** A month label over a run of links: tiny, letter-spaced caps. */
export const MonthHeading = ({ children }: { children: React.ReactNode }) => {
  return (
    <SectionLabel as="h2" className="pt-8 pb-1">
      {children}
    </SectionLabel>
  )
}
