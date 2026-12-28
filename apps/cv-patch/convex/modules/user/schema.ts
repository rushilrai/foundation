import { defineTable } from 'convex/server'

// Convex Auth keeps the email and the password, so a user row has no fields.
export const userTable = defineTable({})
