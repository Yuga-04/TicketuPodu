import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingsAPI } from '../utils/api';
import { useAuthStore } from '../store/authStore';
import Loading from '../components/Loading';
import Toast from '../components/Toast';

function MyBookingsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchBookings();
  }, [user?.id]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await bookingsAPI.getByUser(user.id);
      setBookings(response.data);
    } catch (error) {
      setToast({ type: 'error', message: 'Failed to load bookings. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const isUpcoming = (showDate) => new Date(showDate) > new Date();

  const getFilteredBookings = () => {
    if (filter === 'upcoming') return bookings.filter((b) => isUpcoming(b.show_date));
    if (filter === 'past') return bookings.filter((b) => !isUpcoming(b.show_date));
    return bookings;
  };

  const parseSeats = (data) => {
    try {
      return typeof data === 'string' ? JSON.parse(data) : data || [];
    } catch {
      return [];
    }
  };

  const handleDownloadTicket = (booking) => {
    const seats = parseSeats(booking.seat_ids);
    const ticketData = `
MOVIE TICKET
============
Movie: ${booking.title}
Theater: ${booking.theater_name}
Date: ${new Date(booking.show_date).toLocaleDateString()}
Time: ${booking.show_time}
Seats: ${seats.map((s) => `${s.row}${s.number}`).join(', ')}
Total Amount: $${Number(booking?.total_amount || 0).toFixed(2)}
Booking ID: ${booking.id}
Status: ${booking.booking_status}
    `.trim();

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(ticketData));
    element.setAttribute('download', `ticket-${booking.id}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading) return <Loading text="Loading your bookings..." />;

  const filteredBookings = getFilteredBookings();
  const upcomingCount = bookings.filter((b) => isUpcoming(b.show_date)).length;
  const pastCount = bookings.filter((b) => !isUpcoming(b.show_date)).length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .mb-root {
          min-height: 100vh;
          background: #f5f5f5;
          font-family: 'Nunito Sans', sans-serif;
        }

        /* ── Hero ── */
        .mb-hero {
          background: #1a1a2e;
          padding: 48px 5% 40px;
          position: relative;
          overflow: hidden;
          width: 100%;
        }
        .mb-hero::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, #F84464 0%, #ff8fa3 50%, #F84464 100%);
          background-size: 200% 100%;
          animation: mb-shimmer 2.5s linear infinite;
        }
        @keyframes mb-shimmer { to { background-position: -200% 0; } }

        .mb-hero-inner {
          width: 100%;
          position: relative;
          z-index: 2;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 24px;
        }

        .mb-hero-tag {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(248,68,100,0.15);
          border: 1px solid rgba(248,68,100,0.3);
          border-radius: 20px;
          padding: 4px 12px;
          font-size: 11px; font-weight: 800;
          color: #F84464;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 12px;
        }
        .mb-hero-title {
          font-size: 34px;
          font-weight: 800;
          color: #fff;
          line-height: 1.15;
          margin-bottom: 8px;
          letter-spacing: -0.5px;
        }
        .mb-hero-title span { color: #F84464; }
        .mb-hero-sub {
          font-size: 14px;
          color: rgba(255,255,255,0.5);
          font-weight: 600;
        }

        /* Hero stats chips */
        .mb-hero-chips {
          display: flex; gap: 12px; flex-wrap: wrap;
          align-self: flex-end;
        }
        .mb-hero-chip {
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 10px;
          padding: 10px 18px;
          text-align: center;
        }
        .mb-hero-chip-num {
          font-size: 22px; font-weight: 800; color: #F84464;
          line-height: 1;
        }
        .mb-hero-chip-label {
          font-size: 11px; font-weight: 700;
          color: rgba(255,255,255,0.45);
          text-transform: uppercase; letter-spacing: 0.07em;
          margin-top: 3px;
        }

        /* Decorative strip */
        .mb-hero-strip {
          position: absolute;
          right: 0; top: 0; bottom: 0;
          width: 260px;
          overflow: hidden;
          opacity: 0.05;
          pointer-events: none;
        }
        .mb-hero-strip svg { width: 100%; height: 100%; }

        /* ── Filter bar ── */
        .mb-filter-bar {
          background: #fff;
          border-bottom: 1px solid #ededed;
          padding: 0 5%;
          width: 100%;
        }
        .mb-filter-inner {
          display: flex;
          align-items: center;
          gap: 4px;
          height: 52px;
          overflow-x: auto;
        }
        .mb-filter-btn {
          background: none;
          border: none;
          font-family: 'Nunito Sans', sans-serif;
          font-size: 13px; font-weight: 700;
          color: #888;
          padding: 6px 16px;
          border-radius: 6px;
          cursor: pointer;
          white-space: nowrap;
          display: flex; align-items: center; gap: 7px;
          transition: color 0.15s, background 0.15s;
          position: relative;
        }
        .mb-filter-btn:hover { color: #1a1a2e; background: #f5f5f5; }
        .mb-filter-btn.active {
          color: #F84464;
          background: rgba(248,68,100,0.07);
        }
        .mb-filter-btn.active::after {
          content: '';
          position: absolute;
          bottom: -1px; left: 50%;
          transform: translateX(-50%);
          width: 28px; height: 2.5px;
          background: #F84464;
          border-radius: 2px;
        }
        .mb-filter-badge {
          background: rgba(248,68,100,0.12);
          color: #F84464;
          font-size: 10px; font-weight: 800;
          border-radius: 20px;
          padding: 2px 7px;
          line-height: 1.4;
        }
        .mb-filter-btn:not(.active) .mb-filter-badge {
          background: #f0f0f0;
          color: #999;
        }

        /* ── Main ── */
        .mb-main {
          width: 100%;
          padding: 32px 5%;
        }

        .mb-section-head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 20px;
        }
        .mb-section-title {
          font-size: 18px; font-weight: 800; color: #1a1a2e;
          display: flex; align-items: center; gap: 10px;
        }
        .mb-section-title::before {
          content: '';
          width: 4px; height: 20px;
          background: #F84464;
          border-radius: 2px;
          display: inline-block;
        }

        /* ── Booking card ── */
        .mb-list { display: flex; flex-direction: column; gap: 16px; }

        .mb-card {
          background: #fff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 10px rgba(0,0,0,0.07);
          transition: box-shadow 0.22s, transform 0.22s;
          animation: mbCardIn 0.4s cubic-bezier(.22,1,.36,1) both;
        }
        .mb-card:hover {
          box-shadow: 0 8px 28px rgba(0,0,0,0.12);
          transform: translateY(-2px);
        }
        @keyframes mbCardIn {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Ticket top strip */
        .mb-card-top {
          display: flex;
          align-items: stretch;
          min-height: 120px;
        }
        .mb-card-accent {
          width: 6px;
          flex-shrink: 0;
          background: #F84464;
        }
        .mb-card-accent.past { background: #d1d5db; }

        .mb-card-poster {
          width: 80px;
          flex-shrink: 0;
          background: #1a1a2e;
          display: flex; align-items: center; justify-content: center;
        }
        .mb-card-poster-icon {
          width: 44px; height: 44px;
          background: rgba(248,68,100,0.15);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
        }

        .mb-card-info {
          flex: 1;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 0;
          flex-wrap: wrap;
        }

        .mb-info-grid {
          flex: 1;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
          gap: 14px 24px;
        }

        .mb-info-cell {}
        .mb-info-label {
          font-size: 10.5px; font-weight: 800;
          color: #bbb;
          text-transform: uppercase; letter-spacing: 0.07em;
          margin-bottom: 4px;
        }
        .mb-info-value {
          font-size: 14px; font-weight: 800;
          color: #1a1a2e;
          line-height: 1.3;
        }
        .mb-info-value.accent { color: #F84464; font-size: 20px; }

        /* Status badge */
        .mb-status {
          display: inline-flex; align-items: center; gap: 5px;
          border-radius: 20px;
          padding: 4px 12px;
          font-size: 11px; font-weight: 800;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          margin-top: 6px;
        }
        .mb-status.upcoming {
          background: rgba(248,68,100,0.1);
          color: #F84464;
          border: 1px solid rgba(248,68,100,0.25);
        }
        .mb-status.past {
          background: #f0f0f0;
          color: #999;
          border: 1px solid #e5e5e5;
        }
        .mb-status-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: currentColor;
          animation: mb-pulse 1.8s infinite;
        }
        .mb-status.past .mb-status-dot { animation: none; }
        @keyframes mb-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        /* Ticket tear divider */
        .mb-card-divider {
          position: relative;
          display: flex;
          align-items: center;
          padding: 0 20px 0 86px;
        }
        .mb-card-divider::before {
          content: '';
          flex: 1;
          border-top: 2px dashed #ededed;
        }
        .mb-card-divider-circle-l {
          position: absolute;
          left: 80px;
          width: 16px; height: 16px;
          background: #f5f5f5;
          border-radius: 50%;
          transform: translateX(-50%);
          border: 2px solid #ededed;
        }
        .mb-card-divider-circle-r {
          position: absolute;
          right: 0;
          width: 16px; height: 16px;
          background: #f5f5f5;
          border-radius: 50%;
          transform: translateX(50%);
          border: 2px solid #ededed;
        }

        /* Actions */
        .mb-card-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 20px 16px 86px;
          flex-wrap: wrap;
        }
        .mb-action-btn {
          border: none;
          border-radius: 6px;
          padding: 9px 18px;
          font-size: 12.5px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          display: flex; align-items: center; gap: 6px;
          transition: background 0.15s, transform 0.15s, box-shadow 0.15s;
          letter-spacing: 0.03em;
        }
        .mb-action-btn:hover { transform: translateY(-1px); }
        .mb-action-btn:active { transform: none; }
        .mb-action-btn.primary {
          background: #F84464;
          color: #fff;
          box-shadow: 0 2px 8px rgba(248,68,100,0.25);
        }
        .mb-action-btn.primary:hover { background: #e0334f; box-shadow: 0 4px 14px rgba(248,68,100,0.35); }
        .mb-action-btn.secondary {
          background: #f5f5f5;
          color: #555;
          border: 1.5px solid #e5e5e5;
        }
        .mb-action-btn.secondary:hover { background: #efefef; }

        .mb-booking-id {
          margin-left: auto;
          font-size: 11px; font-weight: 700;
          color: #ccc;
          font-family: monospace;
          letter-spacing: 0.04em;
        }

        /* Seats pills */
        .mb-seats {
          display: flex; flex-wrap: wrap; gap: 5px;
          margin-top: 2px;
        }
        .mb-seat-pill {
          background: rgba(248,68,100,0.08);
          color: #F84464;
          border-radius: 4px;
          padding: 2px 7px;
          font-size: 11px; font-weight: 800;
          letter-spacing: 0.04em;
        }
        .mb-seat-pill.past {
          background: #f0f0f0;
          color: #999;
        }

        /* ── Empty state ── */
        .mb-empty {
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 72px 24px; text-align: center;
        }
        .mb-empty-icon {
          width: 90px; height: 90px;
          background: rgba(248,68,100,0.07);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 40px; margin-bottom: 20px;
        }
        .mb-empty-title { font-size: 22px; font-weight: 800; color: #1a1a2e; margin-bottom: 8px; }
        .mb-empty-sub { font-size: 14px; color: #aaa; font-weight: 600; margin-bottom: 28px; }
        .mb-empty-btn {
          background: #F84464;
          color: #fff;
          border: none;
          border-radius: 8px;
          padding: 12px 28px;
          font-size: 14px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          transition: background 0.18s, transform 0.15s;
          display: flex; align-items: center; gap: 8px;
        }
        .mb-empty-btn:hover { background: #e0334f; transform: translateY(-1px); }

        @media (max-width: 640px) {
          .mb-hero { padding: 36px 16px 32px; }
          .mb-hero-title { font-size: 24px; }
          .mb-main { padding: 20px 16px; }
          .mb-filter-bar { padding: 0 16px; }
          .mb-card-info { padding: 14px; }
          .mb-card-actions { padding: 12px 14px 14px; }
          .mb-card-divider { padding-left: 14px; }
          .mb-card-divider-circle-l { left: 8px; }
          .mb-hero-chips { display: none; }
          .mb-booking-id { display: none; }
          .mb-card-poster { width: 56px; }
          .mb-info-grid { grid-template-columns: 1fr 1fr; }
        }
      `}</style>

      <div className="mb-root">

        {/* ── Hero ── */}
        <div className="mb-hero">
          <div className="mb-hero-strip">
            <svg viewBox="0 0 280 400" xmlns="http://www.w3.org/2000/svg">
              <g stroke="#fff" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <g transform="translate(20,20)"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="6"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="30" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="30" cy="18" r="2.5"/></g>
                <g transform="translate(100,14)"><path d="M7 12 L3 36 L21 36 L17 12 Z"/><path d="M3 12 Q12 6 21 12"/><line x1="12" y1="12" x2="12" y2="36"/></g>
                <g transform="translate(180,20)"><rect x="0" y="7" width="26" height="17" rx="2"/><path d="M26 11 L36 7 L36 24 L26 20 Z"/></g>
                <g transform="translate(10,100)"><rect x="0" y="7" width="32" height="24" rx="2"/><line x1="0" y1="15" x2="32" y2="15"/><line x1="6" y1="0" x2="3" y2="7"/><line x1="15" y1="0" x2="12" y2="7"/><line x1="24" y1="0" x2="21" y2="7"/></g>
                <g transform="translate(100,96)"><path d="M0 9 L9 0 L40 0 L40 22 L9 22 L0 13 Z"/><line x1="14" y1="0" x2="14" y2="22" strokeDasharray="3,3"/></g>
                <g transform="translate(190,104)"><polygon points="16,1 20,11 31,11 22,18 26,28 16,21 6,28 10,18 1,11 12,11"/></g>
                <g transform="translate(20,280)"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="6"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="30" r="2.5"/></g>
                <g transform="translate(130,356)"><path d="M0 9 L9 0 L40 0 L40 22 L9 22 L0 13 Z"/><line x1="14" y1="0" x2="14" y2="22" strokeDasharray="3,3"/></g>
              </g>
            </svg>
          </div>
          <div className="mb-hero-inner">
            <div>
              <div className="mb-hero-tag">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
                  <circle cx="6" cy="6" r="6"/>
                </svg>
                My Account
              </div>
              <h1 className="mb-hero-title">
                My <span>Bookings</span>
              </h1>
              <p className="mb-hero-sub">View and manage all your movie ticket bookings</p>
            </div>
            <div className="mb-hero-chips">
              <div className="mb-hero-chip">
                <div className="mb-hero-chip-num">{bookings.length}</div>
                <div className="mb-hero-chip-label">Total</div>
              </div>
              <div className="mb-hero-chip">
                <div className="mb-hero-chip-num">{upcomingCount}</div>
                <div className="mb-hero-chip-label">Upcoming</div>
              </div>
              <div className="mb-hero-chip">
                <div className="mb-hero-chip-num">{pastCount}</div>
                <div className="mb-hero-chip-label">Watched</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Filter bar ── */}
        <div className="mb-filter-bar">
          <div className="mb-filter-inner">
            {[
              { value: 'all', label: 'All Bookings', count: bookings.length },
              { value: 'upcoming', label: 'Upcoming', count: upcomingCount },
              { value: 'past', label: 'Past', count: pastCount },
            ].map((tab) => (
              <button
                key={tab.value}
                className={`mb-filter-btn${filter === tab.value ? ' active' : ''}`}
                onClick={() => setFilter(tab.value)}
              >
                {tab.label}
                <span className="mb-filter-badge">{tab.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Main ── */}
        <div className="mb-main">
          <div className="mb-section-head">
            <div className="mb-section-title">
              {filter === 'all' ? 'All Bookings' : filter === 'upcoming' ? 'Upcoming Shows' : 'Past Shows'}
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="mb-empty">
              <div className="mb-empty-icon">🎭</div>
              <div className="mb-empty-title">No bookings found</div>
              <div className="mb-empty-sub">
                {filter === 'all'
                  ? "You haven't booked any tickets yet."
                  : `You have no ${filter} bookings.`}
              </div>
              <button className="mb-empty-btn" onClick={() => navigate('/')}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                  stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <rect x="2" y="3" width="12" height="10" rx="1"/>
                  <path d="M7 7l3 2-3 2V7z"/>
                </svg>
                Browse Movies
              </button>
            </div>
          ) : (
            <div className="mb-list">
              {filteredBookings.map((booking, idx) => {
                const upcoming = isUpcoming(booking.show_date);
                const seats = parseSeats(booking.seat_ids);
                const showDate = new Date(booking.show_date);

                return (
                  <div
                    key={booking.id}
                    className="mb-card"
                    style={{ animationDelay: `${idx * 0.06}s` }}
                  >
                    {/* Top section */}
                    <div className="mb-card-top">
                      <div className={`mb-card-accent${upcoming ? '' : ' past'}`} />
                      <div className="mb-card-poster">
                        <div className="mb-card-poster-icon">
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                            stroke="#F84464" strokeWidth="1.8" strokeLinecap="round">
                            <rect x="2" y="3" width="20" height="18" rx="2"/>
                            <path d="M10 8l6 4-6 4V8z"/>
                          </svg>
                        </div>
                      </div>
                      <div className="mb-card-info">
                        <div className="mb-info-grid">
                          {/* Movie */}
                          <div className="mb-info-cell" style={{ gridColumn: 'span 2' }}>
                            <div className="mb-info-label">Movie</div>
                            <div className="mb-info-value" style={{ fontSize: '16px' }}>{booking.title}</div>
                            <div style={{ marginTop: '6px' }}>
                              <span className={`mb-status${upcoming ? ' upcoming' : ' past'}`}>
                                <span className="mb-status-dot" />
                                {upcoming ? 'Upcoming' : 'Completed'}
                              </span>
                            </div>
                          </div>

                          {/* Theater */}
                          <div className="mb-info-cell">
                            <div className="mb-info-label">
                              <svg width="10" height="10" viewBox="0 0 12 12" fill="none"
                                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                                style={{ marginRight: 4, verticalAlign: 'middle' }}>
                                <path d="M6 1C4.3 1 3 2.3 3 4c0 2.5 3 6 3 6s3-3.5 3-6c0-1.7-1.3-3-3-3z"/>
                                <circle cx="6" cy="4" r="1"/>
                              </svg>
                              Theater
                            </div>
                            <div className="mb-info-value">{booking.theater_name}</div>
                          </div>

                          {/* Date & Time */}
                          <div className="mb-info-cell">
                            <div className="mb-info-label">
                              <svg width="10" height="10" viewBox="0 0 12 12" fill="none"
                                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                                style={{ marginRight: 4, verticalAlign: 'middle' }}>
                                <circle cx="6" cy="6" r="5"/><path d="M6 3v3l2 1.5"/>
                              </svg>
                              Show Time
                            </div>
                            <div className="mb-info-value">
                              {showDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                            <div style={{ fontSize: '12px', color: '#888', fontWeight: 700, marginTop: 2 }}>
                              {booking.show_time}
                            </div>
                          </div>

                          {/* Seats */}
                          <div className="mb-info-cell">
                            <div className="mb-info-label">Seats</div>
                            <div className="mb-seats">
                              {seats.map((s, i) => (
                                <span key={i} className={`mb-seat-pill${upcoming ? '' : ' past'}`}>
                                  {s.row}{s.number}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Amount */}
                          <div className="mb-info-cell">
                            <div className="mb-info-label">Amount Paid</div>
                            <div className="mb-info-value accent">
                              ₹{Number(booking?.total_amount || 0).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Ticket tear */}
                    <div className="mb-card-divider">
                      <div className="mb-card-divider-circle-l" />
                      <div className="mb-card-divider-circle-r" />
                    </div>

                    {/* Actions */}
                    <div className="mb-card-actions">
                      <button
                        className="mb-action-btn primary"
                        onClick={() => handleDownloadTicket(booking)}
                      >
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
                          stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                          <path d="M8 2v8M5 7l3 3 3-3M2 13h12"/>
                        </svg>
                        Download Ticket
                      </button>
                      <button
                        className="mb-action-btn secondary"
                        onClick={() => alert(`Booking ID: ${booking.id}`)}
                      >
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
                          stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                          <circle cx="8" cy="8" r="6"/>
                          <path d="M8 7v4M8 5.5v.5"/>
                        </svg>
                        View Details
                      </button>
                      <span className="mb-booking-id">#{String(booking.id).padStart(6, '0')}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}

export default MyBookingsPage;