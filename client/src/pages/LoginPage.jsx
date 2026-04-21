import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../utils/api';
import Toast from '../components/Toast';

/* ── Cinema SVG icons for the left panel ── */
const CinemaIcons = () => (
  <svg
    viewBox="0 0 420 600"
    xmlns="http://www.w3.org/2000/svg"
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.22 }}
  >
    {/* Film reel */}
    <g transform="translate(48,48)" stroke="#fff" strokeWidth="1.5" fill="none">
      <circle cx="22" cy="22" r="20"/><circle cx="22" cy="22" r="8"/>
      <circle cx="22" cy="10" r="3"/><circle cx="22" cy="34" r="3"/>
      <circle cx="10" cy="22" r="3"/><circle cx="34" cy="22" r="3"/>
    </g>
    {/* Popcorn */}
    <g transform="translate(110,30)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M8 14 L4 40 L24 40 L20 14 Z"/>
      <path d="M4 14 Q14 8 24 14"/>
      <path d="M8 14 Q14 20 20 14"/>
      <line x1="14" y1="14" x2="14" y2="40"/>
    </g>
    {/* Movie camera */}
    <g transform="translate(170,44)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="8" width="28" height="18" rx="2"/>
      <path d="M28 13 L38 9 L38 25 L28 21 Z"/>
      <circle cx="10" cy="17" r="4"/>
    </g>
    {/* 3D glasses */}
    <g transform="translate(250,38)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M2 14 L8 14 Q10 8 16 8 Q22 8 24 14 L30 14 Q32 8 38 8 Q44 8 46 14 L52 14"/>
      <ellipse cx="16" cy="14" rx="8" ry="6"/>
      <ellipse cx="38" cy="14" rx="8" ry="6"/>
    </g>
    {/* Director chair */}
    <g transform="translate(320,30)" stroke="#fff" strokeWidth="1.5" fill="none">
      <line x1="6" y1="0" x2="2" y2="40"/>
      <line x1="26" y1="0" x2="30" y2="40"/>
      <line x1="4" y1="14" x2="28" y2="14"/>
      <path d="M0 38 L32 38"/>
      <path d="M6 0 L26 0"/>
    </g>
    {/* Clapperboard */}
    <g transform="translate(370,60)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="8" width="36" height="28" rx="2"/>
      <path d="M0 8 L36 8"/>
      <path d="M0 16 L36 16"/>
      <line x1="8" y1="0" x2="4" y2="8"/>
      <line x1="18" y1="0" x2="14" y2="8"/>
      <line x1="28" y1="0" x2="24" y2="8"/>
    </g>
    {/* Mask */}
    <g transform="translate(30,130)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M2 10 Q14 0 26 10 Q26 28 14 32 Q2 28 2 10Z"/>
      <path d="M7 18 Q14 22 21 18"/>
      <ellipse cx="9" cy="12" rx="3" ry="2"/>
      <ellipse cx="19" cy="12" rx="3" ry="2"/>
    </g>
    {/* Film strip */}
    <g transform="translate(100,120)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="0" width="40" height="28" rx="2"/>
      <rect x="4" y="4" width="10" height="20"/>
      <rect x="18" y="4" width="10" height="20"/>
      <rect x="32" y="4" width="4" height="4"/>
      <rect x="32" y="10" width="4" height="4"/>
      <rect x="32" y="16" width="4" height="4"/>
    </g>
    {/* Ticket */}
    <g transform="translate(170,125)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M0 10 L10 0 L44 0 L44 24 L10 24 L0 14 Z"/>
      <line x1="16" y1="0" x2="16" y2="24" strokeDasharray="3,3"/>
      <circle cx="8" cy="12" r="3"/>
    </g>
    {/* Star */}
    <g transform="translate(260,120)" stroke="#fff" strokeWidth="1.5" fill="none">
      <polygon points="20,2 24,14 38,14 27,22 31,34 20,26 9,34 13,22 2,14 16,14"/>
    </g>
    {/* Speaker */}
    <g transform="translate(330,118)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="10" width="12" height="16"/>
      <path d="M12 8 L24 0 L24 36 L12 28 Z"/>
      <path d="M28 10 Q34 18 28 26"/>
      <path d="M32 6 Q42 18 32 30"/>
    </g>
    {/* Film reel 2 */}
    <g transform="translate(380,130)" stroke="#fff" strokeWidth="1.5" fill="none">
      <circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="6"/>
      <circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="30" r="2.5"/>
      <circle cx="6" cy="18" r="2.5"/><circle cx="30" cy="18" r="2.5"/>
    </g>
    {/* Popcorn 2 */}
    <g transform="translate(40,220)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M6 12 L2 36 L20 36 L18 12 Z"/>
      <path d="M2 12 Q11 6 20 12"/>
      <path d="M6 12 Q11 18 18 12"/>
      <line x1="11" y1="12" x2="11" y2="36"/>
    </g>
    {/* 3D glasses 2 */}
    <g transform="translate(100,215)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M2 14 L8 14 Q10 8 16 8 Q22 8 24 14 L30 14 Q32 8 38 8 Q44 8 46 14 L52 14"/>
      <ellipse cx="16" cy="14" rx="8" ry="6"/>
      <ellipse cx="38" cy="14" rx="8" ry="6"/>
    </g>
    {/* Camera 2 */}
    <g transform="translate(190,220)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="4" y="8" width="32" height="22" rx="3"/>
      <circle cx="20" cy="19" r="7"/>
      <circle cx="20" cy="19" r="3"/>
      <path d="M4 8 L8 2 L16 2 L18 8"/>
      <rect x="28" y="10" width="6" height="4" rx="1"/>
    </g>
    {/* Director chair 2 */}
    <g transform="translate(275,215)" stroke="#fff" strokeWidth="1.5" fill="none">
      <line x1="6" y1="0" x2="2" y2="38"/>
      <line x1="26" y1="0" x2="30" y2="38"/>
      <line x1="4" y1="13" x2="28" y2="13"/>
      <path d="M0 36 L32 36"/>
      <path d="M6 0 L26 0"/>
    </g>
    {/* Mask 2 */}
    <g transform="translate(345,222)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M2 10 Q14 0 26 10 Q26 28 14 32 Q2 28 2 10Z"/>
      <path d="M7 18 Q14 22 21 18"/>
      <ellipse cx="9" cy="12" rx="3" ry="2"/>
      <ellipse cx="19" cy="12" rx="3" ry="2"/>
    </g>
    {/* Film strip 2 */}
    <g transform="translate(30,310)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="0" width="38" height="26" rx="2"/>
      <rect x="4" y="4" width="9" height="18"/>
      <rect x="16" y="4" width="9" height="18"/>
      <rect x="29" y="3" width="4" height="4"/>
      <rect x="29" y="9" width="4" height="4"/>
      <rect x="29" y="15" width="4" height="4"/>
    </g>
    {/* Ticket 2 */}
    <g transform="translate(110,308)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M0 10 L10 0 L44 0 L44 24 L10 24 L0 14 Z"/>
      <line x1="16" y1="0" x2="16" y2="24" strokeDasharray="3,3"/>
      <circle cx="8" cy="12" r="3"/>
    </g>
    {/* Film reel 3 */}
    <g transform="translate(195,305)" stroke="#fff" strokeWidth="1.5" fill="none">
      <circle cx="22" cy="22" r="20"/><circle cx="22" cy="22" r="7"/>
      <circle cx="22" cy="9" r="3"/><circle cx="22" cy="35" r="3"/>
      <circle cx="9" cy="22" r="3"/><circle cx="35" cy="22" r="3"/>
    </g>
    {/* Speaker 2 */}
    <g transform="translate(285,308)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="8" width="10" height="14"/>
      <path d="M10 6 L22 0 L22 28 L10 22 Z"/>
      <path d="M26 8 Q32 15 26 22"/>
    </g>
    {/* Popcorn 3 */}
    <g transform="translate(355,305)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M8 14 L4 40 L24 40 L20 14 Z"/>
      <path d="M4 14 Q14 8 24 14"/>
      <path d="M8 14 Q14 20 20 14"/>
      <line x1="14" y1="14" x2="14" y2="40"/>
    </g>
    {/* Clapperboard 2 */}
    <g transform="translate(50,400)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="8" width="34" height="26" rx="2"/>
      <path d="M0 8 L34 8"/>
      <path d="M0 16 L34 16"/>
      <line x1="7" y1="0" x2="4" y2="8"/>
      <line x1="17" y1="0" x2="14" y2="8"/>
      <line x1="27" y1="0" x2="24" y2="8"/>
    </g>
    {/* 3D glasses 3 */}
    <g transform="translate(140,404)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M2 12 L7 12 Q9 7 15 7 Q21 7 23 12 L29 12 Q31 7 37 7 Q43 7 45 12 L50 12"/>
      <ellipse cx="15" cy="12" rx="8" ry="5.5"/>
      <ellipse cx="37" cy="12" rx="8" ry="5.5"/>
    </g>
    {/* Camera 3 */}
    <g transform="translate(240,398)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="8" width="28" height="18" rx="2"/>
      <path d="M28 13 L38 9 L38 25 L28 21 Z"/>
      <circle cx="10" cy="17" r="4"/>
    </g>
    {/* Star 2 */}
    <g transform="translate(330,400)" stroke="#fff" strokeWidth="1.5" fill="none">
      <polygon points="18,2 22,12 34,12 24,20 28,30 18,23 8,30 12,20 2,12 14,12"/>
    </g>
    {/* Mask 3 */}
    <g transform="translate(30,490)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M2 10 Q14 0 26 10 Q26 28 14 32 Q2 28 2 10Z"/>
      <path d="M7 18 Q14 22 21 18"/>
      <ellipse cx="9" cy="12" rx="3" ry="2"/>
      <ellipse cx="19" cy="12" rx="3" ry="2"/>
    </g>
    {/* Film strip 3 */}
    <g transform="translate(115,488)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="0" width="40" height="28" rx="2"/>
      <rect x="4" y="4" width="10" height="20"/>
      <rect x="18" y="4" width="10" height="20"/>
      <rect x="32" y="4" width="4" height="4"/>
      <rect x="32" y="10" width="4" height="4"/>
      <rect x="32" y="16" width="4" height="4"/>
    </g>
    {/* Film reel 4 */}
    <g transform="translate(215,484)" stroke="#fff" strokeWidth="1.5" fill="none">
      <circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="6"/>
      <circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="30" r="2.5"/>
      <circle cx="6" cy="18" r="2.5"/><circle cx="30" cy="18" r="2.5"/>
    </g>
    {/* Popcorn 4 */}
    <g transform="translate(310,488)" stroke="#fff" strokeWidth="1.5" fill="none">
      <path d="M6 12 L2 36 L20 36 L18 12 Z"/>
      <path d="M2 12 Q11 6 20 12"/>
      <path d="M6 12 Q11 18 18 12"/>
      <line x1="11" y1="12" x2="11" y2="36"/>
    </g>
    {/* Clapperboard 3 */}
    <g transform="translate(370,486)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="8" width="34" height="26" rx="2"/>
      <path d="M0 8 L34 8"/>
      <path d="M0 16 L34 16"/>
      <line x1="7" y1="0" x2="4" y2="8"/>
      <line x1="17" y1="0" x2="14" y2="8"/>
      <line x1="27" y1="0" x2="24" y2="8"/>
    </g>
    {/* Director chairs bottom row */}
    <g transform="translate(80,575)" stroke="#fff" strokeWidth="1.5" fill="none">
      <line x1="6" y1="0" x2="2" y2="36"/>
      <line x1="24" y1="0" x2="28" y2="36"/>
      <line x1="4" y1="12" x2="26" y2="12"/>
      <path d="M0 34 L30 34"/>
      <path d="M6 0 L24 0"/>
    </g>
    <g transform="translate(200,572)" stroke="#fff" strokeWidth="1.5" fill="none">
      <rect x="0" y="8" width="28" height="18" rx="2"/>
      <path d="M28 13 L38 9 L38 25 L28 21 Z"/>
      <circle cx="10" cy="17" r="4"/>
    </g>
    <g transform="translate(310,570)" stroke="#fff" strokeWidth="1.5" fill="none">
      <circle cx="20" cy="20" r="18"/><circle cx="20" cy="20" r="7"/>
      <circle cx="20" cy="6" r="2.5"/><circle cx="20" cy="34" r="2.5"/>
      <circle cx="6" cy="20" r="2.5"/><circle cx="34" cy="20" r="2.5"/>
    </g>
  </svg>
);

function LoginPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [showPass, setShowPass] = useState(false);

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
      const response = await authAPI.login(formData.email, formData.password);
      const { token, role, userId, email } = response.data;
      setAuth(token, { id: userId, email }, role);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({ id: userId, email }));
      setToast({ type: 'success', message: `Welcome back, ${email}!` });
      setTimeout(() => navigate('/'), 1500);
    } catch (error) {
      setToast({
        type: 'error',
        message: error.response?.data?.message || 'Login failed. Please try again.',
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

        /* ── Page ── */
        .tp-page {
          min-height: 100vh;
          background: #f0c4ce;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Nunito Sans', sans-serif;
          padding: 24px;
        }

        /* ── Outer card ── */
        .tp-card {
          display: flex;
          width: 100%;
          max-width: 860px;
          min-height: 540px;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.18);
          opacity: 0;
          transform: translateY(24px) scale(0.98);
          transition: opacity 0.55s cubic-bezier(.22,1,.36,1),
                      transform 0.55s cubic-bezier(.22,1,.36,1);
        }
        .tp-card.in {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        /* ── Left panel ── */
        .tp-left {
          flex: 0 0 42%;
          background: #2b2d42;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Center circle */
        .tp-circle {
          position: relative;
          z-index: 2;
          width: 160px;
          height: 160px;
          background: #f0f0f0;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 16px;
        }
        .tp-circle-icon {
          font-size: 28px;
          margin-bottom: 8px;
          line-height: 1;
        }
        .tp-circle-text {
          font-size: 15px;
          font-weight: 700;
          color: #2b2d42;
          line-height: 1.35;
        }

        /* ── Right panel ── */
        .tp-right {
          flex: 1;
          background: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 52px;
        }

        /* Logo */
        .tp-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 36px;
          text-decoration: none;
        }
        .tp-logo-box {
          background: #2b2d42;
          border-radius: 6px;
          padding: 5px 10px;
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .tp-logo-word {
          font-size: 15px;
          font-weight: 700;
          color: #fff;
          letter-spacing: -0.2px;
        }
        .tp-logo-word.red {
          color: #F84464;
        }

        /* Form */
        .tp-form { width: 100%; }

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
          margin-bottom: 14px;
          transition: background 0.2s, box-shadow 0.2s;
        }
        .tp-input::placeholder { color: #aaa; font-weight: 400; }
        .tp-input:focus {
          background: #eee;
          box-shadow: inset 0 0 0 1.5px #F84464;
        }

        .tp-input-wrap {
          position: relative;
          margin-bottom: 14px;
        }
        .tp-input-wrap .tp-input { margin-bottom: 0; }
        .tp-eye {
          position: absolute;
          right: 13px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none;
          cursor: pointer; color: #aaa;
          font-size: 14px; line-height: 1;
          transition: color 0.15s;
        }
        .tp-eye:hover { color: #F84464; }

        /* Terms note */
        .tp-terms {
          font-size: 12px;
          color: #888;
          margin-bottom: 18px;
          line-height: 1.5;
        }
        .tp-terms a { color: #F84464; text-decoration: none; }
        .tp-terms a:hover { text-decoration: underline; }

        /* CTA button */
        .tp-btn {
          width: 100%;
          background: #F84464;
          color: #fff;
          border: none;
          border-radius: 6px;
          padding: 14px;
          font-size: 15.5px;
          font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          letter-spacing: 0.02em;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background 0.18s, transform 0.15s;
          margin-bottom: 20px;
        }
        .tp-btn:hover:not(:disabled) {
          background: #e0334f;
          transform: translateY(-1px);
        }
        .tp-btn:active:not(:disabled) {
          background: #cc2d47;
          transform: none;
        }
        .tp-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        @keyframes spin { to { transform: rotate(360deg); } }
        .tp-spin {
          width: 15px; height: 15px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
          flex-shrink: 0;
        }

        /* Already a member */
        .tp-member {
          text-align: center;
          font-size: 14px;
          color: #555;
          font-weight: 600;
          margin-bottom: 14px;
        }
        .tp-member a {
          color: #F84464;
          font-weight: 800;
          font-style: italic;
          text-decoration: none;
        }
        .tp-member a:hover { text-decoration: underline; }

        /* Forgot */
        .tp-row-forgot {
          text-align: right;
          margin-bottom: 16px;
        }
        .tp-row-forgot a {
          font-size: 12.5px;
          color: #F84464;
          font-weight: 700;
          text-decoration: none;
        }
        .tp-row-forgot a:hover { text-decoration: underline; }

        /* Admin */
        .tp-admin {
          text-align: center;
          margin-top: 4px;
        }
        .tp-admin a {
          font-size: 12px;
          color: #bbb;
          font-weight: 700;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .tp-admin a:hover { color: #F84464; }

        /* ── Mobile: stack vertically ── */
        @media (max-width: 640px) {
          .tp-left { display: none; }
          .tp-right { padding: 36px 28px; }
        }
      `}</style>

      <div className="tp-page">
        <div className={`tp-card${mounted ? ' in' : ''}`}>

          {/* ── Left panel ── */}
          <div className="tp-left">
            <CinemaIcons />
            <div className="tp-circle">
              <div className="tp-circle-icon">🎟</div>
              <div className="tp-circle-text">Book at your<br />convenience</div>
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

            {/* Form */}
            <form className="tp-form" onSubmit={handleSubmit}>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="tp-input"
                placeholder="Email Address"
                required
                autoComplete="email"
              />

              <div className="tp-input-wrap">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="tp-input"
                  placeholder="Password"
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

              <div className="tp-row-forgot">
                <Link to="/forgot-password">Forgot Password?</Link>
              </div>

              <p className="tp-terms">
                By logging in, you agree to our{' '}
                <a href="#">Terms of use</a> and <a href="#">Privacy Policy</a>.
              </p>

              <button type="submit" disabled={loading} className="tp-btn">
                {loading && <span className="tp-spin" />}
                {loading ? 'Logging in…' : 'Login'}
              </button>
            </form>

            <p className="tp-member">
              New to Ticketu Podu?{' '}
              <Link to="/signup">Sign Up</Link>
            </p>

            <div className="tp-admin">
              <Link to="/admin/login">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"
                  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <rect x="2" y="7" width="12" height="8" rx="1.5"/>
                  <path d="M5 7V5a3 3 0 016 0v2"/>
                </svg>
                Admin Login
              </Link>
            </div>

          </div>
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}

export default LoginPage;