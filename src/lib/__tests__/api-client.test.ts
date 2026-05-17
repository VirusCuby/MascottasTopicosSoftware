/**
 * Test file for API Client utility
 * Tests the ApiClient class methods and request handling
 */

import { ApiClient } from '@/lib/api-client'

describe('ApiClient', () => {
  let apiClient: ApiClient
  const mockToken = 'test-token-123'

  beforeEach(() => {
    apiClient = new ApiClient()
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn((key) => (key === 'auth_token' ? mockToken : null)),
        setItem: jest.fn(),
        removeItem: jest.fn(),
        clear: jest.fn(),
      },
      writable: true,
    })
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('setToken', () => {
    it('should store token in localStorage', () => {
      const testToken = 'new-test-token'
      apiClient.setToken(testToken)
      expect(localStorage.setItem).toHaveBeenCalledWith('auth_token', testToken)
    })
  })

  describe('clearToken', () => {
    it('should remove token from localStorage', () => {
      apiClient.clearToken()
      expect(localStorage.removeItem).toHaveBeenCalledWith('auth_token')
    })
  })

  describe('request method', () => {
    it('should include Authorization header when token exists', async () => {
      const mockFetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      })
      global.fetch = mockFetch

      await apiClient.request('/test', 'GET')

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/test'),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: `Bearer ${mockToken}`,
          }),
        })
      )
    })

    it('should handle error responses', async () => {
      const mockFetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => ({ error: 'Not found' }),
      })
      global.fetch = mockFetch

      const result = await apiClient.request('/not-found', 'GET')
      expect(result.error).toBeDefined()
    })
  })

  describe('Authentication methods', () => {
    beforeEach(() => {
      global.fetch = jest.fn()
    })

    it('login should return token and user', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          token: 'jwt-token',
          user: { id: 1, email: 'test@test.com', name: 'Test User' },
        }),
      }
      ;(global.fetch as jest.Mock).mockResolvedValueOnce(mockResponse)

      const result = await apiClient.login('test@test.com', 'password123')
      expect(result.token).toBe('jwt-token')
      expect(result.user.email).toBe('test@test.com')
    })

    it('register should create new user', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          token: 'jwt-token',
          user: { id: 1, email: 'new@test.com', name: 'New User' },
        }),
      }
      ;(global.fetch as jest.Mock).mockResolvedValueOnce(mockResponse)

      const result = await apiClient.register('new@test.com', 'password123', 'New User')
      expect(result.user.email).toBe('new@test.com')
    })
  })

  describe('Pet methods', () => {
    beforeEach(() => {
      global.fetch = jest.fn()
    })

    it('getPets should return array of pets', async () => {
      const mockPets = [
        { id: 1, type: 'dog', status: 'lost' },
        { id: 2, type: 'cat', status: 'adoption' },
      ]
      const mockResponse = {
        ok: true,
        json: async () => mockPets,
      }
      ;(global.fetch as jest.Mock).mockResolvedValueOnce(mockResponse)

      const result = await apiClient.getPets()
      expect(Array.isArray(result)).toBe(true)
      expect(result.length).toBe(2)
    })

    it('getPet should return single pet by id', async () => {
      const mockPet = { id: 1, type: 'dog', status: 'lost' }
      const mockResponse = {
        ok: true,
        json: async () => mockPet,
      }
      ;(global.fetch as jest.Mock).mockResolvedValueOnce(mockResponse)

      const result = await apiClient.getPet(1)
      expect(result.id).toBe(1)
      expect(result.type).toBe('dog')
    })
  })
})
