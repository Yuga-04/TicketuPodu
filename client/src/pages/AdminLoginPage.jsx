import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../utils/api';
import Toast from '../components/Toast';

/* ── Cinema SVG icons — same as Login/Signup ── */
const CinemaIcons = () => (
  <svg
    viewBox="0 0 420 660"
    xmlns="http://www.w3.org/2000/svg"
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.2 }}
  >
    {[
      [48,44,'reel'],[118,30,'popcorn'],[178,44,'camera'],[252,36,'glasses'],[322,28,'clap'],[378,58,'chair'],
      [30,128,'mask'],[104,118,'strip'],[174,122,'ticket'],[262,118,'star'],[332,116,'reel'],[382,128,'popcorn'],
      [42,218,'glasses'],[112,212,'camera'],[194,218,'chair'],[276,212,'mask'],[346,220,'strip'],[388,215,'reel'],
      [32,308,'clap'],[112,306,'ticket'],[198,302,'reel'],[286,306,'popcorn'],[356,303,'camera'],[400,310,'glasses'],
      [52,398,'star'],[138,396,'mask'],[220,392,'strip'],[306,396,'clap'],[370,394,'camera'],[410,400,'reel'],
      [38,488,'popcorn'],[118,484,'reel'],[208,480,'glasses'],[298,486,'chair'],[368,482,'ticket'],[408,488,'star'],
      [60,575,'camera'],[155,570,'strip'],[248,568,'reel'],[338,572,'clap'],[395,575,'mask'],
    ].map(([x, y, type], i) => {
      const g = (children) => (
        <g key={i} transform={`translate(${x},${y})`} stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {children}
        </g>
      );
      if (type === 'reel')    return g(<><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="6"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="30" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="30" cy="18" r="2.5"/></>);
      if (type === 'popcorn') return g(<><path d="M7 12 L3 36 L21 36 L17 12 Z"/><path d="M3 12 Q12 6 21 12"/><path d="M7 12 Q12 18 17 12"/><line x1="12" y1="12" x2="12" y2="36"/></>);
      if (type === 'camera')  return g(<><rect x="0" y="7" width="26" height="17" rx="2"/><path d="M26 11 L36 7 L36 24 L26 20 Z"/><circle cx="9" cy="15" r="4"/></>);
      if (type === 'glasses') return g(<><path d="M2 12 L7 12 Q9 7 15 7 Q21 7 23 12 L29 12 Q31 7 37 7 Q43 7 45 12 L50 12"/><ellipse cx="15" cy="12" rx="8" ry="5.5"/><ellipse cx="37" cy="12" rx="8" ry="5.5"/></>);
      if (type === 'clap')    return g(<><rect x="0" y="7" width="32" height="24" rx="2"/><line x1="0" y1="7" x2="32" y2="7"/><line x1="0" y1="15" x2="32" y2="15"/><line x1="6" y1="0" x2="3" y2="7"/><line x1="15" y1="0" x2="12" y2="7"/><line x1="24" y1="0" x2="21" y2="7"/></>);
      if (type === 'chair')   return g(<><line x1="5" y1="0" x2="1" y2="36"/><line x1="23" y1="0" x2="27" y2="36"/><line x1="3" y1="12" x2="25" y2="12"/><line x1="0" y1="34" x2="28" y2="34"/><line x1="5" y1="0" x2="23" y2="0"/></>);
      if (type === 'mask')    return g(<><path d="M2 9 Q13 0 24 9 Q24 26 13 30 Q2 26 2 9Z"/><path d="M6 17 Q13 21 20 17"/><ellipse cx="8" cy="11" rx="3" ry="2"/><ellipse cx="18" cy="11" rx="3" ry="2"/></>);
      if (type === 'strip')   return g(<><rect x="0" y="0" width="38" height="26" rx="2"/><rect x="4" y="4" width="9" height="18"/><rect x="17" y="4" width="9" height="18"/><rect x="30" y="3" width="4" height="4"/><rect x="30" y="9" width="4" height="4"/><rect x="30" y="15" width="4" height="4"/></>);
      if (type === 'ticket')  return g(<><path d="M0 9 L9 0 L40 0 L40 22 L9 22 L0 13 Z"/><line x1="14" y1="0" x2="14" y2="22" strokeDasharray="3,3"/><circle cx="7" cy="11" r="2.5"/></>);
      if (type === 'star')    return g(<><polygon points="16,1 20,11 31,11 22,18 26,28 16,21 6,28 10,18 1,11 12,11"/></>);
      return null;
    })}
  </svg>
);

function AdminLoginPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [formData, setFormData] = useState({ email: 'admin@moviebooking.com', password: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await authAPI.adminLogin(formData.email, formData.password);
      const { token, role, email } = response.data;
      setAuth(token, { email }, role);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({ email }));
      setToast({ type: 'success', message: 'Welcome Admin!' });
      setTimeout(() => navigate('/admin/dashboard'), 1500);
    } catch (error) {
      setToast({
        type: 'error',
        message: error.response?.data?.message || 'Admin login failed. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .tp-page {
          min-height: 100vh;
          background: #f0c4ce;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Nunito Sans', sans-serif;
          padding: 24px;
        }

        .tp-card {
          display: flex;
          width: 100%;
          max-width: 860px;
          min-height: 520px;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.18);
          opacity: 0;
          transform: translateY(24px) scale(0.98);
          transition: opacity 0.55s cubic-bezier(.22,1,.36,1), transform 0.55s cubic-bezier(.22,1,.36,1);
        }
        .tp-card.in { opacity: 1; transform: translateY(0) scale(1); }

        /* ── Left panel ── */
        .tp-left {
          flex: 0 0 42%;
          background: #1a1a2e;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .tp-circle {
          position: relative;
          z-index: 2;
          width: 168px;
          height: 168px;
          background: #f0f0f0;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 20px;
        }
        .tp-circle-icon { font-size: 32px; margin-bottom: 8px; line-height: 1; }
        .tp-circle-text { font-size: 14.5px; font-weight: 700; color: #1a1a2e; line-height: 1.4; }

        /* Admin badge strip on left panel */
        .tp-admin-badge {
          position: absolute;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 3;
          background: #F84464;
          color: #fff;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 4px 14px;
          border-radius: 20px;
          white-space: nowrap;
        }

        /* ── Right panel ── */
        .tp-right {
          flex: 1;
          background: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 44px 52px;
        }

        /* Logo */
        .tp-logo {
          display: flex; align-items: center; gap: 8px;
          margin-bottom: 10px; text-decoration: none;
        }
        .tp-logo-box {
          background: #1a1a2e;
          border-radius: 6px;
          padding: 5px 10px;
          display: flex; align-items: center; gap: 5px;
        }
        .tp-logo-word { font-size: 15px; font-weight: 700; color: #fff; letter-spacing: -0.2px; }
        .tp-logo-word.red { color: #F84464; }

        /* Admin title */
        .tp-admin-title {
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #F84464;
          margin-bottom: 26px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .tp-admin-title::before,
        .tp-admin-title::after {
          content: '';
          width: 28px; height: 1px;
          background: #F84464;
          opacity: 0.4;
        }

        /* Form */
        .tp-form { width: 100%; }

        /* Disabled email field */
        .tp-input-disabled {
          width: 100%;
          background: #f8f8f8;
          border: none;
          border-radius: 6px;
          padding: 13px 16px;
          font-size: 14px;
          color: #888;
          font-family: 'Nunito Sans', sans-serif;
          font-weight: 600;
          margin-bottom: 12px;
          cursor: not-allowed;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .tp-input-lock { font-size: 13px; opacity: 0.5; }

        .tp-input {
          width: 100%;
          background: #f4f4f4;
          border: none;
          border-radius: 6px;
          padding: 13px 16px;
          font-size: 14px;
          color: #1a1a1a;
          font-family: 'Nunito Sans', sans-serif;
          font-weight: 600;
          outline: none;
          margin-bottom: 12px;
          transition: background 0.2s, box-shadow 0.2s;
        }
        .tp-input::placeholder { color: #aaa; font-weight: 400; }
        .tp-input:focus {
          background: #eee;
          box-shadow: inset 0 0 0 1.5px #F84464;
        }

        .tp-input-wrap {
          position: relative; margin-bottom: 12px;
        }
        .tp-input-wrap .tp-input { margin-bottom: 0; padding-right: 44px; }
        .tp-eye {
          position: absolute; right: 13px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none; cursor: pointer;
          color: #aaa; font-size: 14px; line-height: 1;
          transition: color 0.15s;
        }
        .tp-eye:hover { color: #F84464; }

        /* CTA */
        .tp-btn {
          width: 100%;
          background: #F84464;
          color: #fff;
          border: none;
          border-radius: 6px;
          padding: 13.5px;
          font-size: 15px;
          font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: background 0.18s, transform 0.15s;
          margin-top: 4px;
        }
        .tp-btn:hover:not(:disabled) { background: #e0334f; transform: translateY(-1px); }
        .tp-btn:active:not(:disabled) { background: #cc2d47; transform: none; }
        .tp-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        @keyframes spin { to { transform: rotate(360deg); } }
        .tp-spin {
          width: 15px; height: 15px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.6s linear infinite; flex-shrink: 0;
        }

        /* Divider */
        .tp-divider {
          display: flex; align-items: center; gap: 10px;
          margin: 20px 0;
        }
        .tp-divider::before, .tp-divider::after {
          content: ''; flex: 1; height: 1px; background: #ededed;
        }
        .tp-divider span { font-size: 11px; color: #ccc; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }

        /* Hint toggle */
        .tp-hint-btn {
          background: none; border: none;
          font-size: 12.5px; font-weight: 700;
          color: #F84464; cursor: pointer;
          font-family: 'Nunito Sans', sans-serif;
          width: 100%; text-align: center;
          padding: 0; transition: opacity 0.15s;
        }
        .tp-hint-btn:hover { opacity: 0.75; text-decoration: underline; }

        /* Hint box */
        .tp-hint-box {
          margin-top: 12px;
          background: #fffbeb;
          border: 1px solid #fde68a;
          border-radius: 8px;
          padding: 14px 16px;
          font-size: 12.5px;
          color: #92400e;
          line-height: 1.7;
        }
        .tp-hint-box strong {
          display: block;
          font-weight: 800;
          margin-bottom: 4px;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .tp-hint-box .tp-hint-note {
          margin-top: 6px;
          font-size: 11px;
          color: #b45309;
          font-style: italic;
        }

        /* User login link */
        .tp-user-row {
          margin-top: 6px;
          padding-top: 18px;
          border-top: 1px solid #f0f0f0;
          text-align: center;
          width: 100%;
        }
        .tp-user-link {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 13px;
          color: #aaa;
          text-decoration: none;
          font-weight: 700;
          transition: color 0.15s;
        }
        .tp-user-link:hover { color: #F84464; }

        @media (max-width: 640px) {
          .tp-left { display: none; }
          .tp-right { padding: 36px 24px; }
        }
      `}</style>

      <div className="tp-page">
        <div className={`tp-card${mounted ? ' in' : ''}`}>

          {/* ── Left panel ── */}
          <div className="tp-left">
            <CinemaIcons />
            <div className="tp-admin-badge">⚙ Admin Portal</div>
            <div className="tp-circle">
              <div className="tp-circle-icon">👑</div>
              <div className="tp-circle-text">Manage movies,<br />shows & bookings</div>
            </div>
          </div>

          {/* ── Right panel ── */}
          <div className="tp-right">

            {/* Logo */}
            <Link to="/" className="tp-logo">
              <div className="tp-logo-box">
                <span className="tp-logo-word">Ticketu</span>
                <span className="tp-logo-word red">Podu</span>
              </div>
            </Link>

            {/* Admin label */}
            <div className="tp-admin-title">Admin Access</div>

            {/* Form */}
            <form className="tp-form" onSubmit={handleSubmit}>

              {/* Locked email */}
              <div className="tp-input-disabled">
                <span className="tp-input-lock">🔒</span>
                {formData.email}
              </div>

              {/* Password */}
              <div className="tp-input-wrap">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="tp-input"
                  placeholder="Enter admin password"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="tp-eye"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={showPass ? 'Hide' : 'Show'}
                >
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>

              <button type="submit" disabled={loading} className="tp-btn">
                {loading && <span className="tp-spin" />}
                {loading ? 'Authenticating…' : 'Login as Admin'}
              </button>
            </form>

            <div className="tp-divider"><span>or</span></div>

            <button className="tp-hint-btn" onClick={() => setShowHint(!showHint)}>
              {showHint ? 'Hide credentials' : 'View demo credentials'}
            </button>

            {showHint && (
              <div className="tp-hint-box">
                <strong>Demo Credentials</strong>
                Email: admin@moviebooking.com<br />
                Password: 1234
                <p className="tp-hint-note">Change these in production.</p>
              </div>
            )}

            <div className="tp-user-row">
              <Link to="/login" className="tp-user-link">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
                  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M10 8H2M5 5L2 8l3 3"/>
                  <path d="M8 3h5a1 1 0 011 1v8a1 1 0 01-1 1H8"/>
                </svg>
                Back to User Login
              </Link>
            </div>

          </div>
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}

export default AdminLoginPage;