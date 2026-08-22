import { describe, it, expect } from 'vitest'
import { articleSchema } from './article'

describe('Article Validations', () => {
  it('should pass with valid published article data', () => {
    const result = articleSchema.safeParse({
      title: 'My First Article',
      excerpt: 'This is an excerpt.',
      content: '<p>HTML content</p>',
      status: 'PUBLISHED',
      seoTitle: 'SEO Title',
      seoDescription: 'SEO Description',
      canonicalUrl: 'https://example.com'
    })
    expect(result.success).toBe(true)
  })

  it('should fail if title is missing', () => {
    const result = articleSchema.safeParse({
      status: 'DRAFT'
    })
    expect(result.success).toBe(false)
  })

  it('should fail with invalid canonical URL', () => {
    const result = articleSchema.safeParse({
      title: 'Test',
      status: 'DRAFT',
      canonicalUrl: 'not-a-url'
    })
    expect(result.success).toBe(false)
  })

  it('should pass with empty canonical URL if allowed', () => {
    const result = articleSchema.safeParse({
      title: 'Test',
      status: 'DRAFT',
      canonicalUrl: ''
    })
    expect(result.success).toBe(true)
  })
})
