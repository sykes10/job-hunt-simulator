import { describe, expect, it } from 'vitest'
import { documentationPageSchema } from './documentation-page.schema'

describe('documentationPageSchema', () => {
  it('accepts a valid page', () => {
    const result = documentationPageSchema.safeParse({
      id: 'doc-1',
      title: 'SELECT basics',
      body: 'SELECT column FROM table;',
    })

    expect(result.success).toBe(true)
  })

  it('rejects a page missing a required field', () => {
    const { body: _body, ...withoutBody } = {
      id: 'doc-1',
      title: 'SELECT basics',
      body: 'SELECT column FROM table;',
    }

    expect(documentationPageSchema.safeParse(withoutBody).success).toBe(false)
  })

  it('rejects a page with a wrong-typed field', () => {
    const result = documentationPageSchema.safeParse({
      id: 'doc-1',
      title: 'SELECT basics',
      body: 123,
    })

    expect(result.success).toBe(false)
  })
})
