import { describe, expect, it } from 'vitest'
import { jobSchema } from './job.schema'

describe('jobSchema', () => {
  it('accepts a valid job', () => {
    const result = jobSchema.safeParse({
      id: 'job-1',
      title: 'Junior Data Analyst',
      companyName: 'Initech',
      description: 'Write SQL reports.',
    })

    expect(result.success).toBe(true)
  })

  it('rejects a job missing a required field', () => {
    const { description: _description, ...withoutDescription } = {
      id: 'job-1',
      title: 'Junior Data Analyst',
      companyName: 'Initech',
      description: 'Write SQL reports.',
    }

    expect(jobSchema.safeParse(withoutDescription).success).toBe(false)
  })

  it('rejects a job with a wrong-typed field', () => {
    const result = jobSchema.safeParse({
      id: 'job-1',
      title: 'Junior Data Analyst',
      companyName: 'Initech',
      description: 42,
    })

    expect(result.success).toBe(false)
  })
})
