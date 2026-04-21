import { useParams, useNavigate } from 'react-router-dom';

function BookingConfirmationPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .bc-root {
          min-height: 100vh;
          background: #f5f5f5;
          font-family: 'Nunito Sans', sans-serif;
          display: flex; flex-direction: column;
        }

        /* ── Top shimmer bar ── */
        .bc-topbar {
          height: 4px;
          background: linear-gradient(90deg, #F84464 0%, #ff8fa3 50%, #F84464 100%);
          background-size: 200% 100%;
          animation: bc-shimmer 2.5s linear infinite;
          flex-shrink: 0;
        }
        @keyframes bc-shimmer { to { background-position: -200% 0; } }

        .bc-body {
          flex: 1;
          display: flex; align-items: center; justify-content: center;
          padding: 40px 16px;
        }

        .bc-card {
          width: 100%;
          max-width: 480px;
          background: #fff;
          border-radius: 16px;
          box-shadow: 0 4px 32px rgba(0,0,0,0.1);
          overflow: hidden;
          animation: bcIn 0.5s cubic-bezier(.22,1,.36,1) both;
        }
        @keyframes bcIn {
          from { opacity: 0; transform: translateY(24px) scale(0.97); }
          to   { opacity: 1; transform: none; }
        }

        /* ── Card header ── */
        .bc-card-head {
          background: #1a1a2e;
          padding: 36px 32px 32px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .bc-card-head::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0; height: 3px;
          background: linear-gradient(90deg, #F84464 0%, #ff8fa3 50%, #F84464 100%);
          background-size: 200% 100%;
          animation: bc-shimmer 2.5s linear infinite;
        }

        /* Decorative circles */
        .bc-head-deco {
          position: absolute; top: -40px; right: -40px;
          width: 140px; height: 140px;
          border-radius: 50%;
          background: rgba(248,68,100,0.06);
        }
        .bc-head-deco2 {
          position: absolute; bottom: -30px; left: -30px;
          width: 100px; height: 100px;
          border-radius: 50%;
          background: rgba(248,68,100,0.04);
        }

        .bc-success-ring {
          width: 80px; height: 80px;
          background: rgba(34,197,94,0.1);
          border: 3px solid rgba(34,197,94,0.3);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 16px;
          position: relative; z-index: 2;
          animation: bcRing 0.6s cubic-bezier(.22,1,.36,1) 0.2s both;
        }
        @keyframes bcRing {
          from { transform: scale(0.5); opacity: 0; }
          to   { transform: scale(1); opacity: 1; }
        }
        .bc-success-ring svg { animation: bcCheck 0.4s ease 0.5s both; }
        @keyframes bcCheck {
          from { stroke-dashoffset: 40; opacity: 0; }
          to   { stroke-dashoffset: 0; opacity: 1; }
        }

        .bc-head-title {
          font-size: 24px; font-weight: 800; color: #fff;
          margin-bottom: 6px;
          position: relative; z-index: 2;
        }
        .bc-head-sub {
          font-size: 13px; font-weight: 600;
          color: rgba(255,255,255,0.5);
          position: relative; z-index: 2;
        }

        /* ── Ticket stub ── */
        .bc-ticket {
          position: relative;
          margin: 0 24px;
        }
        .bc-ticket-notch {
          display: flex; align-items: center;
        }
        .bc-ticket-notch-circle {
          width: 20px; height: 20px;
          background: #f5f5f5;
          border-radius: 50%;
          border: 1px solid #ececec;
          flex-shrink: 0;
        }
        .bc-ticket-notch-line {
          flex: 1;
          border-top: 2px dashed #ebebeb;
          margin: 0 4px;
        }

        /* Booking ID box */
        .bc-booking-id-wrap {
          padding: 20px 0 0;
          text-align: center;
        }
        .bc-booking-id-label {
          font-size: 10.5px; font-weight: 800;
          color: #bbb; text-transform: uppercase; letter-spacing: 0.1em;
          margin-bottom: 6px;
        }
        .bc-booking-id {
          font-size: 28px; font-weight: 800;
          color: #1a1a2e;
          font-family: monospace;
          letter-spacing: 0.04em;
          background: #f9f9f9;
          border: 1.5px dashed #e5e5e5;
          border-radius: 8px;
          padding: 12px 20px;
          display: inline-block;
        }
        .bc-booking-id span { color: #F84464; }

        /* ── Info section ── */
        .bc-info {
          padding: 20px 24px;
        }

        .bc-email-notice {
          background: rgba(34,197,94,0.06);
          border: 1px solid rgba(34,197,94,0.2);
          border-radius: 8px;
          padding: 12px 14px;
          display: flex; align-items: flex-start; gap: 10px;
          margin-bottom: 20px;
          font-size: 12.5px; font-weight: 700;
          color: #15803d; line-height: 1.5;
        }
        .bc-email-notice-icon { flex-shrink: 0; margin-top: 1px; }

        /* Tips */
        .bc-tips {
          background: #f9f9f9;
          border-radius: 10px;
          padding: 16px;
          margin-bottom: 24px;
        }
        .bc-tips-title {
          font-size: 12px; font-weight: 800;
          color: #1a1a2e; text-transform: uppercase; letter-spacing: 0.07em;
          margin-bottom: 10px;
          display: flex; align-items: center; gap: 6px;
        }
        .bc-tip {
          display: flex; align-items: flex-start; gap: 8px;
          font-size: 12.5px; font-weight: 700; color: #777;
          margin-bottom: 7px; line-height: 1.45;
        }
        .bc-tip:last-child { margin-bottom: 0; }
        .bc-tip-dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: #F84464; flex-shrink: 0; margin-top: 5px;
        }

        /* Buttons */
        .bc-btns { display: flex; flex-direction: column; gap: 10px; }

        .bc-btn-primary {
          width: 100%;
          background: #F84464; color: #fff; border: none;
          border-radius: 8px; padding: 13px;
          font-size: 14px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: background 0.18s, transform 0.15s;
          box-shadow: 0 3px 12px rgba(248,68,100,0.28);
        }
        .bc-btn-primary:hover { background: #e0334f; transform: translateY(-1px); }

        .bc-btn-secondary {
          width: 100%;
          background: transparent;
          border: 1.5px solid #e5e5e5; color: #666;
          border-radius: 8px; padding: 11px;
          font-size: 13px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: background 0.15s, border-color 0.15s;
        }
        .bc-btn-secondary:hover { background: #f9f9f9; border-color: #ddd; }

        @media (max-width: 500px) {
          .bc-card-head { padding: 28px 20px 24px; }
          .bc-info { padding: 16px; }
          .bc-ticket { margin: 0 16px; }
          .bc-booking-id { font-size: 22px; }
        }
      `}</style>

      <div className="bc-root">
        <div className="bc-topbar" />

        <div className="bc-body">
          <div className="bc-card">

            {/* Header */}
            <div className="bc-card-head">
              <div className="bc-head-deco" />
              <div className="bc-head-deco2" />
              <div className="bc-success-ring">
                <svg width="36" height="36" viewBox="0 0 40 40" fill="none"
                  stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray="40" strokeDashoffset="40"
                  style={{ animation: 'bcCheck 0.5s ease 0.5s forwards' }}>
                  <path d="M8 20l8 8 16-14"/>
                </svg>
              </div>
              <div className="bc-head-title">Booking Confirmed!</div>
              <div className="bc-head-sub">Your tickets have been successfully booked</div>
            </div>

            {/* Ticket tear */}
            <div className="bc-ticket">
              <div className="bc-ticket-notch">
                <div className="bc-ticket-notch-circle" style={{ marginLeft: -10 }} />
                <div className="bc-ticket-notch-line" />
                <div className="bc-ticket-notch-circle" style={{ marginRight: -10 }} />
              </div>
              <div className="bc-booking-id-wrap">
                <div className="bc-booking-id-label">Booking ID</div>
                <div className="bc-booking-id">
                  <span>#</span>{String(bookingId).padStart(6, '0')}
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="bc-info">
              <div className="bc-email-notice">
                <div className="bc-email-notice-icon">
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <rect x="1" y="3" width="14" height="10" rx="1"/>
                    <path d="M1 3l7 6 7-6"/>
                  </svg>
                </div>
                A confirmation email has been sent to your registered email address with your ticket details.
              </div>

              <div className="bc-tips">
                <div className="bc-tips-title">
                  <svg width="12" height="12" viewBox="0 0 14 14" fill="none"
                    stroke="#F84464" strokeWidth="2" strokeLinecap="round">
                    <circle cx="7" cy="7" r="6"/>
                    <line x1="7" y1="5" x2="7" y2="8"/>
                    <circle cx="7" cy="10" r=".5" fill="#F84464"/>
                  </svg>
                  Things to remember
                </div>
                {[
                  'Save your booking ID for future reference',
                  'Arrive 15 minutes before the show time',
                  'Carry a valid ID for verification at the counter',
                  'Download or print your ticket from My Bookings',
                ].map((tip, i) => (
                  <div key={i} className="bc-tip">
                    <div className="bc-tip-dot" />
                    {tip}
                  </div>
                ))}
              </div>

              <div className="bc-btns">
                <button className="bc-btn-primary" onClick={() => navigate('/my-bookings')}>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M1 5L5 1h10v14H1V5z"/>
                    <path d="M1 5h4V1"/>
                    <line x1="4" y1="8" x2="12" y2="8"/>
                    <line x1="4" y1="11" x2="9" y2="11"/>
                  </svg>
                  View My Bookings
                </button>
                <button className="bc-btn-secondary" onClick={() => navigate('/')}>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <rect x="2" y="3" width="12" height="10" rx="1"/>
                    <path d="M7 7l3 2-3 2V7z"/>
                  </svg>
                  Browse More Movies
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default BookingConfirmationPage;