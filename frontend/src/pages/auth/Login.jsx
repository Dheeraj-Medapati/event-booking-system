
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '../../api/auth';

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const navigate = useNavigate();
  const { state } = useLocation();

  const [error, setError] = useState('');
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
    setLoading(true);

    try {
      const response = await loginUser(formData);

      localStorage.setItem('token', response.data.token);

      if (state?.eventId) navigate('/dashboard', { state });
      else navigate('/dashboard');
    } catch (error) {
      setError(
        error.response?.data?.message || 'Login failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="page-title">
          Welcome back
        </h1>

        <p className="account-intro">
          {state?.eventId ? 'Sign in to finish booking your tickets.' : 'Sign in to book tickets and manage your reservations.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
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
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </label>

          {error && (
            <p className="notice error" role="alert">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="button primary w-full"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm">
          Don't have an account?{' '}
          <Link
            to="/register" state={state}
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
