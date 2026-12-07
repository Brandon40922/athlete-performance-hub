import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
  } from 'vitest';
  
  import {
    render,
    screen,
    fireEvent,
    waitFor,
  } from '@testing-library/react';
  
  import {
    AuthProvider,
    useAuth,
  } from '../contexts/AuthContext';
  
  import {
    getCurrentUser,
    loginUser,
    registerUser,
    logoutUser,
  } from '../services/authService';
  
  vi.mock('../services/authService', () => ({
    getCurrentUser: vi.fn(),
    loginUser: vi.fn(),
    registerUser: vi.fn(),
    logoutUser: vi.fn(),
  }));
  
  const testUser = {
    id: 'user-1',
    name: 'Test Athlete',
    email: 'athlete@example.com',
  };
  
  function TestComponent() {
    const {
      user,
      loading,
      sessionError,
      login,
      register,
      logout,
    } = useAuth();
  
    return (
      <div>
        <p>
          {loading
            ? 'Loading session'
            : user
              ? user.name
              : 'Not authenticated'}
        </p>
  
        {sessionError && (
          <p role="alert">{sessionError}</p>
        )}
  
        <button
          onClick={() =>
            login({
              email: testUser.email,
              password: 'TestPassword123!',
            })
          }
        >
          Login
        </button>
  
        <button
          onClick={() =>
            register({
              name: testUser.name,
              email: testUser.email,
              password: 'TestPassword123!',
            })
          }
        >
          Register
        </button>
  
        <button onClick={logout}>
          Logout
        </button>
      </div>
    );
  }
  
  function renderAuth() {
    return render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
  }
  
  describe('AuthContext', () => {
    beforeEach(() => {
      vi.resetAllMocks();
  
      getCurrentUser.mockRejectedValue(
        Object.assign(
          new Error('Authentication required.'),
          { status: 401 }
        )
      );
    });
  
    it('displays a loading state while restoring the session', () => {
      getCurrentUser.mockReturnValue(
        new Promise(() => {})
      );
  
      renderAuth();
  
      expect(
        screen.getByText('Loading session')
      ).toBeInTheDocument();
    });
  
    it('restores an authenticated session', async () => {
      getCurrentUser.mockResolvedValue({
        user: testUser,
      });
  
      renderAuth();
  
      expect(
        await screen.findByText('Test Athlete')
      ).toBeInTheDocument();
    });
  
    it('handles unauthenticated sessions', async () => {
      renderAuth();
  
      expect(
        await screen.findByText('Not authenticated')
      ).toBeInTheDocument();
    });
  
    it('updates authentication state after login', async () => {
      loginUser.mockResolvedValue({
        user: testUser,
      });
  
      renderAuth();
  
      await screen.findByText('Not authenticated');
  
      fireEvent.click(
        screen.getByRole('button', { name: 'Login' })
      );
  
      expect(
        await screen.findByText('Test Athlete')
      ).toBeInTheDocument();
    });
  
    it('updates authentication state after registration', async () => {
      registerUser.mockResolvedValue({
        user: testUser,
      });
  
      renderAuth();
  
      await screen.findByText('Not authenticated');
  
      fireEvent.click(
        screen.getByRole('button', {
          name: 'Register',
        })
      );
  
      expect(
        await screen.findByText('Test Athlete')
      ).toBeInTheDocument();
    });
  
    it('clears authentication state after logout', async () => {
      getCurrentUser.mockResolvedValue({
        user: testUser,
      });
  
      logoutUser.mockResolvedValue({
        message: 'Logout successful.',
      });
  
      renderAuth();
  
      await screen.findByText('Test Athlete');
  
      fireEvent.click(
        screen.getByRole('button', {
          name: 'Logout',
        })
      );
  
      await waitFor(() => {
        expect(
          screen.getByText('Not authenticated')
        ).toBeInTheDocument();
      });
    });
  
    it('displays an error when session verification fails', async () => {
      getCurrentUser.mockRejectedValue(
        new Error('Network error')
      );
  
      renderAuth();
  
      expect(
        await screen.findByRole('alert')
      ).toHaveTextContent(
        'Unable to verify your session.'
      );
    });
  });