import { defineSchema } from 'convex/server'

import { linkCountTable, linkTable } from './modules/link/schema'
import { userTable } from './modules/user/schema'

export default defineSchema({
  links: linkTable,
  linkCounts: linkCountTable,
  users: userTable,
})
