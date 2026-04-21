import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { moviesAPI } from '../utils/api';
import Loading from '../components/Loading';
import Toast from '../components/Toast';

function MovieDetailsPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    fetchMovieAndShows();
  }, [movieId]);

  const fetchMovieAndShows = async () => {
    try {
      setLoading(true);
      const moviesResponse = await moviesAPI.getAll();
      const currentMovie = moviesResponse.data.find((m) => m.id === parseInt(movieId));
      setMovie(currentMovie);
      const showsResponse = await moviesAPI.getShows(movieId);
      setShows(showsResponse.data);
      if (showsResponse.data.length > 0) {
        setSelectedDate(showsResponse.data[0].show_date);
      }
    } catch (error) {
      setToast({ type: 'error', message: 'Failed to load movie details. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const getUniqueDates = () => [...new Set(shows.map((s) => s.show_date))].sort();
  const getShowsForDate = (date) => shows.filter((s) => s.show_date === date);
  const handleSelectShow = (show) => navigate(`/seats/${show.id}`);

  if (loading) return <Loading text="Loading movie details..." />;

  if (!movie) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');
          .md-notfound {
            min-height: 100vh; background: #f5f5f5;
            display: flex; align-items: center; justify-content: center;
            font-family: 'Nunito Sans', sans-serif;
          }
          .md-notfound-box { text-align: center; }
          .md-notfound-icon { font-size: 56px; margin-bottom: 16px; }
          .md-notfound-title { font-size: 22px; font-weight: 800; color: #1a1a2e; margin-bottom: 8px; }
          .md-notfound-sub { font-size: 14px; color: #aaa; font-weight: 600; margin-bottom: 24px; }
          .md-notfound-btn {
            background: #F84464; color: #fff; border: none;
            border-radius: 8px; padding: 12px 28px;
            font-size: 14px; font-weight: 800;
            font-family: 'Nunito Sans', sans-serif; cursor: pointer;
          }
        `}</style>
        <div className="md-notfound">
          <div className="md-notfound-box">
            <div className="md-notfound-icon">🎬</div>
            <div className="md-notfound-title">Movie not found</div>
            <div className="md-notfound-sub">This movie doesn't exist or has been removed.</div>
            <button className="md-notfound-btn" onClick={() => navigate('/')}>Back to Movies</button>
          </div>
        </div>
      </>
    );
  }

  const uniqueDates = getUniqueDates();
  const showsForSelectedDate = getShowsForDate(selectedDate || uniqueDates[0]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .md-root {
          min-height: 100vh;
          background: #f5f5f5;
          font-family: 'Nunito Sans', sans-serif;
        }

        /* ── Hero ── */
        .md-hero {
          background: #1a1a2e;
          padding: 36px 5% 48px;
          position: relative;
          overflow: hidden;
          width: 100%;
        }
        .md-hero::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, #F84464 0%, #ff8fa3 50%, #F84464 100%);
          background-size: 200% 100%;
          animation: md-shimmer 2.5s linear infinite;
        }
        @keyframes md-shimmer { to { background-position: -200% 0; } }

        .md-back-btn {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 6px;
          padding: 7px 14px;
          font-size: 12.5px; font-weight: 700;
          color: rgba(255,255,255,0.7);
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          margin-bottom: 28px;
          transition: background 0.15s, color 0.15s;
        }
        .md-back-btn:hover { background: rgba(255,255,255,0.12); color: #fff; }

        .md-hero-body {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }

        /* Poster */
        .md-poster-wrap {
          flex-shrink: 0;
          width: 180px;
          height: 265px;
          border-radius: 10px;
          overflow: hidden;
          background: #0d0d1f;
          box-shadow: 0 8px 32px rgba(0,0,0,0.4);
          display: flex; align-items: center; justify-content: center;
          position: relative;
        }
        .md-poster-wrap img { width: 100%; height: 100%; object-fit: cover; }
        .md-poster-placeholder {
          display: flex; flex-direction: column; align-items: center; gap: 10px;
        }
        .md-poster-placeholder-icon {
          width: 60px; height: 60px;
          background: rgba(248,68,100,0.15);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
        }
        .md-poster-placeholder-text {
          font-size: 11px; font-weight: 700;
          color: rgba(255,255,255,0.25);
          letter-spacing: 0.06em; text-transform: uppercase;
        }

        /* Movie info */
        .md-info { flex: 1; min-width: 240px; }

        .md-info-tag {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(248,68,100,0.15);
          border: 1px solid rgba(248,68,100,0.3);
          border-radius: 20px;
          padding: 4px 12px;
          font-size: 11px; font-weight: 800;
          color: #F84464;
          letter-spacing: 0.1em; text-transform: uppercase;
          margin-bottom: 14px;
        }

        .md-info-title {
          font-size: 34px; font-weight: 800;
          color: #fff;
          line-height: 1.15;
          letter-spacing: -0.5px;
          margin-bottom: 16px;
        }

        .md-info-pills {
          display: flex; flex-wrap: wrap; gap: 8px;
          margin-bottom: 18px;
        }
        .md-info-pill {
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 20px;
          padding: 5px 13px;
          font-size: 12px; font-weight: 700;
          color: rgba(255,255,255,0.75);
          display: flex; align-items: center; gap: 5px;
        }
        .md-info-pill.red { background: rgba(248,68,100,0.12); border-color: rgba(248,68,100,0.25); color: #F84464; }

        .md-info-desc {
          font-size: 14px;
          color: rgba(255,255,255,0.5);
          font-weight: 600;
          line-height: 1.7;
          max-width: 600px;
        }

        /* ── Main ── */
        .md-main {
          width: 100%;
          padding: 36px 5%;
        }

        .md-section-head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 22px;
        }
        .md-section-title {
          font-size: 20px; font-weight: 800; color: #1a1a2e;
          display: flex; align-items: center; gap: 10px;
        }
        .md-section-title::before {
          content: '';
          width: 4px; height: 22px;
          background: #F84464;
          border-radius: 2px;
          display: inline-block;
        }

        /* ── Date selector ── */
        .md-dates {
          display: flex; gap: 10px;
          overflow-x: auto;
          padding-bottom: 4px;
          margin-bottom: 28px;
        }
        .md-date-btn {
          flex-shrink: 0;
          background: #fff;
          border: 1.5px solid #e5e5e5;
          border-radius: 10px;
          padding: 10px 18px;
          text-align: center;
          cursor: pointer;
          font-family: 'Nunito Sans', sans-serif;
          transition: border-color 0.15s, background 0.15s, transform 0.15s;
        }
        .md-date-btn:hover { border-color: #F84464; transform: translateY(-1px); }
        .md-date-btn.active {
          background: #F84464;
          border-color: #F84464;
        }
        .md-date-day {
          font-size: 11px; font-weight: 800;
          color: #aaa; text-transform: uppercase; letter-spacing: 0.07em;
          margin-bottom: 2px;
        }
        .md-date-btn.active .md-date-day { color: rgba(255,255,255,0.7); }
        .md-date-num {
          font-size: 20px; font-weight: 800; color: #1a1a2e;
          line-height: 1;
        }
        .md-date-btn.active .md-date-num { color: #fff; }
        .md-date-month {
          font-size: 11px; font-weight: 700; color: #bbb;
          margin-top: 2px;
        }
        .md-date-btn.active .md-date-month { color: rgba(255,255,255,0.7); }

        /* ── Shows grid ── */
        .md-shows-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 16px;
        }

        .md-show-card {
          background: #fff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
          transition: box-shadow 0.22s, transform 0.22s;
          animation: mdCardIn 0.4s cubic-bezier(.22,1,.36,1) both;
        }
        .md-show-card:hover {
          box-shadow: 0 8px 28px rgba(0,0,0,0.11);
          transform: translateY(-3px);
        }
        @keyframes mdCardIn {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .md-show-card-top {
          display: flex;
          align-items: stretch;
        }
        .md-show-accent { width: 5px; background: #F84464; flex-shrink: 0; }
        .md-show-accent.full { background: #d1d5db; }

        .md-show-body { flex: 1; padding: 18px 18px 0; }

        .md-show-header {
          display: flex; align-items: flex-start; justify-content: space-between;
          margin-bottom: 14px;
          gap: 12px;
        }
        .md-show-theater-label {
          font-size: 10.5px; font-weight: 800;
          color: #bbb; text-transform: uppercase; letter-spacing: 0.07em;
          margin-bottom: 3px;
        }
        .md-show-theater-name {
          font-size: 15px; font-weight: 800; color: #1a1a2e;
          line-height: 1.2;
        }
        .md-show-time-wrap { text-align: right; flex-shrink: 0; }
        .md-show-time-label {
          font-size: 10.5px; font-weight: 800;
          color: #bbb; text-transform: uppercase; letter-spacing: 0.07em;
          margin-bottom: 3px;
        }
        .md-show-time {
          font-size: 22px; font-weight: 800; color: #F84464;
          line-height: 1;
        }

        .md-show-divider {
          height: 1px; background: #f0f0f0;
          margin: 0 -18px;
        }

        .md-show-footer {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 18px 16px;
        }
        .md-show-avail-label {
          font-size: 10.5px; font-weight: 800;
          color: #bbb; text-transform: uppercase; letter-spacing: 0.06em;
          margin-bottom: 3px;
        }
        .md-show-avail {
          font-size: 13px; font-weight: 800; color: #1a1a2e;
          display: flex; align-items: center; gap: 5px;
        }
        .md-avail-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #22c55e;
          flex-shrink: 0;
        }
        .md-avail-dot.low { background: #f59e0b; }
        .md-avail-dot.none { background: #ef4444; }

        .md-show-price-wrap { text-align: right; }
        .md-show-price-label {
          font-size: 10.5px; font-weight: 800;
          color: #bbb; text-transform: uppercase; letter-spacing: 0.06em;
          margin-bottom: 3px;
        }
        .md-show-price {
          font-size: 20px; font-weight: 800; color: #1a1a2e;
        }

        .md-show-select-btn {
          width: calc(100% - 36px);
          margin: 0 18px 16px;
          background: #F84464;
          color: #fff;
          border: none;
          border-radius: 7px;
          padding: 11px;
          font-size: 13px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          transition: background 0.18s, transform 0.15s;
          letter-spacing: 0.03em;
          display: flex; align-items: center; justify-content: center; gap: 7px;
        }
        .md-show-select-btn:hover { background: #e0334f; transform: translateY(-1px); }
        .md-show-select-btn:disabled {
          background: #e5e5e5; color: #aaa;
          cursor: not-allowed; transform: none;
        }

        /* No shows */
        .md-no-shows {
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 60px 24px; text-align: center;
        }
        .md-no-shows-icon { font-size: 44px; margin-bottom: 16px; }
        .md-no-shows-title { font-size: 20px; font-weight: 800; color: #1a1a2e; margin-bottom: 6px; }
        .md-no-shows-sub { font-size: 14px; color: #aaa; font-weight: 600; }

        @media (max-width: 640px) {
          .md-hero { padding: 28px 16px 36px; }
          .md-info-title { font-size: 24px; }
          .md-poster-wrap { width: 120px; height: 180px; }
          .md-main { padding: 24px 16px; }
          .md-shows-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="md-root">

        {/* ── Hero ── */}
        <div className="md-hero">
          <button className="md-back-btn" onClick={() => navigate('/')}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
              stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M10 3L5 8l5 5"/>
            </svg>
            Back to Movies
          </button>

          <div className="md-hero-body">
            {/* Poster */}
            <div className="md-poster-wrap">
              {movie.poster_url ? (
                <img src={movie.poster_url} alt={movie.title} />
              ) : (
                <div className="md-poster-placeholder">
                  <div className="md-poster-placeholder-icon">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none"
                      stroke="#F84464" strokeWidth="1.8" strokeLinecap="round">
                      <rect x="2" y="3" width="20" height="18" rx="2"/>
                      <path d="M10 8l6 4-6 4V8z"/>
                    </svg>
                  </div>
                  <span className="md-poster-placeholder-text">No Poster</span>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="md-info">
              <div className="md-info-tag">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
                  <circle cx="6" cy="6" r="6"/>
                </svg>
                Now Showing
              </div>
              <h1 className="md-info-title">{movie.title}</h1>
              <div className="md-info-pills">
                {movie.genre && (
                  <span className="md-info-pill red">
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none"
                      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M6 1l1.5 3h3l-2.5 2 1 3L6 7.5 3 9l1-3L1.5 4h3z"/>
                    </svg>
                    {movie.genre}
                  </span>
                )}
                {movie.certificate && (
                  <span className="md-info-pill">{movie.certificate}</span>
                )}
                {movie.duration && (
                  <span className="md-info-pill">
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none"
                      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <circle cx="6" cy="6" r="5"/><path d="M6 3v3l2 1.5"/>
                    </svg>
                    {movie.duration} min
                  </span>
                )}
                {movie.rating && (
                  <span className="md-info-pill">
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M6 1l1.5 3h3l-2.5 2 1 3L6 7.5 3 9l1-3L1.5 4h3z" fill="#fbbf24"/>
                    </svg>
                    {movie.rating}
                  </span>
                )}
              </div>
              {movie.description && (
                <p className="md-info-desc">{movie.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* ── Main ── */}
        <div className="md-main">
          {uniqueDates.length === 0 ? (
            <div className="md-no-shows">
              <div className="md-no-shows-icon">📅</div>
              <div className="md-no-shows-title">No shows available</div>
              <div className="md-no-shows-sub">Check back later for upcoming shows.</div>
            </div>
          ) : (
            <>
              <div className="md-section-head">
                <div className="md-section-title">Select Date & Show</div>
              </div>

              {/* Date tabs */}
              <div className="md-dates">
                {uniqueDates.map((date) => {
                  const d = new Date(date);
                  return (
                    <button
                      key={date}
                      className={`md-date-btn${selectedDate === date ? ' active' : ''}`}
                      onClick={() => setSelectedDate(date)}
                    >
                      <div className="md-date-day">
                        {d.toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                      <div className="md-date-num">
                        {d.toLocaleDateString('en-US', { day: 'numeric' })}
                      </div>
                      <div className="md-date-month">
                        {d.toLocaleDateString('en-US', { month: 'short' })}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Shows */}
              <div className="md-shows-grid">
                {showsForSelectedDate.map((show, idx) => {
                  const isFull = show.available_seats === 0;
                  const isLow = show.available_seats > 0 && show.available_seats <= 10;
                  return (
                    <div
                      key={show.id}
                      className="md-show-card"
                      style={{ animationDelay: `${idx * 0.07}s` }}
                    >
                      <div className="md-show-card-top">
                        <div className={`md-show-accent${isFull ? ' full' : ''}`} />
                        <div className="md-show-body">
                          <div className="md-show-header">
                            <div>
                              <div className="md-show-theater-label">Theater</div>
                              <div className="md-show-theater-name">{show.theater_name}</div>
                            </div>
                            <div className="md-show-time-wrap">
                              <div className="md-show-time-label">Show Time</div>
                              <div className="md-show-time">{show.show_time}</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="md-show-divider" />

                      <div className="md-show-footer">
                        <div>
                          <div className="md-show-avail-label">Availability</div>
                          <div className="md-show-avail">
                            <span className={`md-avail-dot${isFull ? ' none' : isLow ? ' low' : ''}`} />
                            {isFull
                              ? 'Housefull'
                              : `${show.available_seats} / ${show.total_seats} seats`}
                          </div>
                        </div>
                        <div className="md-show-price-wrap">
                          <div className="md-show-price-label">Per Ticket</div>
                          <div className="md-show-price">₹{parseFloat(show.price).toFixed(2)}</div>
                        </div>
                      </div>

                      <button
                        className="md-show-select-btn"
                        onClick={() => handleSelectShow(show)}
                        disabled={isFull}
                      >
                        {isFull ? (
                          'Housefull'
                        ) : (
                          <>
                            <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
                              stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                              <rect x="1" y="4" width="14" height="9" rx="1"/>
                              <path d="M5 4V3a3 3 0 016 0v1"/>
                              <line x1="8" y1="8" x2="8" y2="10"/>
                            </svg>
                            Book Seats
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}

export default MovieDetailsPage;