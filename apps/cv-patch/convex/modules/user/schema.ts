import { defineTable } from 'convex/server'
import { v } from 'convex/values'

// Convex Auth keeps the email and the password, so a user row has no fields.
// The optional fields only exist for the one user from before Convex Auth:
// delete them and the `moveOldUserData` mutation once it has been run.
export const userTable = defineTable({
  externalId: v.optional(v.string()),
  email: v.optional(v.string()),
  firstName: v.optional(v.string()),
  lastName: v.optional(v.string()),
  imageUrl: v.optional(v.nullable(v.string())),
  deleted: v.optional(v.boolean()),
  createdAt: v.optional(v.number()),
  updatedAt: v.optional(v.number()),
})
