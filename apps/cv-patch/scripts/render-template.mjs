import fs from 'node:fs'
import path from 'node:path'
import { runnerImport } from 'vite'

const templatePath = path.resolve(
  process.cwd(),
  'convex/assets/resume-template.docx',
)
const dataPath = path.resolve(process.cwd(), 'scripts/sample-data.json')
const outputPath = path.resolve(process.cwd(), 'scripts/rendered-sample.docx')

// Loaded through Vite because plain node cannot import the renderer's
// TypeScript.
const { module } = await runnerImport('./convex/modules/patch/docxTemplate.ts')

const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
const docx = module.renderResumeTemplate(fs.readFileSync(templatePath), data)
fs.writeFileSync(outputPath, new Uint8Array(docx))

console.log(`Rendered template -> ${outputPath}`)
