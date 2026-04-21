import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { moviesAPI, bookingsAPI } from '../utils/api';
import { connectWebSocket, sendMessage, onMessage, disconnectWebSocket } from '../utils/websocket';
import { useBookingStore } from '../store/bookingStore';
import { useAuthStore } from '../store/authStore';
import Loading from '../components/Loading';
import Toast from '../components/Toast';

function SeatSelectionPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { selectedSeats, selectSeat, clearSelectedSeats } = useBookingStore();

  const [seats, setSeats] = useState([]);
  const [show, setShow] = useState(null);
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => { fetchShowAndSeats(); }, [showId]);

  useEffect(() => {
    if (user?.id) initializeWebSocket();
    return () => disconnectWebSocket();
  }, [user?.id]);

  const initializeWebSocket = async () => {
    try {
      await connectWebSocket(user.id);
      setWsConnected(true);
      onMessage('seats_booked', handleSeatsBooked);
      onMessage('seat_locked', handleSeatLocked);
      onMessage('seat_unlocked', handleSeatUnlocked);
      onMessage('booking_error', (msg) => setToast({ type: 'error', message: msg.message }));
      onMessage('error', (msg) => setToast({ type: 'error', message: msg.message }));
      sendMessage({ type: 'get_show_seats', showId: parseInt(showId) });
    } catch {
      setToast({ type: 'error', message: 'Real-time updates unavailable.' });
    }
  };

  const fetchShowAndSeats = async () => {
    try {
      setLoading(true);
      const moviesResponse = await moviesAPI.getAll();
      let showData = null, movieData = null;
      for (const m of moviesResponse.data) {
        const showsResponse = await moviesAPI.getShows(m.id);
        const found = showsResponse.data.find((s) => s.id === parseInt(showId));
        if (found) { showData = found; movieData = m; break; }
      }
      if (showData) {
        setShow(showData);
        setMovie(movieData);
        const seatsResponse = await moviesAPI.getSeats(showId);
        setSeats(seatsResponse.data);
      } else throw new Error('Show not found');
    } catch {
      setToast({ type: 'error', message: 'Failed to load show details.' });
      setTimeout(() => navigate('/'), 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleSeatsBooked = (message) => {
    setSeats((prev) => prev.map((seat) => {
      const str = `${seat.row_letter}${seat.seat_number}`;
      return message.seats.includes(str) ? { ...seat, is_booked: true } : seat;
    }));
  };

  const handleSeatLocked = (message) => {
    const row = message.seat.slice(0, -message.seat.match(/\d+$/)[0].length);
    const number = parseInt(message.seat.match(/\d+$/)[0]);
    setSeats((prev) => prev.map((s) =>
      s.row_letter === row && s.seat_number === number
        ? { ...s, locked_by: message.userId, locked_until: new Date(Date.now() + 15 * 60000) }
        : s
    ));
  };

  const handleSeatUnlocked = (message) => {
    const row = message.seat.slice(0, -message.seat.match(/\d+$/)[0].length);
    const number = parseInt(message.seat.match(/\d+$/)[0]);
    setSeats((prev) => prev.map((s) =>
      s.row_letter === row && s.seat_number === number
        ? { ...s, locked_by: null, locked_until: null }
        : s
    ));
  };

  const handleSeatClick = (seat) => {
    if (seat.is_booked) return setToast({ type: 'error', message: 'This seat is already booked.' });
    if (seat.locked_by && seat.locked_by !== user.id)
      return setToast({ type: 'error', message: 'This seat is locked by another user.' });
    selectSeat({ row: seat.row_letter, number: seat.seat_number });
    if (wsConnected) sendMessage({ type: 'lock_seat', showId: parseInt(showId), seatNumber: seat.seat_number, rowLetter: seat.row_letter, userId: user.id });
  };

  const handleBooking = async () => {
    if (selectedSeats.length === 0) return setToast({ type: 'error', message: 'Please select at least one seat.' });
    setBookingLoading(true);
    try {
      const response = await bookingsAPI.create({ userId: user.id, showId: parseInt(showId), seats: selectedSeats });
      if (wsConnected) sendMessage({ type: 'book_seat', showId: parseInt(showId), seats: selectedSeats, userId: user.id });
      setToast({ type: 'success', message: 'Booking confirmed!' });
      clearSelectedSeats();
      setTimeout(() => navigate(`/confirmation/${response.data.bookingId}`), 1500);
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.message || 'Booking failed. Please try again.' });
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <Loading text="Loading seats..." />;

  const totalPrice = selectedSeats.length * (parseFloat(show?.price) || 0);
  const rows = [...new Set(seats.map((s) => s.row_letter))].sort();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .ss-root {
          min-height: 100vh;
          background: #f5f5f5;
          font-family: 'Nunito Sans', sans-serif;
        }

        /* ── Hero ── */
        .ss-hero {
          background: #1a1a2e;
          padding: 28px 5% 32px;
          position: relative;
          overflow: hidden;
          width: 100%;
        }
        .ss-hero::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0; height: 3px;
          background: linear-gradient(90deg, #F84464 0%, #ff8fa3 50%, #F84464 100%);
          background-size: 200% 100%;
          animation: ss-shimmer 2.5s linear infinite;
        }
        @keyframes ss-shimmer { to { background-position: -200% 0; } }

        .ss-back-btn {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 6px; padding: 7px 14px;
          font-size: 12.5px; font-weight: 700;
          color: rgba(255,255,255,0.7);
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer; margin-bottom: 20px;
          transition: background 0.15s, color 0.15s;
        }
        .ss-back-btn:hover { background: rgba(255,255,255,0.12); color: #fff; }

        .ss-hero-body {
          display: flex; align-items: center;
          justify-content: space-between;
          flex-wrap: wrap; gap: 16px;
        }
        .ss-hero-title {
          font-size: 26px; font-weight: 800; color: #fff;
          letter-spacing: -0.3px; margin-bottom: 10px;
        }
        .ss-hero-meta {
          display: flex; flex-wrap: wrap; gap: 8px;
        }
        .ss-hero-chip {
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 6px; padding: 6px 12px;
          display: flex; align-items: center; gap: 6px;
          font-size: 12px; font-weight: 700;
          color: rgba(255,255,255,0.65);
        }
        .ss-hero-chip.accent { color: #F84464; background: rgba(248,68,100,0.1); border-color: rgba(248,68,100,0.25); font-size: 14px; font-weight: 800; }

        /* ── Main layout ── */
        .ss-main {
          width: 100%;
          padding: 28px 5%;
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 24px;
          align-items: start;
        }

        /* ── Seat area ── */
        .ss-seat-panel {
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.07);
          overflow: hidden;
        }
        .ss-seat-panel-head {
          padding: 20px 24px 0;
          display: flex; align-items: center; gap: 10px;
          font-size: 16px; font-weight: 800; color: #1a1a2e;
          margin-bottom: 24px;
        }
        .ss-seat-panel-head::before {
          content: '';
          width: 4px; height: 20px;
          background: #F84464; border-radius: 2px;
        }

        /* Screen */
        .ss-screen-wrap { padding: 0 24px; margin-bottom: 32px; }
        .ss-screen {
          background: linear-gradient(180deg, rgba(248,68,100,0.15) 0%, transparent 100%);
          border-top: 3px solid #F84464;
          border-radius: 0 0 50% 50% / 0 0 20px 20px;
          text-align: center;
          padding: 10px 0 20px;
          font-size: 11px; font-weight: 800;
          color: #F84464; letter-spacing: 0.2em;
          text-transform: uppercase;
        }

        /* Rows */
        .ss-rows { padding: 0 24px; }
        .ss-row {
          display: flex; align-items: center; gap: 8px;
          margin-bottom: 8px;
        }
        .ss-row-label {
          width: 20px; flex-shrink: 0;
          font-size: 12px; font-weight: 800; color: #ccc;
          text-align: center;
        }
        .ss-seats-row { display: flex; gap: 6px; flex-wrap: wrap; }

        /* Seat button */
        .ss-seat {
          width: 32px; height: 32px;
          border-radius: 5px 5px 3px 3px;
          border: none;
          font-size: 10px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          transition: transform 0.12s, box-shadow 0.12s;
          position: relative;
          display: flex; align-items: center; justify-content: center;
        }
        .ss-seat::after {
          content: '';
          position: absolute;
          bottom: -3px; left: 4px; right: 4px;
          height: 3px;
          border-radius: 0 0 3px 3px;
          background: rgba(0,0,0,0.15);
        }
        .ss-seat:hover:not(:disabled) { transform: scale(1.12); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
        .ss-seat:disabled { cursor: not-allowed; }

        .ss-seat.available {
          background: #f0f0f0; color: #888;
          border: 1.5px solid #e0e0e0;
        }
        .ss-seat.available:hover { background: #e8e8e8; }

        .ss-seat.selected {
          background: #F84464; color: #fff;
          border: 1.5px solid #e0334f;
          box-shadow: 0 3px 10px rgba(248,68,100,0.35);
        }

        .ss-seat.booked {
          background: #f5f5f5; color: #ccc;
          border: 1.5px solid #e5e5e5;
        }

        .ss-seat.locked {
          background: #e8f0fe; color: #6b9df7;
          border: 1.5px solid #b3c8f9;
        }

        /* Legend */
        .ss-legend {
          display: flex; flex-wrap: wrap; gap: 16px;
          padding: 20px 24px;
          border-top: 1px solid #f0f0f0;
          margin-top: 20px;
        }
        .ss-legend-item {
          display: flex; align-items: center; gap: 7px;
          font-size: 12px; font-weight: 700; color: #888;
        }
        .ss-legend-swatch {
          width: 24px; height: 24px; border-radius: 4px 4px 2px 2px;
        }
        .ss-legend-swatch.available { background: #f0f0f0; border: 1.5px solid #e0e0e0; }
        .ss-legend-swatch.selected { background: #F84464; border: 1.5px solid #e0334f; }
        .ss-legend-swatch.booked { background: #f5f5f5; border: 1.5px solid #e5e5e5; }
        .ss-legend-swatch.locked { background: #e8f0fe; border: 1.5px solid #b3c8f9; }

        /* WS warning */
        .ss-ws-warn {
          margin: 0 24px 20px;
          background: rgba(245,158,11,0.08);
          border: 1px solid rgba(245,158,11,0.25);
          border-radius: 8px; padding: 10px 14px;
          font-size: 12.5px; font-weight: 700;
          color: #b45309;
          display: flex; align-items: center; gap: 8px;
        }

        /* ── Summary panel ── */
        .ss-summary {
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.07);
          overflow: hidden;
          position: sticky;
          top: 80px;
        }
        .ss-summary-head {
          background: #1a1a2e;
          padding: 16px 20px;
          font-size: 15px; font-weight: 800; color: #fff;
          display: flex; align-items: center; gap: 8px;
        }
        .ss-summary-head::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, #F84464, #ff8fa3);
        }
        .ss-summary-head { position: relative; }

        .ss-summary-body { padding: 20px; }

        .ss-empty-summary {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 32px 16px; text-align: center;
        }
        .ss-empty-summary-icon { font-size: 36px; margin-bottom: 12px; }
        .ss-empty-summary-text { font-size: 13px; font-weight: 700; color: #bbb; }

        .ss-selected-seats-label {
          font-size: 10.5px; font-weight: 800;
          color: #bbb; text-transform: uppercase; letter-spacing: 0.07em;
          margin-bottom: 8px;
        }
        .ss-seats-pills {
          display: flex; flex-wrap: wrap; gap: 6px;
          margin-bottom: 20px;
        }
        .ss-seat-pill {
          background: rgba(248,68,100,0.08);
          color: #F84464;
          border: 1px solid rgba(248,68,100,0.2);
          border-radius: 5px;
          padding: 4px 10px;
          font-size: 12px; font-weight: 800;
        }

        .ss-summary-divider {
          height: 1px; background: #f0f0f0; margin: 0 0 16px;
        }

        .ss-summary-row {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 10px;
        }
        .ss-summary-row-label { font-size: 13px; font-weight: 700; color: #888; }
        .ss-summary-row-value { font-size: 13px; font-weight: 800; color: #1a1a2e; }

        .ss-summary-total-row {
          display: flex; align-items: center; justify-content: space-between;
          margin: 16px 0 20px;
          background: rgba(248,68,100,0.04);
          border: 1px solid rgba(248,68,100,0.12);
          border-radius: 8px; padding: 12px 14px;
        }
        .ss-summary-total-label { font-size: 14px; font-weight: 800; color: #1a1a2e; }
        .ss-summary-total-value { font-size: 22px; font-weight: 800; color: #F84464; }

        .ss-confirm-btn {
          width: 100%;
          background: #F84464; color: #fff; border: none;
          border-radius: 8px; padding: 13px;
          font-size: 14px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer; margin-bottom: 10px;
          transition: background 0.18s, transform 0.15s;
          display: flex; align-items: center; justify-content: center; gap: 7px;
          box-shadow: 0 3px 12px rgba(248,68,100,0.3);
        }
        .ss-confirm-btn:hover:not(:disabled) { background: #e0334f; transform: translateY(-1px); }
        .ss-confirm-btn:disabled { background: #e5e5e5; color: #aaa; cursor: not-allowed; box-shadow: none; transform: none; }

        .ss-clear-btn {
          width: 100%;
          background: transparent;
          border: 1.5px solid #e5e5e5;
          color: #888; border-radius: 8px; padding: 10px;
          font-size: 13px; font-weight: 800;
          font-family: 'Nunito Sans', sans-serif;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
        }
        .ss-clear-btn:hover { background: #f9f9f9; border-color: #ddd; }

        @media (max-width: 900px) {
          .ss-main { grid-template-columns: 1fr; }
          .ss-summary { position: static; }
        }
        @media (max-width: 640px) {
          .ss-hero { padding: 20px 16px 24px; }
          .ss-main { padding: 16px; }
          .ss-seat { width: 28px; height: 28px; font-size: 9px; }
          .ss-rows { padding: 0 16px; }
          .ss-screen-wrap { padding: 0 16px; }
          .ss-seat-panel-head { padding: 16px 16px 0; }
        }
      `}</style>

      <div className="ss-root">

        {/* ── Hero ── */}
        <div className="ss-hero">
          <button className="ss-back-btn" onClick={() => navigate(-1)}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
              stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M10 3L5 8l5 5"/>
            </svg>
            Back
          </button>
          <div className="ss-hero-body">
            <div>
              <div className="ss-hero-title">{movie?.title}</div>
              <div className="ss-hero-meta">
                <div className="ss-hero-chip">
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none"
                    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="M6 1C4.3 1 3 2.3 3 4c0 2.5 3 6 3 6s3-3.5 3-6c0-1.7-1.3-3-3-3z"/>
                    <circle cx="6" cy="4" r="1"/>
                  </svg>
                  {show?.theater_name}
                </div>
                <div className="ss-hero-chip">
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none"
                    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <rect x="1" y="2" width="10" height="9" rx="1"/>
                    <line x1="4" y1="1" x2="4" y2="3"/>
                    <line x1="8" y1="1" x2="8" y2="3"/>
                    <line x1="1" y1="5" x2="11" y2="5"/>
                  </svg>
                  {show && new Date(show.show_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
                <div className="ss-hero-chip">
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none"
                    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <circle cx="6" cy="6" r="5"/><path d="M6 3v3l2 1.5"/>
                  </svg>
                  {show?.show_time}
                </div>
                <div className="ss-hero-chip accent">
                  ₹{show && parseFloat(show.price).toFixed(2)} / seat
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main ── */}
        <div className="ss-main">

          {/* Seat panel */}
          <div className="ss-seat-panel">
            <div className="ss-seat-panel-head">Select Your Seats</div>

            <div className="ss-screen-wrap">
              <div className="ss-screen">⬛ Screen This Side ⬛</div>
            </div>

            <div className="ss-rows">
              {rows.map((row) => {
                const rowSeats = seats.filter((s) => s.row_letter === row);
                return (
                  <div key={row} className="ss-row">
                    <div className="ss-row-label">{row}</div>
                    <div className="ss-seats-row">
                      {rowSeats.map((seat) => {
                        const isSelected = selectedSeats.some(
                          (s) => s.row === seat.row_letter && s.number === seat.seat_number
                        );
                        const isLocked = seat.locked_by && seat.locked_by !== user.id;
                        let cls = 'available';
                        if (isSelected) cls = 'selected';
                        else if (seat.is_booked) cls = 'booked';
                        else if (isLocked) cls = 'locked';

                        return (
                          <button
                            key={seat.id}
                            className={`ss-seat ${cls}`}
                            onClick={() => handleSeatClick(seat)}
                            disabled={seat.is_booked || isLocked}
                            title={`${row}${seat.seat_number}`}
                          >
                            {seat.seat_number}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {!wsConnected && (
              <div className="ss-ws-warn">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M8 2l6 12H2L8 2z"/><line x1="8" y1="7" x2="8" y2="10"/>
                  <circle cx="8" cy="12.5" r=".5" fill="currentColor"/>
                </svg>
                Real-time updates unavailable. Bookings will still work.
              </div>
            )}

            <div className="ss-legend">
              {[
                { cls: 'available', label: 'Available' },
                { cls: 'selected', label: 'Selected' },
                { cls: 'booked', label: 'Booked' },
                { cls: 'locked', label: 'Locked' },
              ].map((item) => (
                <div key={item.cls} className="ss-legend-item">
                  <div className={`ss-legend-swatch ${item.cls}`} />
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          {/* Summary panel */}
          <div className="ss-summary">
            <div className="ss-summary-head">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M1 5L5 1h10v14H1V5z"/>
                <path d="M1 5h4V1"/>
                <line x1="4" y1="8" x2="12" y2="8"/>
                <line x1="4" y1="11" x2="9" y2="11"/>
              </svg>
              Booking Summary
            </div>

            <div className="ss-summary-body">
              {selectedSeats.length === 0 ? (
                <div className="ss-empty-summary">
                  <div className="ss-empty-summary-icon">🪑</div>
                  <div className="ss-empty-summary-text">Select seats to see your booking summary</div>
                </div>
              ) : (
                <>
                  <div className="ss-selected-seats-label">Selected Seats</div>
                  <div className="ss-seats-pills">
                    {selectedSeats.map((seat, i) => (
                      <span key={i} className="ss-seat-pill">{seat.row}{seat.number}</span>
                    ))}
                  </div>

                  <div className="ss-summary-divider" />

                  <div className="ss-summary-row">
                    <span className="ss-summary-row-label">
                      {selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''} × ₹{parseFloat(show?.price).toFixed(2)}
                    </span>
                    <span className="ss-summary-row-value">₹{totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="ss-summary-row">
                    <span className="ss-summary-row-label">Taxes & Fees</span>
                    <span className="ss-summary-row-value">₹0.00</span>
                  </div>

                  <div className="ss-summary-total-row">
                    <span className="ss-summary-total-label">Total</span>
                    <span className="ss-summary-total-value">₹{totalPrice.toFixed(2)}</span>
                  </div>

                  <button
                    className="ss-confirm-btn"
                    onClick={handleBooking}
                    disabled={bookingLoading}
                  >
                    {bookingLoading ? (
                      'Processing…'
                    ) : (
                      <>
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none"
                          stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                          <path d="M3 8l4 4 6-7"/>
                        </svg>
                        Confirm Booking
                      </>
                    )}
                  </button>
                  <button className="ss-clear-btn" onClick={clearSelectedSeats}>
                    Clear Selection
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}

export default SeatSelectionPage;