import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DownloadButton } from '@/modules/common/components/DownloadButton'
import { OriginalTab } from '@/modules/resume/components/OriginalTab'
import { PatchesTab } from '@/modules/resume/components/PatchesTab'
import { ResumeContentTab } from '@/modules/resume/components/ResumeContentTab'
import { ResumeDetails } from '@/modules/resume/components/ResumeDetails'
import { useResume } from '@/modules/resume/queries'
import type { ResumeId } from '@/modules/resume/schema'
import { DashboardHeader } from '@/screens/dashboard/components/dashboard-header'

export function ResumeDetailScreen({ resumeId }: { resumeId: string }) {
  const resumeResult = useResume(resumeId as ResumeId)

  if (resumeResult === undefined) {
    return (
      <>
        <DashboardHeader>
          <Skeleton className="h-6 w-48" />
        </DashboardHeader>

        <div className="p-6">
          <Skeleton className="h-[calc(100vh-200px)]" />
        </div>
      </>
    )
  }

  if ('error' in resumeResult) {
    return (
      <>
        <DashboardHeader title="Error" />

        <div className="p-6">
          <p className="text-destructive">
            {resumeResult.error === 'RESUME_NOT_FOUND'
              ? 'Resume not found.'
              : 'An error occurred while loading the resume.'}
          </p>
        </div>
      </>
    )
  }

  const { resume, docxUrl, pdfUrl } = resumeResult

  return (
    <>
      <DashboardHeader title={resume.title}>
        <DownloadButton
          variant="default"
          url={resume.status === 'ready' ? docxUrl : null}
        >
          Download
        </DownloadButton>
      </DashboardHeader>

      <div className="p-6">
        <Tabs defaultValue="original">
          <div className="flex items-center justify-between gap-6">
            <TabsList>
              <TabsTrigger value="original">Original</TabsTrigger>
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="patches">Patches</TabsTrigger>
            </TabsList>

            <ResumeDetails resume={resume} />
          </div>

          <TabsContent value="original" className="mt-6">
            <OriginalTab resume={resume} pdfUrl={pdfUrl} />
          </TabsContent>

          <TabsContent value="content" className="mt-6" keepMounted>
            <ResumeContentTab resume={resume} />
          </TabsContent>

          <TabsContent value="patches" className="mt-6">
            <PatchesTab resumeId={resume._id} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
