
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { registerUser } from '../../api/auth';

function Register() {
  const { state } = useLocation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await registerUser(formData);

      setSuccess('Account created successfully! You can now sign in.');

      setFormData({
        name: '',
        email: '',
        password: '',
      });
    } catch (error) {
      setError(
        error.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="page-title">
          Create account
        </h1>

        <p className="account-intro">
          Join us and discover exciting events.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="field">
              Full name

            <input
              type="text"
              name="name"
              autoComplete="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your name"
              required
            />
          </label>

          <label className="field">
              Email address

            <input
              type="email"
              name="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="field">
              Password

            <input
              type="password"
              name="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              required
            />
          </label>

          {error && (
            <p className="notice error" role="alert">{error}</p>
          )}

          {success && (
            <p className="notice success" role="status">{success}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="button primary w-full"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm">
          Already have an account?{' '}
          <Link
            to="/login" state={state}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
