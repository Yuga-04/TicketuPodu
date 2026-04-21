import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../utils/api';
import Toast from '../components/Toast';

const SECURITY_QUESTIONS = [
  "What is your mother's maiden name?",
  'What was the name of your first pet?',
  'What is your favorite movie?',
  'In what city were you born?',
  'What is your favorite book?',
];

/* ── Cinema SVG icons — reused from LoginPage ── */
const CinemaIcons = () => (
  <svg
    viewBox="0 0 420 660"
    xmlns="http://www.w3.org/2000/svg"
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.2 }}
  >
    {[
      // Row 1
      [48,44,'reel'],[118,30,'popcorn'],[178,44,'camera'],[252,36,'glasses'],[322,28,'clap'],[378,58,'chair'],
      // Row 2
      [30,128,'mask'],[104,118,'strip'],[174,122,'ticket'],[262,118,'star'],[332,116,'reel'],[382,128,'popcorn'],
      // Row 3
      [42,218,'glasses'],[112,212,'camera'],[194,218,'chair'],[276,212,'mask'],[346,220,'strip'],[388,215,'reel'],
      // Row 4
      [32,308,'clap'],[112,306,'ticket'],[198,302,'reel'],[286,306,'popcorn'],[356,303,'camera'],[400,310,'glasses'],
      // Row 5
      [52,398,'star'],[138,396,'mask'],[220,392,'strip'],[306,396,'clap'],[370,394,'camera'],[410,400,'reel'],
      // Row 6
      [38,488,'popcorn'],[118,484,'reel'],[208,480,'glasses'],[298,486,'chair'],[368,482,'ticket'],[408,488,'star'],
      // Row 7
      [60,575,'camera'],[155,570,'strip'],[248,568,'reel'],[338,572,'clap'],[395,575,'mask'],
    ].map(([x, y, type], i) => {
      const g = (children) => (
        <g key={i} transform={`translate(${x},${y})`} stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {children}
        </g>
      );
      if (type === 'reel') return g(<><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="6"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="30" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="30" cy="18" r="2.5"/></>);
      if (type === 'popcorn') return g(<><path d="M7 12 L3 36 L21 36 L17 12 Z"/><path d="M3 12 Q12 6 21 12"/><path d="M7 12 Q12 18 17 12"/><line x1="12" y1="12" x2="12" y2="36"/></>);
      if (type === 'camera') return g(<><rect x="0" y="7" width="26" height="17" rx="2"/><path d="M26 11 L36 7 L36 24 L26 20 Z"/><circle cx="9" cy="15" r="4"/></>);
      if (type === 'glasses') return g(<><path d="M2 12 L7 12 Q9 7 15 7 Q21 7 23 12 L29 12 Q31 7 37 7 Q43 7 45 12 L50 12"/><ellipse cx="15" cy="12" rx="8" ry="5.5"/><ellipse cx="37" cy="12" rx="8" ry="5.5"/></>);
      if (type === 'clap') return g(<><rect x="0" y="7" width="32" height="24" rx="2"/><line x1="0" y1="7" x2="32" y2="7"/><line x1="0" y1="15" x2="32" y2="15"/><line x1="6" y1="0" x2="3" y2="7"/><line x1="15" y1="0" x2="12" y2="7"/><line x1="24" y1="0" x2="21" y2="7"/></>);
      if (type === 'chair') return g(<><line x1="5" y1="0" x2="1" y2="36"/><line x1="23" y1="0" x2="27" y2="36"/><line x1="3" y1="12" x2="25" y2="12"/><line x1="0" y1="34" x2="28" y2="34"/><line x1="5" y1="0" x2="23" y2="0"/></>);
      if (type === 'mask') return g(<><path d="M2 9 Q13 0 24 9 Q24 26 13 30 Q2 26 2 9Z"/><path d="M6 17 Q13 21 20 17"/><ellipse cx="8" cy="11" rx="3" ry="2"/><ellipse cx="18" cy="11" rx="3" ry="2"/></>);
      if (type === 'strip') return g(<><rect x="0" y="0" width="38" height="26" rx="2"/><rect x="4" y="4" width="9" height="18"/><rect x="17" y="4" width="9" height="18"/><rect x="30" y="3" width="4" height="4"/><rect x="30" y="9" width="4" height="4"/><rect x="30" y="15" width="4" height="4"/></>);
      if (type === 'ticket') return g(<><path d="M0 9 L9 0 L40 0 L40 22 L9 22 L0 13 Z"/><line x1="14" y1="0" x2="14" y2="22" strokeDasharray="3,3"/><circle cx="7" cy="11" r="2.5"/></>);
      if (type === 'star') return g(<><polygon points="16,1 20,11 31,11 22,18 26,28 16,21 6,28 10,18 1,11 12,11"/></>);
      return null;
    })}
  </svg>
);

function SignupPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [step, setStep] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [formData, setFormData] = useState({
    email: '', password: '', confirmPassword: '', fullName: '', phone: '',
  });
  const [securityQuestions, setSecurityQuestions] = useState([
    { question: SECURITY_QUESTIONS[0], answer: '' },
    { question: SECURITY_QUESTIONS[1], answer: '' },
    { question: SECURITY_QUESTIONS[2], answer: '' },
  ]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSecurityQuestionChange = (index, field, value) => {
    const newQuestions = [...securityQuestions];
    newQuestions[index][field] = value;
    setSecurityQuestions(newQuestions);
  };

  const validateStep1 = () => {
    if (!formData.email || !formData.password || !formData.confirmPassword) {
      setToast({ type: 'error', message: 'Please fill in all fields' }); return false;
    }
    if (formData.password.length < 6) {
      setToast({ type: 'error', message: 'Password must be at least 6 characters' }); return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setToast({ type: 'error', message: 'Passwords do not match' }); return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setToast({ type: 'error', message: 'Please enter a valid email' }); return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.fullName || !formData.phone) {
      setToast({ type: 'error', message: 'Please fill in all fields' }); return false;
    }
    return true;
  };

  const validateStep3 = () => {
    for (const sq of securityQuestions) {
      if (!sq.answer.trim()) {
        setToast({ type: 'error', message: 'Please answer all security questions' }); return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await authAPI.signup({
        email: formData.email, password: formData.password,
        fullName: formData.fullName, phone: formData.phone, securityQuestions,
      });
      const { token, role, userId, email } = response.data;
      setAuth(token, { id: userId, email }, role);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({ id: userId, email }));
      setToast({ type: 'success', message: 'Account created successfully!' });
      setTimeout(() => navigate('/'), 1500);
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.message || 'Signup failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
    else if (step === 3 && validateStep3()) handleSubmit(e);
  };

  const STEP_LABELS = ['Account', 'Profile', 'Security'];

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

        /* ── Outer card ── */
        .tp-card {
          display: flex;
          width: 100%;
          max-width: 860px;
          min-height: 580px;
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
          background: #2b2d42;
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
        .tp-circle-icon { font-size: 30px; margin-bottom: 8px; line-height: 1; }
        .tp-circle-text { font-size: 15px; font-weight: 700; color: #2b2d42; line-height: 1.35; }

        /* ── Right panel ── */
        .tp-right {
          flex: 1;
          background: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 52px;
        }

        /* Logo */
        .tp-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 28px;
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
        .tp-logo-word { font-size: 15px; font-weight: 700; color: #fff; letter-spacing: -0.2px; }
        .tp-logo-word.red { color: #F84464; }

        /* ── Step indicator ── */
        .tp-steps {
          display: flex;
          align-items: center;
          gap: 0;
          margin-bottom: 26px;
          width: 100%;
        }
        .tp-step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          flex: 1;
          position: relative;
        }
        .tp-step-item:not(:last-child)::after {
          content: '';
          position: absolute;
          top: 13px;
          left: 50%;
          width: 100%;
          height: 2px;
          background: #eee;
          z-index: 0;
          transition: background 0.3s;
        }
        .tp-step-item.done:not(:last-child)::after { background: #F84464; }
        .tp-step-dot {
          width: 26px; height: 26px;
          border-radius: 50%;
          border: 2px solid #ddd;
          background: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 800;
          color: #bbb;
          position: relative; z-index: 1;
          transition: all 0.3s;
        }
        .tp-step-item.active .tp-step-dot {
          border-color: #F84464;
          background: #F84464;
          color: #fff;
        }
        .tp-step-item.done .tp-step-dot {
          border-color: #F84464;
          background: #F84464;
          color: #fff;
        }
        .tp-step-label {
          font-size: 10.5px;
          font-weight: 700;
          color: #bbb;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          transition: color 0.3s;
        }
        .tp-step-item.active .tp-step-label { color: #F84464; }
        .tp-step-item.done .tp-step-label { color: #F84464; }

        /* ── Form ── */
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
          margin-bottom: 12px;
          transition: background 0.2s, box-shadow 0.2s;
        }
        .tp-input::placeholder { color: #aaa; font-weight: 400; }
        .tp-input:focus {
          background: #eee;
          box-shadow: inset 0 0 0 1.5px #F84464;
        }

        .tp-input-wrap {
          position: relative;
          margin-bottom: 12px;
        }
        .tp-input-wrap .tp-input { margin-bottom: 0; padding-right: 44px; }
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

        .tp-hint {
          font-size: 11.5px;
          color: #aaa;
          margin-top: -8px;
          margin-bottom: 12px;
          padding-left: 2px;
        }

        /* Security Q */
        .tp-sq-scroll {
          max-height: 240px;
          overflow-y: auto;
          padding-right: 4px;
        }
        .tp-sq-scroll::-webkit-scrollbar { width: 4px; }
        .tp-sq-scroll::-webkit-scrollbar-track { background: #f4f4f4; border-radius: 4px; }
        .tp-sq-scroll::-webkit-scrollbar-thumb { background: #F84464; border-radius: 4px; }
        .tp-sq-note {
          font-size: 12px;
          color: #aaa;
          margin-bottom: 14px;
          line-height: 1.5;
        }
        .tp-sq-label {
          font-size: 12px;
          font-weight: 700;
          color: #666;
          margin-bottom: 6px;
          display: block;
        }

        /* Select */
        .tp-select {
          width: 100%;
          background: #f4f4f4;
          border: none;
          border-radius: 6px;
          padding: 11px 14px;
          font-size: 13px;
          color: #555;
          font-family: 'Nunito Sans', sans-serif;
          font-weight: 600;
          outline: none;
          margin-bottom: 8px;
          appearance: none;
          cursor: pointer;
          transition: background 0.2s, box-shadow 0.2s;
        }
        .tp-select:focus {
          background: #eee;
          box-shadow: inset 0 0 0 1.5px #F84464;
        }

        /* Buttons row */
        .tp-btn-row {
          display: flex;
          gap: 10px;
          margin-top: 16px;
        }
        .tp-btn {
          flex: 1;
          background: #F84464;
          color: #fff;
          border: none;
          border-radius: 6px;
          padding: 13px;
          font-size: 15px;
          font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background 0.18s, transform 0.15s;
        }
        .tp-btn:hover:not(:disabled) { background: #e0334f; transform: translateY(-1px); }
        .tp-btn:active:not(:disabled) { background: #cc2d47; transform: none; }
        .tp-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        .tp-btn-outline {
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
        .tp-btn-outline:hover { background: #fff0f3; }

        @keyframes spin { to { transform: rotate(360deg); } }
        .tp-spin {
          width: 15px; height: 15px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
          flex-shrink: 0;
        }

        /* Login link */
        .tp-login-row {
          text-align: center;
          font-size: 13.5px;
          color: #555;
          font-weight: 600;
          margin-top: 16px;
        }
        .tp-login-row a {
          color: #F84464;
          font-weight: 800;
          font-style: italic;
          text-decoration: none;
        }
        .tp-login-row a:hover { text-decoration: underline; }

        /* Terms */
        .tp-terms {
          font-size: 11.5px;
          color: #aaa;
          margin-top: 6px;
          text-align: center;
          line-height: 1.5;
        }
        .tp-terms a { color: #F84464; text-decoration: none; }
        .tp-terms a:hover { text-decoration: underline; }

        @media (max-width: 640px) {
          .tp-left { display: none; }
          .tp-right { padding: 32px 24px; }
        }
      `}</style>

      <div className="tp-page">
        <div className={`tp-card${mounted ? ' in' : ''}`}>

          {/* ── Left panel ── */}
          <div className="tp-left">
            <CinemaIcons />
            <div className="tp-circle">
              <div className="tp-circle-icon">🎟</div>
              <div className="tp-circle-text">Join & start<br />booking today</div>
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

            {/* Step indicator */}
            <div className="tp-steps">
              {STEP_LABELS.map((label, i) => {
                const num = i + 1;
                const cls = num < step ? 'done' : num === step ? 'active' : '';
                return (
                  <div key={i} className={`tp-step-item ${cls}`}>
                    <div className="tp-step-dot">
                      {num < step ? '✓' : num}
                    </div>
                    <span className="tp-step-label">{label}</span>
                  </div>
                );
              })}
            </div>

            {/* Form */}
            <form className="tp-form" onSubmit={handleFormSubmit}>

              {/* Step 1 */}
              {step === 1 && (
                <>
                  <input
                    type="email" name="email"
                    value={formData.email} onChange={handleChange}
                    className="tp-input" placeholder="Email Address"
                    required autoComplete="email"
                  />
                  <div className="tp-input-wrap">
                    <input
                      type={showPass ? 'text' : 'password'} name="password"
                      value={formData.password} onChange={handleChange}
                      className="tp-input" placeholder="Set Password"
                      required autoComplete="new-password"
                    />
                    <button type="button" className="tp-eye" onClick={() => setShowPass(p => !p)}>
                      {showPass ? '🙈' : '👁'}
                    </button>
                  </div>
                  <p className="tp-hint">At least 6 characters</p>
                  <div className="tp-input-wrap">
                    <input
                      type={showConfirm ? 'text' : 'password'} name="confirmPassword"
                      value={formData.confirmPassword} onChange={handleChange}
                      className="tp-input" placeholder="Confirm Password"
                      required autoComplete="new-password"
                    />
                    <button type="button" className="tp-eye" onClick={() => setShowConfirm(p => !p)}>
                      {showConfirm ? '🙈' : '👁'}
                    </button>
                  </div>
                </>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <>
                  <input
                    type="text" name="fullName"
                    value={formData.fullName} onChange={handleChange}
                    className="tp-input" placeholder="Full Name"
                    required autoComplete="name"
                  />
                  <input
                    type="tel" name="phone"
                    value={formData.phone} onChange={handleChange}
                    className="tp-input" placeholder="Phone Number"
                    required autoComplete="tel"
                  />
                </>
              )}

              {/* Step 3 */}
              {step === 3 && (
                <>
                  <p className="tp-sq-note">Answer these questions for account recovery</p>
                  <div className="tp-sq-scroll">
                    {securityQuestions.map((sq, index) => (
                      <div key={index} style={{ marginBottom: '14px' }}>
                        <select
                          className="tp-select"
                          value={sq.question}
                          onChange={(e) => handleSecurityQuestionChange(index, 'question', e.target.value)}
                        >
                          {SECURITY_QUESTIONS.map((q) => (
                            <option key={q} value={q}>{q}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={sq.answer}
                          onChange={(e) => handleSecurityQuestionChange(index, 'answer', e.target.value)}
                          className="tp-input"
                          placeholder="Your answer"
                          required
                          style={{ marginBottom: 0 }}
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="tp-btn-row">
                {step > 1 && (
                  <button type="button" className="tp-btn-outline" onClick={() => setStep(step - 1)}>
                    ← Back
                  </button>
                )}
                <button type="submit" disabled={loading} className="tp-btn">
                  {loading && <span className="tp-spin" />}
                  {loading ? 'Processing…' : step === 3 ? 'Create Account' : 'Next →'}
                </button>
              </div>
            </form>

            <p className="tp-login-row">
              Already a member? <Link to="/login">Login</Link>
            </p>
            <p className="tp-terms">
              By signing up, you agree to our <a href="#">Terms of use</a> and <a href="#">Privacy Policy</a>.
            </p>

          </div>
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}

export default SignupPage;