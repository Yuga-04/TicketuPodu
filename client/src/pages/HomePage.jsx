import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { moviesAPI } from '../utils/api';
import Loading from '../components/Loading';
import Toast from '../components/Toast';

function HomePage() {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      const response = await moviesAPI.getAll();
      setMovies(response.data);
    } catch (error) {
      setToast({ type: 'error', message: 'Failed to load movies. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const filteredMovies = movies.filter(
    (movie) =>
      movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movie.genre?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loading text="Loading movies..." />;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .hp-root {
          min-height: 100vh;
          width: 100%;
          background: #f5f5f5;
          font-family: 'Nunito Sans', sans-serif;
        }

        /* ── Hero ── */
        .hp-hero {
          background: #1a1a2e;
          padding: 52px 5% 44px;
          position: relative;
          overflow: hidden;
          width: 100%;
        }
        .hp-hero::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, #F84464 0%, #ff8fa3 50%, #F84464 100%);
          background-size: 200% 100%;
          animation: shimmer 2.5s linear infinite;
        }
        @keyframes shimmer { to { background-position: -200% 0; } }

        .hp-hero-inner {
          width: 100%;
          position: relative;
          z-index: 2;
        }
        .hp-hero-tag {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(248,68,100,0.15);
          border: 1px solid rgba(248,68,100,0.3);
          border-radius: 20px;
          padding: 4px 12px;
          font-size: 11px; font-weight: 800;
          color: #F84464;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 16px;
        }
        .hp-hero-title {
          font-size: 38px;
          font-weight: 800;
          color: #fff;
          line-height: 1.15;
          margin-bottom: 10px;
          letter-spacing: -0.5px;
        }
        .hp-hero-title span { color: #F84464; }
        .hp-hero-sub {
          font-size: 15px;
          color: rgba(255,255,255,0.55);
          font-weight: 600;
          max-width: 480px;
          margin-bottom: 28px;
        }

        /* ── Hero search bar ── */
        .hp-hero-search-wrap {
          position: relative;
          max-width: 480px;
        }
        .hp-hero-search-icon {
          position: absolute;
          left: 16px; top: 50%;
          transform: translateY(-50%);
          pointer-events: none;
          color: rgba(255,255,255,0.4);
        }
        .hp-hero-search {
          width: 100%;
          background: rgba(255,255,255,0.08);
          border: 1.5px solid rgba(255,255,255,0.14);
          border-radius: 8px;
          padding: 13px 16px 13px 44px;
          font-size: 14px;
          color: #fff;
          font-family: 'Nunito Sans', sans-serif;
          font-weight: 600;
          outline: none;
          transition: background 0.2s, border-color 0.2s;
        }
        .hp-hero-search::placeholder { color: rgba(255,255,255,0.35); font-weight: 400; }
        .hp-hero-search:focus {
          background: rgba(255,255,255,0.12);
          border-color: #F84464;
        }
        .hp-hero-search-clear {
          position: absolute;
          right: 14px; top: 50%;
          transform: translateY(-50%);
          background: rgba(255,255,255,0.12);
          border: none;
          border-radius: 50%;
          width: 20px; height: 20px;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          color: rgba(255,255,255,0.6);
          font-size: 12px;
          line-height: 1;
          transition: background 0.15s;
        }
        .hp-hero-search-clear:hover { background: rgba(248,68,100,0.3); color: #fff; }

        /* Cinema strip decoration */
        .hp-hero-strip {
          position: absolute;
          right: 0; top: 0; bottom: 0;
          width: 280px;
          overflow: hidden;
          opacity: 0.06;
        }
        .hp-hero-strip svg { width: 100%; height: 100%; }

        /* ── Stats bar ── */
        .hp-stats {
          background: #fff;
          border-bottom: 1px solid #ededed;
          padding: 0 5%;
          width: 100%;
        }
        .hp-stats-inner {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 32px;
          height: 48px;
          overflow-x: auto;
        }
        .hp-stat {
          display: flex; align-items: center; gap: 6px;
          font-size: 12.5px; font-weight: 700;
          color: #555;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .hp-stat-dot { width: 6px; height: 6px; border-radius: 50%; background: #F84464; }

        /* ── Main content ── */
        .hp-main {
          width: 100%;
          padding: 32px 5%;
        }

        /* Section header */
        .hp-section-head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 22px;
        }
        .hp-section-title {
          font-size: 20px; font-weight: 800; color: #1a1a2e;
          display: flex; align-items: center; gap: 10px;
        }
        .hp-section-title::before {
          content: '';
          width: 4px; height: 22px;
          background: #F84464;
          border-radius: 2px;
          display: inline-block;
        }
        .hp-section-count {
          font-size: 12px; font-weight: 700;
          color: #aaa;
          background: #f0f0f0;
          border-radius: 20px;
          padding: 3px 10px;
        }

        /* ── Movie grid ── */
        .hp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 280px));
          gap: 20px;
        }

        /* ── Movie card ── */
        .hp-movie-card {
          background: #fff;
          border-radius: 10px;
          overflow: hidden;
          cursor: pointer;
          transition: transform 0.22s cubic-bezier(.22,1,.36,1), box-shadow 0.22s;
          box-shadow: 0 2px 8px rgba(0,0,0,0.07);
          position: relative;
          animation: cardIn 0.4s cubic-bezier(.22,1,.36,1) both;
        }
        .hp-movie-card:hover {
          transform: translateY(-5px) scale(1.015);
          box-shadow: 0 12px 32px rgba(0,0,0,0.13);
        }
        .hp-movie-card:hover .hp-card-overlay { opacity: 1; }

        /* Poster */
        .hp-poster {
          width: 100%;
          height: 260px;
          background: #1a1a2e;
          overflow: hidden;
          position: relative;
          display: flex; align-items: center; justify-content: center;
        }
        .hp-poster img {
          width: 100%; height: 100%;
          object-fit: cover;
          transition: transform 0.4s;
        }
        .hp-movie-card:hover .hp-poster img { transform: scale(1.04); }
        .hp-poster-placeholder {
          display: flex; flex-direction: column; align-items: center; gap: 8px;
        }
        .hp-poster-placeholder-icon {
          width: 56px; height: 56px;
          background: rgba(248,68,100,0.15);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
        }
        .hp-poster-placeholder-text {
          font-size: 11px; font-weight: 700;
          color: rgba(255,255,255,0.3);
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        /* Overlay on hover */
        .hp-card-overlay {
          position: absolute; inset: 0;
          background: rgba(248,68,100,0.12);
          opacity: 0;
          transition: opacity 0.22s;
          display: flex; align-items: center; justify-content: center;
        }
        .hp-card-overlay-btn {
          background: #F84464;
          color: #fff;
          border: none;
          border-radius: 20px;
          padding: 8px 20px;
          font-size: 12px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          transform: translateY(6px);
          transition: transform 0.22s;
        }
        .hp-movie-card:hover .hp-card-overlay-btn { transform: translateY(0); }

        /* Rating badge */
        .hp-rating-badge {
          position: absolute;
          top: 10px; left: 10px;
          background: rgba(0,0,0,0.7);
          border-radius: 5px;
          padding: 3px 8px;
          font-size: 11px; font-weight: 800;
          color: #fff;
          display: flex; align-items: center; gap: 4px;
        }
        .hp-rating-star { color: #fbbf24; font-size: 10px; }

        /* Card body */
        .hp-card-body { padding: 13px 14px 14px; }
        .hp-card-title {
          font-size: 14px; font-weight: 800;
          color: #1a1a2e;
          margin-bottom: 4px;
          line-height: 1.3;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .hp-card-desc {
          font-size: 12px; color: #999; font-weight: 600;
          margin-bottom: 10px; line-height: 1.45;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .hp-card-meta {
          display: flex; align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }
        .hp-card-tags { display: flex; gap: 5px; flex-wrap: wrap; }
        .hp-tag {
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 10.5px; font-weight: 800;
          text-transform: uppercase; letter-spacing: 0.04em;
        }
        .hp-tag-genre { background: rgba(248,68,100,0.1); color: #F84464; }
        .hp-tag-cert { background: rgba(26,26,46,0.08); color: #1a1a2e; }
        .hp-card-duration {
          font-size: 11px; font-weight: 700;
          color: #bbb;
          display: flex; align-items: center; gap: 4px;
          white-space: nowrap;
        }

        /* Book button */
        .hp-book-btn {
          width: 100%;
          background: #F84464;
          color: #fff;
          border: none;
          border-radius: 6px;
          padding: 10px;
          font-size: 13px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          transition: background 0.18s, transform 0.15s;
          letter-spacing: 0.03em;
        }
        .hp-book-btn:hover { background: #e0334f; transform: translateY(-1px); }
        .hp-book-btn:active { background: #cc2d47; transform: none; }

        /* ── Empty state ── */
        .hp-empty {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 72px 24px; text-align: center;
        }
        .hp-empty-icon {
          width: 80px; height: 80px;
          background: rgba(248,68,100,0.08);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 36px; margin-bottom: 20px;
        }
        .hp-empty-title { font-size: 20px; font-weight: 800; color: #1a1a2e; margin-bottom: 6px; }
        .hp-empty-sub { font-size: 14px; color: #aaa; font-weight: 600; }

        @keyframes cardIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 640px) {
          .hp-hero { padding: 36px 16px 32px; }
          .hp-hero-title { font-size: 26px; }
          .hp-main { padding: 24px 16px; }
          .hp-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .hp-stats { padding: 0 16px; }
        }
      `}</style>

      <div className="hp-root">

        {/* ── Hero ── */}
        <div className="hp-hero">
          <div className="hp-hero-strip">
            <svg viewBox="0 0 280 400" xmlns="http://www.w3.org/2000/svg">
              <g stroke="#fff" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <g transform="translate(20,20)"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="6"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="30" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="30" cy="18" r="2.5"/></g>
                <g transform="translate(100,14)"><path d="M7 12 L3 36 L21 36 L17 12 Z"/><path d="M3 12 Q12 6 21 12"/><path d="M7 12 Q12 18 17 12"/><line x1="12" y1="12" x2="12" y2="36"/></g>
                <g transform="translate(180,20)"><rect x="0" y="7" width="26" height="17" rx="2"/><path d="M26 11 L36 7 L36 24 L26 20 Z"/><circle cx="9" cy="15" r="4"/></g>
                <g transform="translate(10,100)"><rect x="0" y="7" width="32" height="24" rx="2"/><line x1="0" y1="15" x2="32" y2="15"/><line x1="6" y1="0" x2="3" y2="7"/><line x1="15" y1="0" x2="12" y2="7"/><line x1="24" y1="0" x2="21" y2="7"/></g>
                <g transform="translate(100,96)"><path d="M0 9 L9 0 L40 0 L40 22 L9 22 L0 13 Z"/><line x1="14" y1="0" x2="14" y2="22" strokeDasharray="3,3"/><circle cx="7" cy="11" r="2.5"/></g>
                <g transform="translate(190,104)"><polygon points="16,1 20,11 31,11 22,18 26,28 16,21 6,28 10,18 1,11 12,11"/></g>
                <g transform="translate(30,190)"><path d="M2 9 Q13 0 24 9 Q24 26 13 30 Q2 26 2 9Z"/><path d="M6 17 Q13 21 20 17"/><ellipse cx="8" cy="11" rx="3" ry="2"/><ellipse cx="18" cy="11" rx="3" ry="2"/></g>
                <g transform="translate(120,184)"><rect x="0" y="0" width="38" height="26" rx="2"/><rect x="4" y="4" width="9" height="18"/><rect x="17" y="4" width="9" height="18"/><rect x="30" y="3" width="4" height="4"/><rect x="30" y="9" width="4" height="4"/><rect x="30" y="15" width="4" height="4"/></g>
                <g transform="translate(20,280)"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="6"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="30" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="30" cy="18" r="2.5"/></g>
                <g transform="translate(110,276)"><path d="M7 12 L3 36 L21 36 L17 12 Z"/><path d="M3 12 Q12 6 21 12"/><line x1="12" y1="12" x2="12" y2="36"/></g>
                <g transform="translate(190,272)"><rect x="0" y="7" width="32" height="24" rx="2"/><line x1="0" y1="15" x2="32" y2="15"/><line x1="6" y1="0" x2="3" y2="7"/><line x1="15" y1="0" x2="12" y2="7"/><line x1="24" y1="0" x2="21" y2="7"/></g>
                <g transform="translate(40,360)"><polygon points="16,1 20,11 31,11 22,18 26,28 16,21 6,28 10,18 1,11 12,11"/></g>
                <g transform="translate(130,356)"><path d="M0 9 L9 0 L40 0 L40 22 L9 22 L0 13 Z"/><line x1="14" y1="0" x2="14" y2="22" strokeDasharray="3,3"/><circle cx="7" cy="11" r="2.5"/></g>
              </g>
            </svg>
          </div>
          <div className="hp-hero-inner">
            <div className="hp-hero-tag">
              <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
                <circle cx="6" cy="6" r="6"/>
              </svg>
              Now Showing
            </div>
            <h1 className="hp-hero-title">
              Book Your Next<br /><span>Cinematic Experience</span>
            </h1>
            <p className="hp-hero-sub">
              Explore the latest movies and grab your seats before they sell out.
            </p>

            <div className="hp-hero-search-wrap">
              <svg className="hp-hero-search-icon" width="15" height="15" viewBox="0 0 16 16"
                fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="6.5" cy="6.5" r="5"/><path d="M10.5 10.5L14 14"/>
              </svg>
              <input
                type="text"
                className="hp-hero-search"
                placeholder="Search movies, genres…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  className="hp-hero-search-clear"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Stats bar ── */}
        <div className="hp-stats">
          <div className="hp-stats-inner">
            <div className="hp-stat"><div className="hp-stat-dot" />{movies.length} Movies Available</div>
            <div className="hp-stat"><div className="hp-stat-dot" />Instant Booking</div>
            <div className="hp-stat"><div className="hp-stat-dot" />Best Seats Guaranteed</div>
            <div className="hp-stat"><div className="hp-stat-dot" />Secure Payments</div>
          </div>
        </div>

        {/* ── Main content ── */}
        <div className="hp-main">
          <div className="hp-section-head">
            <div className="hp-section-title">
              {searchTerm ? `Results for "${searchTerm}"` : 'Now Showing'}
            </div>
            {filteredMovies.length > 0 && (
              <span className="hp-section-count">{filteredMovies.length} movies</span>
            )}
          </div>

          {filteredMovies.length === 0 ? (
            <div className="hp-empty">
              <div className="hp-empty-icon">🎭</div>
              <div className="hp-empty-title">No movies found</div>
              <div className="hp-empty-sub">Try adjusting your search criteria</div>
            </div>
          ) : (
            <div className="hp-grid">
              {filteredMovies.map((movie, idx) => (
                <div
                  key={movie.id}
                  className="hp-movie-card"
                  style={{ animationDelay: `${idx * 0.05}s` }}
                  onClick={() => navigate(`/movie/${movie.id}`)}
                >
                  <div className="hp-poster">
                    {movie.poster_url ? (
                      <img src={movie.poster_url} alt={movie.title} />
                    ) : (
                      <div className="hp-poster-placeholder">
                        <div className="hp-poster-placeholder-icon">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                            stroke="#F84464" strokeWidth="1.8" strokeLinecap="round">
                            <rect x="2" y="3" width="20" height="18" rx="2"/>
                            <path d="M10 8l6 4-6 4V8z"/>
                          </svg>
                        </div>
                        <span className="hp-poster-placeholder-text">No Poster</span>
                      </div>
                    )}
                    {movie.rating && (
                      <div className="hp-rating-badge">
                        <span className="hp-rating-star">★</span>
                        {movie.rating}
                      </div>
                    )}
                    <div className="hp-card-overlay">
                      <button
                        className="hp-card-overlay-btn"
                        onClick={(e) => { e.stopPropagation(); navigate(`/movie/${movie.id}`); }}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>

                  <div className="hp-card-body">
                    <div className="hp-card-title">{movie.title}</div>
                    {movie.description && (
                      <div className="hp-card-desc">{movie.description}</div>
                    )}
                    <div className="hp-card-meta">
                      <div className="hp-card-tags">
                        {movie.genre && (
                          <span className="hp-tag hp-tag-genre">{movie.genre}</span>
                        )}
                        {movie.certificate && (
                          <span className="hp-tag hp-tag-cert">{movie.certificate}</span>
                        )}
                      </div>
                      {movie.duration && (
                        <div className="hp-card-duration">
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none"
                            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                            <circle cx="6" cy="6" r="5"/><path d="M6 3v3l2 1.5"/>
                          </svg>
                          {movie.duration}m
                        </div>
                      )}
                    </div>
                    <button
                      className="hp-book-btn"
                      onClick={(e) => { e.stopPropagation(); navigate(`/movie/${movie.id}`); }}
                    >
                      Book Tickets
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}

export default HomePage;