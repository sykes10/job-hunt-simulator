import { z } from 'zod'

export const jobSchema = z.object({
  id: z.string(),
  title: z.string(),
  companyName: z.string(),
  description: z.string(),
  assignmentId: z.string().optional(),
})

export type Job = z.infer<typeof jobSchema>
