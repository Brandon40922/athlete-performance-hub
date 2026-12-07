import { useState } from 'react';

import {
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom';

import { Dumbbell, LogIn } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

function Login() {
  const {
    login,
    isAuthenticated,
    loading,
    sessionError,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const requestedPath = location.state?.from;

  const destination =
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/') &&
    !requestedPath.startsWith('//') &&
    !requestedPath.includes('\\')
      ? requestedPath
      : '/';

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value,
    }));

    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSubmitting(true);

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });

      navigate(destination, { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="auth-loading" role="status">
        Verifying your session...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={destination} replace />;
  }

  return (
    <div className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <Dumbbell size={36} />
        </div>

        <p className="eyebrow">ATHLETE PERFORMANCE HUB</p>

        <h1>Welcome Back</h1>

        <p className="auth-description">
          Log in to manage your workouts and track
          your athletic performance.
        </p>

        {(error || sessionError) && (
          <p className="form-error" role="alert">
            {error || sessionError}
          </p>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Email Address

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>

          <label>
            Password

            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </label>

          <button
            type="submit"
            className="btn btn-primary auth-button"
            disabled={submitting}
          >
            <LogIn size={18} />

            {submitting ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{' '}
          <Link to="/register">Create an account</Link>
        </p>
      </section>
    </div>
  );
}

export default Login;