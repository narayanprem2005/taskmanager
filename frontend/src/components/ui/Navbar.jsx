import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-ink-200/8 bg-ink-950/80 backdrop-blur-md">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-7 h-7 bg-acid-400 rounded-md flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 7L5.5 10.5L12 3.5" stroke="#0d0d09" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="font-bold text-lg tracking-tight text-white group-hover:text-acid-400 transition-colors">
            TaskFlow
          </span>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {user && (
            <>
              {/* User info */}
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ink-200/5 border border-ink-200/8">
                <div className="w-6 h-6 rounded-full bg-acid-400/20 border border-acid-400/30 flex items-center justify-center">
                  <span className="text-xs font-bold text-acid-400">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-sm text-ink-200/70 font-mono">{user.name}</span>
              </div>

              <button
                onClick={handleLogout}
                className="btn-ghost text-sm py-2 px-4"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
