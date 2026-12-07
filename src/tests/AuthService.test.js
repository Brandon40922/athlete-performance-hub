import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach,
  } from 'vitest';
  
  import {
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser,
  } from '../services/authService';
  
  const testUser = {
    id: 'user-1',
    name: 'Test Athlete',
    email: 'athlete@example.com',
  };
  
  describe('Authentication Service', () => {
    beforeEach(() => {
      vi.stubGlobal('fetch', vi.fn());
    });
  
    afterEach(() => {
      vi.unstubAllGlobals();
    });
  
    function mockResponse(data, status = 200) {
      fetch.mockResolvedValueOnce({
        ok: status >= 200 && status < 300,
        status,
        json: async () => data,
      });
    }
  
    it('sends registration information to the API', async () => {
      mockResponse({ user: testUser }, 201);
  
      const result = await registerUser({
        name: testUser.name,
        email: testUser.email,
        password: 'TestPassword123!',
      });
  
      expect(result.user).toEqual(testUser);
  
      expect(fetch).toHaveBeenCalledWith(
        '/api/auth/register',
        expect.objectContaining({
          method: 'POST',
          credentials: 'same-origin',
        })
      );
    });
  
    it('sends login credentials to the API', async () => {
      mockResponse({ user: testUser });
  
      const credentials = {
        email: testUser.email,
        password: 'TestPassword123!',
      };
  
      await loginUser(credentials);
  
      expect(fetch).toHaveBeenCalledWith(
        '/api/auth/login',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(credentials),
        })
      );
    });
  
    it('retrieves the current authenticated user', async () => {
      mockResponse({ user: testUser });
  
      const result = await getCurrentUser();
  
      expect(result.user).toEqual(testUser);
  
      expect(fetch).toHaveBeenCalledWith(
        '/api/auth/me',
        expect.objectContaining({
          credentials: 'same-origin',
        })
      );
    });
  
    it('sends a logout request', async () => {
      mockResponse({
        message: 'Logout successful.',
      });
  
      await logoutUser();
  
      expect(fetch).toHaveBeenCalledWith(
        '/api/auth/logout',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  
    it('handles invalid credentials', async () => {
      mockResponse(
        { message: 'Invalid email or password.' },
        401
      );
  
      await expect(
        loginUser({
          email: testUser.email,
          password: 'incorrect',
        })
      ).rejects.toMatchObject({
        message: 'Invalid email or password.',
        status: 401,
      });
    });
  
    it('handles network failures', async () => {
      fetch.mockRejectedValueOnce(
        new Error('Network error')
      );
  
      await expect(getCurrentUser()).rejects.toThrow(
        'Unable to connect to the server.'
      );
    });
  
    it('handles invalid server responses', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 502,
        json: async () => {
          throw new Error('Invalid JSON');
        },
      });
  
      await expect(getCurrentUser()).rejects.toThrow(
        'The server returned an unexpected response.'
      );
    });
  });