import {
    Navigate,
    Outlet,
    useLocation,
  } from 'react-router-dom';
  
  import { useAuth } from '../contexts/AuthContext';
  import { WorkoutProvider } from '../contexts/WorkoutContext';
  
  function ProtectedRoute() {
    const {
      user,
      isAuthenticated,
      loading,
    } = useAuth();
  
    const location = useLocation();
  
    if (loading) {
      return (
        <div className="auth-loading" role="status">
          <div className="loading-spinner" />
          <p>Verifying your session...</p>
        </div>
      );
    }
  
    if (!isAuthenticated || !user?.id) {
      return (
        <Navigate
          to="/login"
          replace
          state={{ from: location.pathname }}
        />
      );
    }
  
    return (
      <WorkoutProvider userId={user.id}>
        <Outlet />
      </WorkoutProvider>
    );
  }
  
  export default ProtectedRoute;