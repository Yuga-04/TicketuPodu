import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useState } from 'react';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, role } = useAuthStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');

        .nb-nav {
          background: #1a1a2e;
          font-family: 'Nunito Sans', sans-serif;
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: 0 2px 16px rgba(0,0,0,0.28);
        }

        /* Red shimmer underline */
        .nb-nav::after {
          content: '';
          display: block;
          height: 2.5px;
          background: linear-gradient(90deg, #F84464 0%, #ff8fa3 50%, #F84464 100%);
          background-size: 200% 100%;
          animation: nb-shimmer 2.5s linear infinite;
        }
        @keyframes nb-shimmer { to { background-position: -200% 0; } }

        .nb-inner {
  width: 100%;
  padding: 0 5%;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

        /* ── Logo ── */
        .nb-logo {
          display: flex; align-items: center; gap: 6px;
          cursor: pointer; flex-shrink: 0; text-decoration: none;
        }
        .nb-logo-box {
          background: #F84464;
          border-radius: 5px;
          padding: 4px 10px;
          display: flex; align-items: center; gap: 1px;
          transition: background 0.18s;
        }
        .nb-logo:hover .nb-logo-box { background: #e0334f; }
        .nb-logo-word { font-size: 14px; font-weight: 800; color: #fff; letter-spacing: -0.2px; }
        .nb-logo-word.dim { color: rgba(255,255,255,0.7); }

        /* ── Desktop nav links ── */
        .nb-links {
          display: flex; align-items: center; gap: 4px;
          flex: 1;
        }
        .nb-link {
          background: none; border: none;
          color: rgba(255,255,255,0.6);
          font-size: 13.5px; font-weight: 700;
          font-family: 'Nunito Sans', sans-serif;
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
          transition: color 0.15s, background 0.15s;
          display: flex; align-items: center; gap: 6px;
          white-space: nowrap;
        }
        .nb-link:hover {
          color: #fff;
          background: rgba(255,255,255,0.07);
        }
        .nb-link.active {
          color: #fff;
          background: rgba(248,68,100,0.15);
          position: relative;
        }
        .nb-link.active::after {
          content: '';
          position: absolute;
          bottom: -1px; left: 50%;
          transform: translateX(-50%);
          width: 20px; height: 2px;
          background: #F84464;
          border-radius: 2px;
        }

        /* Admin badge */
        .nb-admin-badge {
          background: rgba(248,68,100,0.18);
          border: 1px solid rgba(248,68,100,0.35);
          color: #F84464;
          font-size: 10px; font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          padding: 3px 9px;
          border-radius: 20px;
          margin-left: 4px;
          flex-shrink: 0;
        }

        /* ── Right section ── */
        .nb-right {
          display: flex; align-items: center; gap: 12px;
          flex-shrink: 0;
        }

        /* User pill */
        .nb-user-pill {
          display: flex; align-items: center; gap: 7px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 20px;
          padding: 5px 12px 5px 8px;
        }
        .nb-avatar {
          width: 24px; height: 24px;
          background: #F84464;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; font-weight: 800; color: #fff;
          flex-shrink: 0;
          text-transform: uppercase;
        }
        .nb-email {
          font-size: 12px; font-weight: 700;
          color: rgba(255,255,255,0.65);
          max-width: 160px;
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }

        /* Logout button */
        .nb-logout {
          background: transparent;
          border: 1.5px solid rgba(248,68,100,0.5);
          color: #F84464;
          border-radius: 6px;
          padding: 6px 14px;
          font-size: 12.5px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          display: flex; align-items: center; gap: 6px;
          transition: background 0.15s, border-color 0.15s, transform 0.12s;
          white-space: nowrap;
        }
        .nb-logout:hover {
          background: rgba(248,68,100,0.1);
          border-color: #F84464;
          transform: translateY(-1px);
        }
        .nb-logout:active { transform: none; }

        /* ── Mobile toggle ── */
        .nb-hamburger {
          display: none;
          background: none; border: none;
          color: rgba(255,255,255,0.7);
          cursor: pointer;
          padding: 6px;
          border-radius: 6px;
          transition: background 0.15s, color 0.15s;
        }
        .nb-hamburger:hover { background: rgba(255,255,255,0.08); color: #fff; }

        /* ── Mobile drawer ── */
        .nb-mobile {
          background: #13132a;
          border-top: 1px solid rgba(255,255,255,0.07);
          padding: 16px 20px 20px;
          display: flex; flex-direction: column; gap: 4px;
        }
        .nb-mobile-link {
          background: none; border: none;
          color: rgba(255,255,255,0.65);
          font-size: 14px; font-weight: 700;
          font-family: 'Nunito Sans', sans-serif;
          text-align: left;
          padding: 10px 12px;
          border-radius: 7px;
          cursor: pointer;
          width: 100%;
          display: flex; align-items: center; gap: 8px;
          transition: color 0.15s, background 0.15s;
        }
        .nb-mobile-link:hover { color: #fff; background: rgba(255,255,255,0.07); }
        .nb-mobile-link.active { color: #fff; background: rgba(248,68,100,0.13); }
        .nb-mobile-divider {
          height: 1px;
          background: rgba(255,255,255,0.07);
          margin: 10px 0;
        }
        .nb-mobile-user {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 12px;
          margin-bottom: 8px;
        }
        .nb-mobile-avatar {
          width: 32px; height: 32px;
          background: #F84464;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 800; color: #fff;
          flex-shrink: 0;
          text-transform: uppercase;
        }
        .nb-mobile-email {
          font-size: 13px; font-weight: 700;
          color: rgba(255,255,255,0.6);
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .nb-mobile-logout {
          width: 100%;
          background: rgba(248,68,100,0.1);
          border: 1.5px solid rgba(248,68,100,0.4);
          color: #F84464;
          border-radius: 7px;
          padding: 11px;
          font-size: 14px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 7px;
          transition: background 0.15s;
        }
        .nb-mobile-logout:hover { background: rgba(248,68,100,0.18); }

        @media (max-width: 768px) {
  .nb-links, .nb-right { display: none; }
  .nb-hamburger { display: flex; }
  .nb-inner { padding: 0 16px; }
}
      `}</style>

      <nav className="nb-nav">
        <div className="nb-inner">

          {/* Logo */}
          <div className="nb-logo" onClick={() => navigate('/')}>
            <div className="nb-logo-box">
              <span className="nb-logo-word">Ticketu</span>
              <span className="nb-logo-word dim">Podu</span>
            </div>
          </div>

          {/* Desktop nav links */}
          <div className="nb-links">
            {role === 'admin' ? (
              <>
                <button
                  className={`nb-link${isActive('/admin/dashboard') ? ' active' : ''}`}
                  onClick={() => navigate('/admin/dashboard')}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <rect x="1" y="1" width="6" height="6" rx="1"/>
                    <rect x="9" y="1" width="6" height="6" rx="1"/>
                    <rect x="1" y="9" width="6" height="6" rx="1"/>
                    <rect x="9" y="9" width="6" height="6" rx="1"/>
                  </svg>
                  Dashboard
                </button>
                <span className="nb-admin-badge">⚙ Admin</span>
              </>
            ) : (
              <>
                <button
                  className={`nb-link${isActive('/') ? ' active' : ''}`}
                  onClick={() => navigate('/')}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <rect x="2" y="3" width="12" height="10" rx="1"/>
                    <path d="M7 7l3 2-3 2V7z"/>
                  </svg>
                  Browse Movies
                </button>
                <button
                  className={`nb-link${isActive('/my-bookings') ? ' active' : ''}`}
                  onClick={() => navigate('/my-bookings')}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M1 5L5 1h10v14H1V5z"/>
                    <path d="M1 5h4V1"/>
                    <line x1="4" y1="8" x2="12" y2="8"/>
                    <line x1="4" y1="11" x2="9" y2="11"/>
                  </svg>
                  My Bookings
                </button>
              </>
            )}
          </div>

          {/* Desktop right */}
          <div className="nb-right">
            {user?.email && (
              <div className="nb-user-pill">
                <div className="nb-avatar">
                  {user.email.charAt(0)}
                </div>
                <span className="nb-email">{user.email}</span>
              </div>
            )}
            <button className="nb-logout" onClick={handleLogout}>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3"/>
                <path d="M10 5l3 3-3 3M7 8h6"/>
              </svg>
              Logout
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="nb-hamburger"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M3 6h18M3 12h18M3 18h18"/>
              </svg>
            )}
          </button>
        </div>

        {/* Mobile drawer */}
        {isMenuOpen && (
          <div className="nb-mobile">
            {role === 'admin' ? (
              <button
                className={`nb-mobile-link${isActive('/admin/dashboard') ? ' active' : ''}`}
                onClick={() => { navigate('/admin/dashboard'); setIsMenuOpen(false); }}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <rect x="1" y="1" width="6" height="6" rx="1"/>
                  <rect x="9" y="1" width="6" height="6" rx="1"/>
                  <rect x="1" y="9" width="6" height="6" rx="1"/>
                  <rect x="9" y="9" width="6" height="6" rx="1"/>
                </svg>
                Dashboard
              </button>
            ) : (
              <>
                <button
                  className={`nb-mobile-link${isActive('/') ? ' active' : ''}`}
                  onClick={() => { navigate('/'); setIsMenuOpen(false); }}
                >
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <rect x="2" y="3" width="12" height="10" rx="1"/>
                    <path d="M7 7l3 2-3 2V7z"/>
                  </svg>
                  Browse Movies
                </button>
                <button
                  className={`nb-mobile-link${isActive('/my-bookings') ? ' active' : ''}`}
                  onClick={() => { navigate('/my-bookings'); setIsMenuOpen(false); }}
                >
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M1 5L5 1h10v14H1V5z"/>
                    <path d="M1 5h4V1"/>
                    <line x1="4" y1="8" x2="12" y2="8"/>
                    <line x1="4" y1="11" x2="9" y2="11"/>
                  </svg>
                  My Bookings
                </button>
              </>
            )}

            <div className="nb-mobile-divider" />

            {user?.email && (
              <div className="nb-mobile-user">
                <div className="nb-mobile-avatar">{user.email.charAt(0)}</div>
                <span className="nb-mobile-email">{user.email}</span>
              </div>
            )}

            <button className="nb-mobile-logout" onClick={handleLogout}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3"/>
                <path d="M10 5l3 3-3 3M7 8h6"/>
              </svg>
              Logout
            </button>
          </div>
        )}
      </nav>
    </>
  );
}

export default Navbar;