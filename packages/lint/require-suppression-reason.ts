import type { Comment, Plugin } from '@oxlint/plugins'

// Trace's version of a T3 Code rule (MIT, © 2026 T3 Tools Inc.):
// https://github.com/pingdotgg/t3code/tree/main/oxlint-plugin-t3code

const DIRECTIVE =
  /^\s*\*?\s*(?:(?:oxlint|eslint)-(?:disable|enable)|@ts-(?:expect-error|ignore|nocheck))/
const TS_DIRECTIVE =
  /^\s*\*?\s*@ts-(?:expect-error|ignore|nocheck)(?![\w-])(.*)$/s

const LINT_MESSAGE =
  'Say why: end the directive with `-- reason`, or put a comment on the line above. If there is no good reason, fix the code instead.'
const TS_MESSAGE =
  'Say why: write the reason after the directive, or in a comment on the line above. If there is no good reason, fix the code instead.'

const plugin: Plugin = {
  meta: { name: 'foundation' },
  rules: {
    'require-suppression-reason': {
      create: (context) => ({
        Program() {
          const { sourceCode } = context
          const comments = sourceCode.getAllComments()
          const ownLineByEnd = new Map<number, Comment>()
          for (const comment of comments) {
            const { line, column } = comment.loc.start
            const before = (sourceCode.lines[line - 1] ?? '').slice(0, column)
            if (before.trim() === '')
              ownLineByEnd.set(comment.loc.end.line, comment)
          }

          // Directives stacked under one comment share its reason.
          const isExplainedAbove = ({ loc }: Pick<Comment, 'loc'>) => {
            let above = ownLineByEnd.get(loc.start.line - 1)
            while (above && DIRECTIVE.test(above.value))
              above = ownLineByEnd.get(above.loc.start.line - 1)
            return above !== undefined && above.value.trim() !== ''
          }

          for (const directive of sourceCode.getDisableDirectives()
            .directives) {
            if (directive.type === 'enable') continue
            if (directive.justification?.trim()) continue
            if (isExplainedAbove(directive.node)) continue
            context.report({ loc: directive.node.loc, message: LINT_MESSAGE })
          }

          for (const comment of comments) {
            const reason = TS_DIRECTIVE.exec(comment.value)?.[1]
            if (reason === undefined) continue
            if (reason.replace(/^[\s:-]+/, '').trim()) continue
            if (isExplainedAbove(comment)) continue
            context.report({ loc: comment.loc, message: TS_MESSAGE })
          }
        },
      }),
    },
  },
}

export default plugin
