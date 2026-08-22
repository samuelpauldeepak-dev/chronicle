import { describe, it, expect } from 'vitest'
import { loginSchema, registerSchema } from './auth'

describe('Auth Validations', () => {
  describe('loginSchema', () => {
    it('should pass with valid email and password', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: 'password123'
      })
      expect(result.success).toBe(true)
    })

    it('should fail with invalid email', () => {
      const result = loginSchema.safeParse({
        email: 'invalid-email',
        password: 'password123'
      })
      expect(result.success).toBe(false)
    })
  })

  describe('registerSchema', () => {
    it('should pass with valid data', () => {
      const result = registerSchema.safeParse({
        name: 'John Doe',
        email: 'test@example.com',
        password: 'password123'
      })
      expect(result.success).toBe(true)
    })
  })
})
