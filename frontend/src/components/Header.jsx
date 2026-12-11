import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Header() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  let role;

  try {
    role = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role;
  } catch {
    role = null;
  }

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link to="/dashboard" className="brand">
          <span className="brand-mark" aria-hidden="true">✦</span> EventHub
        </Link>
        <nav aria-label="Main navigation">
          <NavLink to="/dashboard">Explore</NavLink>
          {token && <NavLink to="/bookings">My bookings</NavLink>}
          {role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        {token ? (
          <button className="button secondary" onClick={() => {
            localStorage.removeItem('token');
            navigate('/login');
          }}>Sign out</button>
        ) : <Link className="button primary" to="/login">Sign in</Link>}
      </div>
    </header>
  );
}
