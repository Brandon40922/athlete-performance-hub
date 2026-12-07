import {
    createContext,
    useContext,
    useEffect,
    useState,
  } from 'react';
  
  import {
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser,
  } from '../services/authService';
  
  const AuthContext = createContext(null);
  
  export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionError, setSessionError] = useState('');
  
    useEffect(() => {
      let active = true;
  
      async function restoreSession() {
        try {
          const data = await getCurrentUser();
  
          if (active) {
            setUser(data.user);
          }
        } catch (error) {
          if (active) {
            setUser(null);
  
            if (error.status !== 401) {
              setSessionError(
                'Unable to verify your session. Please try again.'
              );
            }
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }
  
      restoreSession();
  
      return () => {
        active = false;
      };
    }, []);
  
    async function register(userData) {
      const data = await registerUser(userData);
  
      setUser(data.user);
      setSessionError('');
  
      return data.user;
    }
  
    async function login(credentials) {
      const data = await loginUser(credentials);
  
      setUser(data.user);
      setSessionError('');
  
      return data.user;
    }
  
    async function logout() {
      await logoutUser();
  
      setUser(null);
      setSessionError('');
    }
  
    return (
      <AuthContext.Provider
        value={{
          user,
          loading,
          sessionError,
          isAuthenticated: Boolean(user),
          register,
          login,
          logout,
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }
  
  export function useAuth() {
    const context = useContext(AuthContext);
  
    if (!context) {
      throw new Error(
        'useAuth must be used within an AuthProvider.'
      );
    }
  
    return context;
  }