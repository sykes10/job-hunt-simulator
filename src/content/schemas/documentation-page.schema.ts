import { z } from 'zod'

export const documentationPageSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
})

export type DocumentationPage = z.infer<typeof documentationPageSchema>
