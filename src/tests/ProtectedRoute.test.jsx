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
  } from '@testing-library/react';
  
  import {
    MemoryRouter,
    Routes,
    Route,
  } from 'react-router-dom';
  
  import ProtectedRoute from '../components/ProtectedRoute';
  
  import { useAuth } from '../contexts/AuthContext';
  
  vi.mock('../contexts/AuthContext', () => ({
    useAuth: vi.fn(),
  }));
  
  function renderProtectedRoute() {
    return render(
      <MemoryRouter initialEntries={['/workouts']}>
        <Routes>
          <Route
            path="/login"
            element={<h1>Login Page</h1>}
          />
  
          <Route element={<ProtectedRoute />}>
            <Route
              path="/workouts"
              element={<h1>Protected Workouts</h1>}
            />
          </Route>
        </Routes>
      </MemoryRouter>
    );
  }
  
  describe('ProtectedRoute', () => {
    beforeEach(() => {
      vi.resetAllMocks();
    });
  
    it('displays a loading state during session verification', () => {
      useAuth.mockReturnValue({
        user: null,
        loading: true,
        isAuthenticated: false,
      });
  
      renderProtectedRoute();
  
      expect(
        screen.getByText('Verifying your session...')
      ).toBeInTheDocument();
    });
  
    it('redirects unauthenticated users to login', () => {
      useAuth.mockReturnValue({
        user: null,
        loading: false,
        isAuthenticated: false,
      });
  
      renderProtectedRoute();
  
      expect(
        screen.getByText('Login Page')
      ).toBeInTheDocument();
  
      expect(
        screen.queryByText('Protected Workouts')
      ).not.toBeInTheDocument();
    });
  
    it('allows authenticated users to access protected pages', () => {
      useAuth.mockReturnValue({
        user: {
          id: 'user-1',
          name: 'Test Athlete',
        },
        loading: false,
        isAuthenticated: true,
      });
  
      renderProtectedRoute();
  
      expect(
        screen.getByText('Protected Workouts')
      ).toBeInTheDocument();
    });
  
    it('rejects authenticated state without a valid user ID', () => {
      useAuth.mockReturnValue({
        user: {},
        loading: false,
        isAuthenticated: true,
      });
  
      renderProtectedRoute();
  
      expect(
        screen.getByText('Login Page')
      ).toBeInTheDocument();
    });
  });