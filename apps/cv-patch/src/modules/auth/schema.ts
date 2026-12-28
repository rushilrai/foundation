import { z } from 'zod'

export const emailSchema = z.email('Enter a valid email')
export const passwordSchema = z.string().min(1, 'Password is required')
