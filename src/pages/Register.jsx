import { useState } from 'react';

import {
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom';

import { Dumbbell, UserPlus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

function Register() {
  const {
    register,
    isAuthenticated,
    loading,
  } = useAuth();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

    if (!form.name.trim()) {
      setError('Please enter your name.');
      return;
    }

    if (form.password.length < 8) {
      setError(
        'Password must contain at least 8 characters.'
      );
      return;
    }

    if (new TextEncoder().encode(form.password).length > 72) {
      setError('Password cannot exceed 72 UTF-8 bytes.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      navigate('/', { replace: true });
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
    return <Navigate to="/" replace />;
  }

  return (
    <div className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <Dumbbell size={36} />
        </div>

        <p className="eyebrow">ATHLETE PERFORMANCE HUB</p>

        <h1>Create Your Account</h1>

        <p className="auth-description">
          Start managing your training and improving
          your athletic performance.
        </p>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Full Name

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              autoComplete="name"
              maxLength={100}
              required
            />
          </label>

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
              placeholder="At least 8 characters"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>

          <label>
            Confirm Password

            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
            />
          </label>

          <button
            type="submit"
            className="btn btn-primary auth-button"
            disabled={submitting}
          >
            <UserPlus size={18} />

            {submitting
              ? 'Creating account...'
              : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login">Log in</Link>
        </p>
      </section>
    </div>
  );
}

export default Register;