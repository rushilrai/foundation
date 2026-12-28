import { defineTable } from 'convex/server'

// Convex Auth keeps the email and the password; a row here is only the id
// that links belong to.
export const userTable = defineTable({})
