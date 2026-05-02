import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <nav className="navbar">
        <div className="nav-container">
          <Link to="/dashboard" className="nav-logo">
            ✓ TaskManager
          </Link>

          <div className="nav-menu">
            <Link to="/dashboard" className="nav-item">
              Dashboard
            </Link>
            <Link to="/projects" className="nav-item">
              Projects
            </Link>
          </div>

          <div className="nav-user">
            <span className="user-name">{user?.name}</span>
            <button className="btn btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
