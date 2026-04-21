import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI, moviesAPI } from '../utils/api';
import { useAuthStore } from '../store/authStore';
import Loading from '../components/Loading';
import Toast from '../components/Toast';

function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [activeTab, setActiveTab] = useState('bookings');
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const [newMovie, setNewMovie] = useState({
    title: '', description: '', genre: '',
    duration: '', rating: '', posterUrl: '',
  });
  const [newShow, setNewShow] = useState({
    movieId: '', showTime: '', showDate: '',
    theaterName: '', totalSeats: '80', price: '',
  });

  useEffect(() => { loadDashboardData(); }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [showsRes, bookingsRes, moviesRes] = await Promise.all([
        adminAPI.getShows(),
        adminAPI.getBookings(),
        adminAPI.getMovies(),
      ]);
      setShows(showsRes.data);
      setBookings(bookingsRes.data);
      setMovies(moviesRes.data);
    } catch {
      setToast({ type: 'error', message: 'Failed to load dashboard data' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddMovie = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      await adminAPI.addMovie(newMovie);
      setToast({ type: 'success', message: 'Movie added successfully!' });
      setNewMovie({ title: '', description: '', genre: '', duration: '', rating: '', posterUrl: '' });
      loadDashboardData();
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.message || 'Failed to add movie' });
    } finally {
      setFormLoading(false);
    }
  };

  const handleAddShow = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      await adminAPI.addShow({
        ...newShow,
        movieId: parseInt(newShow.movieId),
        totalSeats: parseInt(newShow.totalSeats),
        price: parseFloat(newShow.price),
      });
      setToast({ type: 'success', message: 'Show added successfully!' });
      setNewShow({ movieId: '', showTime: '', showDate: '', theaterName: '', totalSeats: '80', price: '' });
      loadDashboardData();
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.message || 'Failed to add show' });
    } finally {
      setFormLoading(false);
    }
  };

  const parseSeats = (data) => {
    try { return typeof data === 'string' ? JSON.parse(data) : data || []; }
    catch { return []; }
  };

  if (loading) return <Loading text="Loading admin dashboard..." />;

  const tabs = [
    {
      id: 'bookings', label: 'Bookings', count: bookings.length,
      icon: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 5L5 1h10v14H1V5z"/><path d="M1 5h4V1"/><line x1="4" y1="8" x2="12" y2="8"/><line x1="4" y1="11" x2="9" y2="11"/></svg>
    },
    {
      id: 'shows', label: 'Shows', count: shows.length,
      icon: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="2" y="3" width="12" height="10" rx="1"/><path d="M7 7l3 2-3 2V7z"/></svg>
    },
    {
      id: 'add-movie', label: 'Add Movie', count: null,
      icon: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="8" cy="8" r="6"/><line x1="8" y1="5" x2="8" y2="11"/><line x1="5" y1="8" x2="11" y2="8"/></svg>
    },
    {
      id: 'add-show', label: 'Add Show', count: null,
      icon: <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="8" cy="8" r="6"/><line x1="8" y1="5" x2="8" y2="11"/><line x1="5" y1="8" x2="11" y2="8"/></svg>
    },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .ad-root {
          min-height: 100vh;
          background: #f5f5f5;
          font-family: 'Nunito Sans', sans-serif;
        }

        /* ── Hero ── */
        .ad-hero {
          background: #1a1a2e;
          padding: 40px 5% 0;
          position: relative;
          overflow: hidden;
          width: 100%;
        }
        .ad-hero-strip {
          position: absolute; right: 0; top: 0; bottom: 0;
          width: 260px; overflow: hidden; opacity: 0.05; pointer-events: none;
        }
        .ad-hero-strip svg { width: 100%; height: 100%; }

        .ad-hero-top {
          display: flex; align-items: flex-start;
          justify-content: space-between; flex-wrap: wrap;
          gap: 20px; margin-bottom: 28px;
        }
        .ad-hero-tag {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(248,68,100,0.15);
          border: 1px solid rgba(248,68,100,0.3);
          border-radius: 20px; padding: 4px 12px;
          font-size: 11px; font-weight: 800;
          color: #F84464; letter-spacing: 0.1em;
          text-transform: uppercase; margin-bottom: 12px;
        }
        .ad-hero-title {
          font-size: 32px; font-weight: 800; color: #fff;
          letter-spacing: -0.5px; margin-bottom: 6px;
        }
        .ad-hero-title span { color: #F84464; }
        .ad-hero-sub {
          font-size: 13.5px; color: rgba(255,255,255,0.45); font-weight: 600;
        }

        /* Stat chips */
        .ad-hero-chips {
          display: flex; gap: 12px; flex-wrap: wrap; align-self: center;
        }
        .ad-hero-chip {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px; padding: 10px 18px; text-align: center;
        }
        .ad-chip-num { font-size: 22px; font-weight: 800; color: #F84464; line-height: 1; }
        .ad-chip-label {
          font-size: 10.5px; font-weight: 700;
          color: rgba(255,255,255,0.4);
          text-transform: uppercase; letter-spacing: 0.07em; margin-top: 3px;
        }

        /* ── Tab bar ── */
        .ad-tabs {
          display: flex; gap: 2px;
          overflow-x: auto;
          position: relative; z-index: 2;
        }
        .ad-tab {
          background: none; border: none;
          font-family: 'Nunito Sans', sans-serif;
          font-size: 13px; font-weight: 700;
          color: rgba(255,255,255,0.45);
          padding: 12px 18px;
          border-radius: 8px 8px 0 0;
          cursor: pointer; white-space: nowrap;
          display: flex; align-items: center; gap: 7px;
          transition: color 0.15s, background 0.15s;
          position: relative;
        }
        .ad-tab:hover { color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.05); }
        .ad-tab.active {
          background: #f5f5f5;
          color: #1a1a2e;
        }
        .ad-tab.active::after {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: #F84464;
          border-radius: 8px 8px 0 0;
        }
        .ad-tab-badge {
          font-size: 10px; font-weight: 800;
          border-radius: 20px; padding: 2px 7px;
          background: rgba(248,68,100,0.15);
          color: #F84464; line-height: 1.4;
        }
        .ad-tab.active .ad-tab-badge {
          background: rgba(248,68,100,0.1);
          color: #F84464;
        }
        .ad-tab:not(.active) .ad-tab-badge {
          background: rgba(255,255,255,0.08);
          color: rgba(255,255,255,0.4);
        }

        /* ── Main ── */
        .ad-main {
          width: 100%; padding: 28px 5%;
        }

        .ad-section-head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 22px;
        }
        .ad-section-title {
          font-size: 18px; font-weight: 800; color: #1a1a2e;
          display: flex; align-items: center; gap: 10px;
        }
        .ad-section-title::before {
          content: ''; width: 4px; height: 20px;
          background: #F84464; border-radius: 2px; display: inline-block;
        }

        /* ── Bookings table ── */
        .ad-table-wrap {
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.07);
          overflow: hidden;
        }
        .ad-table {
          width: 100%; border-collapse: collapse;
          font-size: 13px;
        }
        .ad-table thead tr {
          background: #1a1a2e;
        }
        .ad-table thead th {
          padding: 14px 16px;
          text-align: left;
          font-size: 11px; font-weight: 800;
          color: rgba(255,255,255,0.6);
          text-transform: uppercase; letter-spacing: 0.07em;
          white-space: nowrap;
        }
        .ad-table thead th:first-child { border-radius: 0; }
        .ad-table tbody tr {
          border-bottom: 1px solid #f0f0f0;
          transition: background 0.12s;
        }
        .ad-table tbody tr:last-child { border-bottom: none; }
        .ad-table tbody tr:hover { background: #fafafa; }
        .ad-table td {
          padding: 14px 16px;
          color: #444; font-weight: 700;
          vertical-align: middle;
        }
        .ad-table-id {
          font-family: monospace; font-size: 12px;
          color: #888; font-weight: 700;
        }
        .ad-table-amount { color: #F84464; font-size: 14px; font-weight: 800; }
        .ad-status-badge {
          display: inline-flex; align-items: center; gap: 5px;
          background: rgba(34,197,94,0.1);
          border: 1px solid rgba(34,197,94,0.25);
          color: #15803d;
          border-radius: 20px; padding: 3px 10px;
          font-size: 10.5px; font-weight: 800;
          text-transform: uppercase; letter-spacing: 0.05em;
        }
        .ad-status-dot {
          width: 5px; height: 5px; border-radius: 50%; background: #22c55e;
        }
        .ad-seat-pill {
          display: inline-block;
          background: rgba(248,68,100,0.08);
          color: #F84464; border-radius: 4px;
          padding: 2px 6px; font-size: 11px; font-weight: 800;
          margin: 1px;
        }

        /* Empty */
        .ad-empty {
          background: #fff; border-radius: 14px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 60px 24px; text-align: center;
        }
        .ad-empty-icon { font-size: 40px; margin-bottom: 14px; }
        .ad-empty-title { font-size: 18px; font-weight: 800; color: #1a1a2e; margin-bottom: 6px; }
        .ad-empty-sub { font-size: 13px; color: #aaa; font-weight: 600; }

        /* ── Shows grid ── */
        .ad-shows-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 16px;
        }
        .ad-show-card {
          background: #fff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 10px rgba(0,0,0,0.07);
          transition: box-shadow 0.2s, transform 0.2s;
          animation: adCardIn 0.4s cubic-bezier(.22,1,.36,1) both;
        }
        .ad-show-card:hover {
          box-shadow: 0 8px 28px rgba(0,0,0,0.11);
          transform: translateY(-2px);
        }
        @keyframes adCardIn {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .ad-show-card-top {
          display: flex;
        }
        .ad-show-accent { width: 5px; background: #F84464; flex-shrink: 0; }
        .ad-show-body { flex: 1; padding: 16px; }
        .ad-show-title {
          font-size: 15px; font-weight: 800; color: #1a1a2e;
          margin-bottom: 12px; line-height: 1.3;
        }
        .ad-show-row {
          display: flex; align-items: center; gap: 7px;
          font-size: 12.5px; font-weight: 700; color: #666;
          margin-bottom: 7px;
        }
        .ad-show-row:last-child { margin-bottom: 0; }
        .ad-show-row svg { color: #bbb; flex-shrink: 0; }
        .ad-show-divider { height: 1px; background: #f0f0f0; margin: 12px 0; }
        .ad-show-footer {
          display: flex; align-items: center; justify-content: space-between;
        }
        .ad-show-avail {
          font-size: 12px; font-weight: 800; color: #22c55e;
          display: flex; align-items: center; gap: 5px;
        }
        .ad-show-avail.low { color: #f59e0b; }
        .ad-show-avail.none { color: #ef4444; }
        .ad-show-avail-dot {
          width: 6px; height: 6px; border-radius: 50%; background: currentColor;
        }
        .ad-show-price { font-size: 16px; font-weight: 800; color: #F84464; }

        /* ── Forms ── */
        .ad-form-wrap {
          max-width: 680px;
        }
        .ad-form-card {
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.07);
          overflow: hidden;
        }
        .ad-form-head {
          background: #1a1a2e;
          padding: 20px 24px;
          position: relative;
        }
        .ad-form-head::after {
          content: '';
          position: absolute; bottom: 0; left: 0; right: 0; height: 3px;
          background: linear-gradient(90deg, #F84464 0%, #ff8fa3 50%, #F84464 100%);
          background-size: 200% 100%;
          animation: ad-shimmer 2.5s linear infinite;
        }
        @keyframes ad-shimmer { to { background-position: -200% 0; } }
        .ad-form-head-title {
          font-size: 16px; font-weight: 800; color: #fff;
          display: flex; align-items: center; gap: 9px;
        }
        .ad-form-head-sub {
          font-size: 12px; font-weight: 600;
          color: rgba(255,255,255,0.4); margin-top: 4px;
        }
        .ad-form-body { padding: 24px; }

        .ad-field { margin-bottom: 18px; }
        .ad-field:last-child { margin-bottom: 0; }
        .ad-field-grid { display: grid; gap: 16px; margin-bottom: 18px; }
        .ad-field-grid.cols2 { grid-template-columns: 1fr 1fr; }

        .ad-label {
          display: block;
          font-size: 11.5px; font-weight: 800;
          color: #888; text-transform: uppercase; letter-spacing: 0.07em;
          margin-bottom: 7px;
        }
        .ad-input {
          width: 100%;
          border: 1.5px solid #e5e5e5;
          border-radius: 8px;
          padding: 11px 14px;
          font-size: 13.5px; font-weight: 700;
          color: #1a1a2e;
          font-family: 'Nunito Sans', sans-serif;
          outline: none;
          background: #fafafa;
          transition: border-color 0.18s, background 0.18s, box-shadow 0.18s;
          appearance: none;
        }
        .ad-input::placeholder { color: #ccc; font-weight: 600; }
        .ad-input:focus {
          border-color: #F84464;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(248,68,100,0.08);
        }
        .ad-input:hover:not(:focus) { border-color: #d0d0d0; }
        textarea.ad-input { min-height: 100px; resize: vertical; line-height: 1.6; }
        select.ad-input { cursor: pointer; }

        .ad-submit-btn {
          width: 100%;
          background: #F84464; color: #fff; border: none;
          border-radius: 8px; padding: 13px;
          font-size: 14px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer; margin-top: 8px;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: background 0.18s, transform 0.15s;
          box-shadow: 0 3px 12px rgba(248,68,100,0.28);
        }
        .ad-submit-btn:hover:not(:disabled) { background: #e0334f; transform: translateY(-1px); }
        .ad-submit-btn:disabled { background: #e5e5e5; color: #aaa; cursor: not-allowed; box-shadow: none; transform: none; }

        @media (max-width: 640px) {
          .ad-hero { padding: 28px 16px 0; }
          .ad-hero-title { font-size: 24px; }
          .ad-hero-chips { display: none; }
          .ad-main { padding: 20px 16px; }
          .ad-field-grid.cols2 { grid-template-columns: 1fr; }
          .ad-shows-grid { grid-template-columns: 1fr; }
          .ad-table { font-size: 12px; }
          .ad-table td, .ad-table th { padding: 10px 12px; }
        }
      `}</style>

      <div className="ad-root">

        {/* ── Hero ── */}
        <div className="ad-hero">
          <div className="ad-hero-strip">
            <svg viewBox="0 0 280 400" xmlns="http://www.w3.org/2000/svg">
              <g stroke="#fff" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <g transform="translate(20,20)"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="6"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="30" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="30" cy="18" r="2.5"/></g>
                <g transform="translate(100,14)"><path d="M7 12 L3 36 L21 36 L17 12 Z"/><path d="M3 12 Q12 6 21 12"/><line x1="12" y1="12" x2="12" y2="36"/></g>
                <g transform="translate(180,20)"><rect x="0" y="7" width="26" height="17" rx="2"/><path d="M26 11 L36 7 L36 24 L26 20 Z"/></g>
                <g transform="translate(10,100)"><rect x="0" y="7" width="32" height="24" rx="2"/><line x1="0" y1="15" x2="32" y2="15"/><line x1="6" y1="0" x2="3" y2="7"/><line x1="15" y1="0" x2="12" y2="7"/><line x1="24" y1="0" x2="21" y2="7"/></g>
                <g transform="translate(190,104)"><polygon points="16,1 20,11 31,11 22,18 26,28 16,21 6,28 10,18 1,11 12,11"/></g>
                <g transform="translate(20,280)"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="6"/></g>
                <g transform="translate(130,356)"><path d="M0 9 L9 0 L40 0 L40 22 L9 22 L0 13 Z"/><line x1="14" y1="0" x2="14" y2="22" strokeDasharray="3,3"/></g>
              </g>
            </svg>
          </div>

          <div className="ad-hero-top">
            <div>
              <div className="ad-hero-tag">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><circle cx="6" cy="6" r="6"/></svg>
                Admin Panel
              </div>
              <h1 className="ad-hero-title">Admin <span>Dashboard</span></h1>
              <p className="ad-hero-sub">Manage movies, shows, and all bookings</p>
            </div>
            <div className="ad-hero-chips">
              <div className="ad-hero-chip">
                <div className="ad-chip-num">{movies.length}</div>
                <div className="ad-chip-label">Movies</div>
              </div>
              <div className="ad-hero-chip">
                <div className="ad-chip-num">{shows.length}</div>
                <div className="ad-chip-label">Shows</div>
              </div>
              <div className="ad-hero-chip">
                <div className="ad-chip-num">{bookings.length}</div>
                <div className="ad-chip-label">Bookings</div>
              </div>
            </div>
          </div>

          {/* Tab bar */}
          <div className="ad-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`ad-tab${activeTab === tab.id ? ' active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon}
                {tab.label}
                {tab.count !== null && (
                  <span className="ad-tab-badge">{tab.count}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Main ── */}
        <div className="ad-main">

          {/* Bookings */}
          {activeTab === 'bookings' && (
            <>
              <div className="ad-section-head">
                <div className="ad-section-title">All Bookings</div>
              </div>
              {bookings.length === 0 ? (
                <div className="ad-empty">
                  <div className="ad-empty-icon">📋</div>
                  <div className="ad-empty-title">No bookings yet</div>
                  <div className="ad-empty-sub">Bookings will appear here once users start booking tickets.</div>
                </div>
              ) : (
                <div className="ad-table-wrap" style={{ overflowX: 'auto' }}>
                  <table className="ad-table">
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Movie</th>
                        <th>User Email</th>
                        <th>Theater</th>
                        <th>Date & Time</th>
                        <th>Seats</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((booking, idx) => {
                        const seats = parseSeats(booking.seat_ids);
                        return (
                          <tr key={booking.id} style={{ animationDelay: `${idx * 0.03}s` }}>
                            <td><span className="ad-table-id">#{String(booking.id).padStart(5, '0')}</span></td>
                            <td style={{ fontWeight: 800, color: '#1a1a2e', maxWidth: 150 }}>{booking.title}</td>
                            <td style={{ color: '#666' }}>{booking.email}</td>
                            <td style={{ color: '#666' }}>{booking.theater_name}</td>
                            <td style={{ whiteSpace: 'nowrap', color: '#666' }}>
                              {new Date(booking.show_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                              {' '}<span style={{ color: '#bbb' }}>·</span>{' '}
                              {booking.show_time}
                            </td>
                            <td>
                              {seats.map((s, i) => (
                                <span key={i} className="ad-seat-pill">{s.row}{s.number}</span>
                              ))}
                            </td>
                            <td><span className="ad-table-amount">₹{Number(booking?.total_amount || 0).toFixed(2)}</span></td>
                            <td>
                              <span className="ad-status-badge">
                                <span className="ad-status-dot" />
                                {booking.booking_status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* Shows */}
          {activeTab === 'shows' && (
            <>
              <div className="ad-section-head">
                <div className="ad-section-title">All Shows</div>
              </div>
              {shows.length === 0 ? (
                <div className="ad-empty">
                  <div className="ad-empty-icon">🎬</div>
                  <div className="ad-empty-title">No shows yet</div>
                  <div className="ad-empty-sub">Add shows from the "Add Show" tab.</div>
                </div>
              ) : (
                <div className="ad-shows-grid">
                  {shows.map((show, idx) => {
                    const isFull = show.available_seats === 0;
                    const isLow = show.available_seats > 0 && show.available_seats <= 10;
                    return (
                      <div key={show.id} className="ad-show-card" style={{ animationDelay: `${idx * 0.05}s` }}>
                        <div className="ad-show-card-top">
                          <div className="ad-show-accent" style={{ background: isFull ? '#d1d5db' : '#F84464' }} />
                          <div className="ad-show-body">
                            <div className="ad-show-title">{show.title}</div>
                            <div className="ad-show-row">
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                                <path d="M6 1C4.3 1 3 2.3 3 4c0 2.5 3 6 3 6s3-3.5 3-6c0-1.7-1.3-3-3-3z"/><circle cx="6" cy="4" r="1"/>
                              </svg>
                              {show.theater_name}
                            </div>
                            <div className="ad-show-row">
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                                <rect x="1" y="2" width="10" height="9" rx="1"/><line x1="4" y1="1" x2="4" y2="3"/><line x1="8" y1="1" x2="8" y2="3"/><line x1="1" y1="5" x2="11" y2="5"/>
                              </svg>
                              {new Date(show.show_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                            <div className="ad-show-row">
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                                <circle cx="6" cy="6" r="5"/><path d="M6 3v3l2 1.5"/>
                              </svg>
                              {show.show_time}
                            </div>
                            <div className="ad-show-divider" />
                            <div className="ad-show-footer">
                              <div className={`ad-show-avail${isFull ? ' none' : isLow ? ' low' : ''}`}>
                                <span className="ad-show-avail-dot" />
                                {isFull ? 'Housefull' : `${show.available_seats}/${show.total_seats} seats`}
                              </div>
                              <div className="ad-show-price">₹{parseFloat(show.price).toFixed(2)}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Add Movie */}
          {activeTab === 'add-movie' && (
            <div className="ad-form-wrap">
              <div className="ad-section-head" style={{ marginBottom: 20 }}>
                <div className="ad-section-title">Add New Movie</div>
              </div>
              <div className="ad-form-card">
                <div className="ad-form-head">
                  <div className="ad-form-head-title">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <rect x="2" y="3" width="12" height="10" rx="1"/>
                      <path d="M7 7l3 2-3 2V7z"/>
                    </svg>
                    Movie Details
                  </div>
                  <div className="ad-form-head-sub">Fill in the details to add a new movie to the platform</div>
                </div>
                <div className="ad-form-body">
                  <form onSubmit={handleAddMovie}>
                    <div className="ad-field">
                      <label className="ad-label">Movie Title *</label>
                      <input
                        type="text" className="ad-input"
                        placeholder="e.g. Inception"
                        value={newMovie.title}
                        onChange={(e) => setNewMovie({ ...newMovie, title: e.target.value })}
                        required
                      />
                    </div>

                    <div className="ad-field">
                      <label className="ad-label">Description *</label>
                      <textarea
                        className="ad-input"
                        placeholder="Brief synopsis of the movie..."
                        value={newMovie.description}
                        onChange={(e) => setNewMovie({ ...newMovie, description: e.target.value })}
                        required
                      />
                    </div>

                    <div className="ad-field-grid cols2">
                      <div>
                        <label className="ad-label">Genre</label>
                        <input
                          type="text" className="ad-input"
                          placeholder="Action, Drama, etc."
                          value={newMovie.genre}
                          onChange={(e) => setNewMovie({ ...newMovie, genre: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="ad-label">Certificate</label>
                        <input
                          type="text" className="ad-input"
                          placeholder="U, UA, A, PG-13, etc."
                          value={newMovie.rating}
                          onChange={(e) => setNewMovie({ ...newMovie, rating: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="ad-field-grid cols2">
                      <div>
                        <label className="ad-label">Duration (minutes)</label>
                        <input
                          type="number" className="ad-input"
                          placeholder="e.g. 148"
                          value={newMovie.duration}
                          onChange={(e) => setNewMovie({ ...newMovie, duration: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="ad-label">Poster URL</label>
                        <input
                          type="url" className="ad-input"
                          placeholder="https://..."
                          value={newMovie.posterUrl}
                          onChange={(e) => setNewMovie({ ...newMovie, posterUrl: e.target.value })}
                        />
                      </div>
                    </div>

                    <button type="submit" className="ad-submit-btn" disabled={formLoading}>
                      {formLoading ? (
                        'Adding Movie…'
                      ) : (
                        <>
                          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            <circle cx="8" cy="8" r="6"/><line x1="8" y1="5" x2="8" y2="11"/><line x1="5" y1="8" x2="11" y2="8"/>
                          </svg>
                          Add Movie
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Add Show */}
          {activeTab === 'add-show' && (
            <div className="ad-form-wrap">
              <div className="ad-section-head" style={{ marginBottom: 20 }}>
                <div className="ad-section-title">Add New Show</div>
              </div>
              <div className="ad-form-card">
                <div className="ad-form-head">
                  <div className="ad-form-head-title">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <rect x="1" y="4" width="14" height="9" rx="1"/>
                      <path d="M5 4V3a3 3 0 016 0v1"/>
                    </svg>
                    Show Details
                  </div>
                  <div className="ad-form-head-sub">Schedule a new show for an existing movie</div>
                </div>
                <div className="ad-form-body">
                  <form onSubmit={handleAddShow}>
                    <div className="ad-field">
                      <label className="ad-label">Select Movie *</label>
                      <select
                        className="ad-input"
                        value={newShow.movieId}
                        onChange={(e) => setNewShow({ ...newShow, movieId: e.target.value })}
                        required
                      >
                        <option value="">Choose a movie…</option>
                        {movies.map((movie) => (
                          <option key={movie.id} value={movie.id}>{movie.title}</option>
                        ))}
                      </select>
                    </div>

                    <div className="ad-field-grid cols2">
                      <div>
                        <label className="ad-label">Show Date *</label>
                        <input
                          type="date" className="ad-input"
                          value={newShow.showDate}
                          onChange={(e) => setNewShow({ ...newShow, showDate: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className="ad-label">Show Time *</label>
                        <input
                          type="time" className="ad-input"
                          value={newShow.showTime}
                          onChange={(e) => setNewShow({ ...newShow, showTime: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="ad-field">
                      <label className="ad-label">Theater Name *</label>
                      <input
                        type="text" className="ad-input"
                        placeholder="e.g. Screen 1 — PVR Phoenix"
                        value={newShow.theaterName}
                        onChange={(e) => setNewShow({ ...newShow, theaterName: e.target.value })}
                        required
                      />
                    </div>

                    <div className="ad-field-grid cols2">
                      <div>
                        <label className="ad-label">Total Seats *</label>
                        <input
                          type="number" className="ad-input"
                          placeholder="e.g. 80"
                          value={newShow.totalSeats}
                          min="10"
                          onChange={(e) => setNewShow({ ...newShow, totalSeats: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className="ad-label">Price per Ticket (₹) *</label>
                        <input
                          type="number" className="ad-input"
                          placeholder="e.g. 250"
                          value={newShow.price}
                          step="0.01" min="0"
                          onChange={(e) => setNewShow({ ...newShow, price: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <button type="submit" className="ad-submit-btn" disabled={formLoading}>
                      {formLoading ? (
                        'Adding Show…'
                      ) : (
                        <>
                          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            <circle cx="8" cy="8" r="6"/><line x1="8" y1="5" x2="8" y2="11"/><line x1="5" y1="8" x2="11" y2="8"/>
                          </svg>
                          Add Show
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}

export default AdminDashboardPage;