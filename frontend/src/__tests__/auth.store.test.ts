import { describe, it, expect, vi } from 'vitest'
import { useAuthStore } from '../stores/auth'
import { authApi } from '../api/auth'

// Mock the axios instance
vi.mock('../utils/request', () => {
  const mock = {
    post: vi.fn(),
    get: vi.fn()
  }
  return {
    default: mock,
    ...mock
  }
})

describe('Auth Store', () => {
  it('should initialize correctly', () => {
    const store = useAuthStore()
    expect(store).toBeDefined()
    expect(store.user).toBeNull()
    expect(store.token).toBe('')
    expect(store.isAuthenticated).toBe(false)
  })

  it('should handle login successfully', async () => {
    // Mock successful API response
    const mockResponse = {
      data: {
        user: {
          id: '1',
          username: 'testuser',
          email: 'test@example.com',
          avatarUrl: null,
          createdAt: '2026-02-12T00:00:00Z'
        },
        token: 'mock-jwt-token'
      }
    }
    
    // Mock the API call
    vi.mocked(authApi.login).mockResolvedValueOnce(mockResponse as any)
    
    const store = useAuthStore()
    const result = await store.login({ username: 'testuser', password: 'password123' })
    
    expect(result).toBe(true)
    expect(store.isAuthenticated).toBe(true)
    expect(store.user).toEqual(mockResponse.data.user)
    expect(store.token).toBe('mock-jwt-token')
  })
})