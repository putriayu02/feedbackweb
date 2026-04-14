import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="navbar-logo">🎓</span>
          <span className="navbar-title">Camp Feed</span>
        </Link>

        <nav className="navbar-nav">
          <Link to="/" className="nav-link" id="nav-feed">
            Feed
          </Link>
          <Link to="/profile" className="nav-link" id="nav-profile">
            Profil Saya
          </Link>
          <button
            id="nav-logout"
            className="btn btn-ghost"
            onClick={handleSignOut}
          >
            Keluar
          </button>
        </nav>
      </div>
    </header>
  );
}
