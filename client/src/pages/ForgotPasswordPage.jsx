import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../utils/api';
import Toast from '../components/Toast';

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

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [userId, setUserId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const handleFindEmail = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await authAPI.getSecurityQuestions(email);
      setUserId(response.data.userId);
      setQuestions(response.data.questions);
      setAnswers(new Array(response.data.questions.length).fill(''));
      setStep(2);
      setToast({ type: 'success', message: 'Security questions loaded!' });
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.message || 'Email not found.' });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setToast({ type: 'error', message: 'Passwords do not match' });
      return;
    }
    if (newPassword.length < 6) {
      setToast({ type: 'error', message: 'Password must be at least 6 characters' });
      return;
    }
    setLoading(true);
    try {
      await authAPI.resetPassword(userId, newPassword, answers);
      setToast({ type: 'success', message: 'Password reset successfully! Redirecting...' });
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.message || 'Password reset failed.' });
    } finally {
      setLoading(false);
    }
  };

  const circleContent = step === 1
    ? { icon: '🔑', text: 'Enter your email\nto get started' }
    : { icon: '🛡️', text: 'Verify identity &\nset new password' };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .fp-page {
          min-height: 100vh;
          background: #f0c4ce;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Nunito Sans', sans-serif;
          padding: 24px;
        }

        .fp-card {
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
        .fp-card.in { opacity: 1; transform: translateY(0) scale(1); }

        /* ── Left panel ── */
        .fp-left {
          flex: 0 0 42%;
          background: #1a1a2e;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .fp-circle {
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
          transition: all 0.4s cubic-bezier(.22,1,.36,1);
        }
        .fp-circle-icon { font-size: 32px; margin-bottom: 8px; line-height: 1; }
        .fp-circle-text { font-size: 14px; font-weight: 700; color: #1a1a2e; line-height: 1.4; white-space: pre-line; }

        /* Step dots on left panel */
        .fp-left-dots {
          position: absolute;
          bottom: 28px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 3;
          display: flex;
          gap: 8px;
        }
        .fp-left-dot {
          width: 28px;
          height: 4px;
          border-radius: 2px;
          background: rgba(255,255,255,0.25);
          transition: background 0.3s;
        }
        .fp-left-dot.active { background: #F84464; }

        /* Step badge */
        .fp-step-badge {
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
        .fp-right {
          flex: 1;
          background: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 44px 52px;
        }

        /* Logo */
        .fp-logo {
          display: flex; align-items: center; gap: 8px;
          margin-bottom: 10px; text-decoration: none;
        }
        .fp-logo-box {
          background: #1a1a2e;
          border-radius: 6px;
          padding: 5px 10px;
          display: flex; align-items: center; gap: 5px;
        }
        .fp-logo-word { font-size: 15px; font-weight: 700; color: #fff; letter-spacing: -0.2px; }
        .fp-logo-word.red { color: #F84464; }

        /* Page title label */
        .fp-title-label {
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
        .fp-title-label::before,
        .fp-title-label::after {
          content: '';
          width: 28px; height: 1px;
          background: #F84464;
          opacity: 0.4;
        }

        .fp-form { width: 100%; }

        .fp-input {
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
        .fp-input::placeholder { color: #aaa; font-weight: 400; }
        .fp-input:focus {
          background: #eee;
          box-shadow: inset 0 0 0 1.5px #F84464;
        }

        .fp-input-wrap {
          position: relative;
          margin-bottom: 12px;
        }
        .fp-input-wrap .fp-input { margin-bottom: 0; padding-right: 44px; }
        .fp-eye {
          position: absolute;
          right: 13px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none;
          cursor: pointer; color: #aaa;
          font-size: 14px; line-height: 1;
          transition: color 0.15s;
        }
        .fp-eye:hover { color: #F84464; }

        /* Info box */
        .fp-info-box {
          background: #fff8f9;
          border: 1px solid #fdd;
          border-radius: 8px;
          padding: 12px 14px;
          font-size: 12.5px;
          color: #c0334f;
          font-weight: 600;
          line-height: 1.6;
          margin-bottom: 16px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }
        .fp-info-dot {
          flex-shrink: 0;
          width: 16px; height: 16px;
          background: #F84464;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          color: #fff;
          font-size: 10px;
          font-weight: 800;
          margin-top: 1px;
        }

        /* Questions scroll */
        .fp-questions {
          max-height: 160px;
          overflow-y: auto;
          margin-bottom: 14px;
          padding-right: 4px;
        }
        .fp-questions::-webkit-scrollbar { width: 4px; }
        .fp-questions::-webkit-scrollbar-track { background: #f4f4f4; border-radius: 4px; }
        .fp-questions::-webkit-scrollbar-thumb { background: #F84464; border-radius: 4px; }

        .fp-q-label {
          font-size: 12px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 6px;
          display: block;
        }

        /* Divider */
        .fp-divider {
          width: 100%;
          height: 1px;
          background: #f0f0f0;
          margin: 16px 0;
        }

        /* Buttons */
        .fp-btn {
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
        }
        .fp-btn:hover:not(:disabled) { background: #e0334f; transform: translateY(-1px); }
        .fp-btn:active:not(:disabled) { background: #cc2d47; transform: none; }
        .fp-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        .fp-btn-row { display: flex; gap: 10px; }
        .fp-btn-row .fp-btn { margin-top: 0; }

        .fp-btn-outline {
          flex: 0 0 auto;
          background: transparent;
          color: #F84464;
          border: 1.5px solid #F84464;
          border-radius: 6px;
          padding: 13px 20px;
          font-size: 15px;
          font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          transition: background 0.18s;
        }
        .fp-btn-outline:hover { background: #fff0f3; }

        @keyframes spin { to { transform: rotate(360deg); } }
        .fp-spin {
          width: 15px; height: 15px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
          flex-shrink: 0;
        }

        /* Bottom link */
        .fp-bottom-row {
          margin-top: 20px;
          padding-top: 18px;
          border-top: 1px solid #f0f0f0;
          text-align: center;
          width: 100%;
        }
        .fp-bottom-link {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 13px;
          color: #aaa;
          text-decoration: none;
          font-weight: 700;
          transition: color 0.15s;
        }
        .fp-bottom-link:hover { color: #F84464; }

        /* Step slide animation */
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(18px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .fp-slide { animation: slideIn 0.35s cubic-bezier(.22,1,.36,1) both; }

        @media (max-width: 640px) {
          .fp-left { display: none; }
          .fp-right { padding: 36px 24px; }
        }
      `}</style>

      <div className="fp-page">
        <div className={`fp-card${mounted ? ' in' : ''}`}>

          {/* ── Left panel ── */}
          <div className="fp-left">
            <CinemaIcons />
            <div className="fp-step-badge">
              {step === 1 ? 'Step 1 of 2' : 'Step 2 of 2'}
            </div>
            <div className="fp-circle">
              <div className="fp-circle-icon">{circleContent.icon}</div>
              <div className="fp-circle-text">{circleContent.text}</div>
            </div>
            <div className="fp-left-dots">
              <div className={`fp-left-dot active`} />
              <div className={`fp-left-dot${step === 2 ? ' active' : ''}`} />
            </div>
          </div>

          {/* ── Right panel ── */}
          <div className="fp-right">

            {/* Logo */}
            <Link to="/" className="fp-logo">
              <div className="fp-logo-box">
                <span className="fp-logo-word">ticketu</span>
                <span className="fp-logo-word red">podu</span>
              </div>
            </Link>

            {/* Title */}
            <div className="fp-title-label">
              {step === 1 ? 'Forgot Password' : 'Verify & Reset'}
            </div>

            {/* ── Step 1: Email ── */}
            {step === 1 && (
              <form className="fp-form fp-slide" onSubmit={handleFindEmail}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="fp-input"
                  placeholder="your@email.com"
                  required
                  autoComplete="email"
                />
                <button type="submit" disabled={loading} className="fp-btn" style={{ marginTop: 4 }}>
                  {loading && <span className="fp-spin" />}
                  {loading ? 'Finding account…' : 'Find My Account →'}
                </button>

                <div className="fp-bottom-row">
                  <Link to="/login" className="fp-bottom-link">
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
                      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M10 8H2M5 5L2 8l3 3"/>
                      <path d="M8 3h5a1 1 0 011 1v8a1 1 0 01-1 1H8"/>
                    </svg>
                    Back to Login
                  </Link>
                </div>
              </form>
            )}

            {/* ── Step 2: Security Qs + New Password ── */}
            {step === 2 && (
              <form className="fp-form fp-slide" onSubmit={handleResetPassword}>

                <div className="fp-info-box">
                  <div className="fp-info-dot">i</div>
                  Answer your security questions, then set a new password
                </div>

                <div className="fp-questions">
                  {questions.map((q, index) => (
                    <div key={q.id}>
                      <span className="fp-q-label">{q.question}</span>
                      <input
                        type="text"
                        value={answers[index]}
                        onChange={(e) => {
                          const updated = [...answers];
                          updated[index] = e.target.value;
                          setAnswers(updated);
                        }}
                        className="fp-input"
                        placeholder="Your answer"
                        required
                      />
                    </div>
                  ))}
                </div>

                <div className="fp-divider" />

                <div className="fp-input-wrap">
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="fp-input"
                    placeholder="New Password"
                    required
                  />
                  <button type="button" className="fp-eye"
                    onClick={() => setShowNewPass(p => !p)}
                    aria-label={showNewPass ? 'Hide' : 'Show'}>
                    {showNewPass ? '🙈' : '👁'}
                  </button>
                </div>

                <div className="fp-input-wrap" style={{ marginBottom: 4 }}>
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="fp-input"
                    placeholder="Confirm Password"
                    required
                  />
                  <button type="button" className="fp-eye"
                    onClick={() => setShowConfirmPass(p => !p)}
                    aria-label={showConfirmPass ? 'Hide' : 'Show'}>
                    {showConfirmPass ? '🙈' : '👁'}
                  </button>
                </div>

                <div className="fp-btn-row" style={{ marginTop: 16 }}>
                  <button type="button" className="fp-btn-outline"
                    onClick={() => setStep(1)}>
                    ← Back
                  </button>
                  <button type="submit" disabled={loading} className="fp-btn">
                    {loading && <span className="fp-spin" />}
                    {loading ? 'Resetting…' : 'Reset Password'}
                  </button>
                </div>

                <div className="fp-bottom-row">
                  <Link to="/login" className="fp-bottom-link">
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
                      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M10 8H2M5 5L2 8l3 3"/>
                      <path d="M8 3h5a1 1 0 011 1v8a1 1 0 01-1 1H8"/>
                    </svg>
                    Back to Login
                  </Link>
                </div>
              </form>
            )}

          </div>
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}

export default ForgotPasswordPage;