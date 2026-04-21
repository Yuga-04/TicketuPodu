const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const http = require('http');
const WebSocket = require('ws');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'movie_booking_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Admin credentials
const ADMIN_EMAIL = 'admin@moviebooking.com';
const ADMIN_PASSWORD = '1234';

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production';

// Helper function to get database connection
async function getConnection() {
  return pool.getConnection();
}

// ============= WEBSOCKET FUNCTIONS =============

const userConnections = new Map(); // userId -> Set of WebSocket connections

wss.on('connection', (ws) => {
  ws.userId = null;

  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data);

      if (message.type === 'auth') {
        ws.userId = message.userId;
        if (!userConnections.has(message.userId)) {
          userConnections.set(message.userId, new Set());
        }
        userConnections.get(message.userId).add(ws);
      }

      if (message.type === 'lock_seat') {
        await handleSeatLock(message, ws);
      }

      if (message.type === 'unlock_seat') {
        await handleSeatUnlock(message, ws);
      }

      if (message.type === 'book_seat') {
        await handleSeatBook(message, ws);
      }

      if (message.type === 'get_show_seats') {
        await sendShowSeats(message.showId, ws);
      }
    } catch (error) {
      console.error('WebSocket error:', error);
      ws.send(JSON.stringify({ type: 'error', message: error.message }));
    }
  });

  ws.on('close', async () => {
    if (ws.userId) {
      const connections = userConnections.get(ws.userId);
      if (connections) {
        connections.delete(ws);
        if (connections.size === 0) {
          userConnections.delete(ws.userId);
        }
      }
    }
  });
});

async function handleSeatLock(message, ws) {
  const conn = await getConnection();
  try {
    const [seats] = await conn.query(
      'SELECT id FROM seats WHERE show_id = ? AND seat_number = ? AND row_letter = ?',
      [message.showId, message.seatNumber, message.rowLetter]
    );

    if (seats.length > 0) {
      await conn.query(
        'UPDATE seats SET locked_until = DATE_ADD(NOW(), INTERVAL 15 MINUTE), locked_by = ? WHERE id = ?',
        [message.userId, seats[0].id]
      );

      broadcastToShow(message.showId, {
        type: 'seat_locked',
        seat: `${message.rowLetter}${message.seatNumber}`,
        userId: message.userId,
      });
    }
  } finally {
    conn.release();
  }
}

async function handleSeatUnlock(message, ws) {
  const conn = await getConnection();
  try {
    const [seats] = await conn.query(
      'SELECT id FROM seats WHERE show_id = ? AND seat_number = ? AND row_letter = ? AND locked_by = ?',
      [message.showId, message.seatNumber, message.rowLetter, message.userId]
    );

    if (seats.length > 0) {
      await conn.query('UPDATE seats SET locked_until = NULL, locked_by = NULL WHERE id = ?', [seats[0].id]);

      broadcastToShow(message.showId, {
        type: 'seat_unlocked',
        seat: `${message.rowLetter}${message.seatNumber}`,
      });
    }
  } finally {
    conn.release();
  }
}

async function handleSeatBook(message, ws) {
  const conn = await getConnection();
  try {
    await conn.beginTransaction();

    const seats = [];
    for (const seat of message.seats) {
      const [seatData] = await conn.query(
        'SELECT id, is_booked FROM seats WHERE show_id = ? AND seat_number = ? AND row_letter = ?',
        [message.showId, seat.number, seat.row]
      );

      if (seatData.length === 0 || seatData[0].is_booked) {
        await conn.rollback();
        ws.send(
          JSON.stringify({
            type: 'booking_error',
            message: `Seat ${seat.row}${seat.number} is no longer available`,
          })
        );
        return;
      }

      seats.push(seatData[0].id);
    }

    for (const seatId of seats) {
      await conn.query('UPDATE seats SET is_booked = TRUE, booked_by = ?, booked_at = NOW(), locked_until = NULL, locked_by = NULL WHERE id = ?', [
        message.userId,
        seatId,
      ]);
    }

    await conn.commit();

    broadcastToShow(message.showId, {
      type: 'seats_booked',
      seats: message.seats.map((s) => `${s.row}${s.number}`),
      userId: message.userId,
    });

    ws.send(JSON.stringify({ type: 'booking_success', message: 'Seats booked successfully' }));
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

async function sendShowSeats(showId, ws) {
  const conn = await getConnection();
  try {
    const [seats] = await conn.query(
      `SELECT id, seat_number, row_letter, is_booked, locked_by, locked_until 
       FROM seats 
       WHERE show_id = ? 
       ORDER BY row_letter, seat_number`,
      [showId]
    );

    ws.send(
      JSON.stringify({
        type: 'show_seats',
        seats: seats,
      })
    );
  } finally {
    conn.release();
  }
}

function broadcastToShow(showId, message) {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN && client.showId === showId) {
      client.send(JSON.stringify(message));
    }
  });
}

// ============= REST API ENDPOINTS =============

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }

    const token = jwt.sign({ id: 0, email, role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, role: 'admin', email });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// User Signup
app.post('/api/auth/signup', async (req, res) => {
  const conn = await getConnection();
  try {
    const { email, password, fullName, phone, securityQuestions } = req.body;

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Check if user exists
    const [existingUser] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);

    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await conn.query('INSERT INTO users (email, password, full_name, phone) VALUES (?, ?, ?, ?)', [
      email,
      hashedPassword,
      fullName,
      phone,
    ]);

    const userId = result.insertId;

    // Insert security questions
    for (const sq of securityQuestions) {
      const answerHash = await bcrypt.hash(sq.answer.toLowerCase(), 10);
      await conn.query('INSERT INTO security_questions (user_id, question, answer_hash) VALUES (?, ?, ?)', [
        userId,
        sq.question,
        answerHash,
      ]);
    }

    const token = jwt.sign({ id: userId, email, role: 'user' }, JWT_SECRET, { expiresIn: '24h' });

    res.json({ token, role: 'user', userId, email });
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  const conn = await getConnection();
  try {
    const { email, password } = req.body;

    const [users] = await conn.query('SELECT id, password FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = users[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email, role: 'user' }, JWT_SECRET, { expiresIn: '24h' });

    res.json({ token, role: 'user', userId: user.id, email });
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Get Security Questions for Password Reset
app.post('/api/auth/get-security-questions', async (req, res) => {
  const conn = await getConnection();
  try {
    const { email } = req.body;

    const [users] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      return res.status(404).json({ message: 'Email not found' });
    }

    const [questions] = await conn.query('SELECT id, question FROM security_questions WHERE user_id = ?', [users[0].id]);

    res.json({ userId: users[0].id, questions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Verify Security Answers & Reset Password
app.post('/api/auth/reset-password', async (req, res) => {
  const conn = await getConnection();
  try {
    const { userId, newPassword, answers } = req.body;

    const [questions] = await conn.query('SELECT id, answer_hash FROM security_questions WHERE user_id = ?', [userId]);

    if (questions.length === 0) {
      return res.status(400).json({ message: 'No security questions found' });
    }

    for (let i = 0; i < Math.min(questions.length, answers.length); i++) {
      const match = await bcrypt.compare(answers[i].toLowerCase(), questions[i].answer_hash);
      if (!match) {
        return res.status(401).json({ message: 'Security answers are incorrect' });
      }
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await conn.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Get all movies with shows
app.get('/api/movies', async (req, res) => {
  const conn = await getConnection();
  try {
    const [movies] = await conn.query(
      `SELECT DISTINCT m.id, m.title, m.description, m.genre, m.duration, m.rating, m.poster_url
FROM movies m
JOIN shows s ON m.id = s.movie_id
WHERE DATE(s.show_date) >= CURDATE()
ORDER BY m.title;`
    );

    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

app.get('/api/admin/movies', async (req, res) => {
  const conn = await getConnection();
  try {
    const [movies] = await conn.query(
      `SELECT id, title FROM movies ORDER BY title`
    );
    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});


// Get shows for a movie
app.get('/api/shows/:movieId', async (req, res) => {
  const conn = await getConnection();
  try {
    const { movieId } = req.params;

    const [shows] = await conn.query(
      `SELECT id, movie_id, show_time, show_date, theater_name, total_seats, available_seats, price
       FROM shows
       WHERE movie_id = ? AND DATE(show_date) >= CURDATE()
       ORDER BY show_date, show_time`,
      [movieId]
    );

    res.json(shows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Get seats for a show
app.get('/api/shows/:showId/seats', async (req, res) => {
  const conn = await getConnection();
  try {
    const { showId } = req.params;

    const [seats] = await conn.query(
      `SELECT id, seat_number, row_letter, is_booked, locked_by, locked_until
       FROM seats
       WHERE show_id = ?
       ORDER BY row_letter, seat_number`,
      [showId]
    );

    res.json(seats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Create booking
app.post('/api/bookings', async (req, res) => {
  const conn = await getConnection();
  try {
    const { userId, showId, seats } = req.body;

    // Get seat IDs and calculate amount
    let totalAmount = 0;
    const seatIds = [];

    const [showData] = await conn.query('SELECT price FROM shows WHERE id = ?', [showId]);
    if (showData.length === 0) {
      return res.status(404).json({ message: 'Show not found' });
    }

    totalAmount = showData[0].price * seats.length;

    await conn.beginTransaction();

    for (const seat of seats) {
      const [seatData] = await conn.query(
        'SELECT id FROM seats WHERE show_id = ? AND seat_number = ? AND row_letter = ? AND is_booked = FALSE',
        [showId, seat.number, seat.row]
      );

      if (seatData.length === 0) {
        await conn.rollback();
        return res.status(400).json({ message: `Seat ${seat.row}${seat.number} is already booked` });
      }

      seatIds.push(seatData[0].id);
    }

    // Mark seats as booked
    for (const seatId of seatIds) {
      await conn.query(
        'UPDATE seats SET is_booked = TRUE, booked_by = ?, booked_at = NOW(), locked_until = NULL, locked_by = NULL WHERE id = ?',
        [userId, seatId]
      );
    }

    // Create booking record
    const [result] = await conn.query(
      'INSERT INTO bookings (user_id, show_id, seat_ids, total_amount) VALUES (?, ?, ?, ?)',
      [userId, showId, JSON.stringify(seats), totalAmount]
    );

    // Update available seats
    await conn.query('UPDATE shows SET available_seats = available_seats - ? WHERE id = ?', [seats.length, showId]);

    await conn.commit();

    res.json({ bookingId: result.insertId, totalAmount });
  } catch (error) {
    await conn.rollback();
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Get user bookings
app.get('/api/users/:userId/bookings', async (req, res) => {
  const conn = await getConnection();
  try {
    const { userId } = req.params;

    const [bookings] = await conn.query(
      `SELECT b.id, b.booking_date, b.total_amount, b.booking_status, 
              m.title, s.show_date, s.show_time, s.theater_name, b.seat_ids
       FROM bookings b
       JOIN shows s ON b.show_id = s.id
       JOIN movies m ON s.movie_id = m.id
       WHERE b.user_id = ?
       ORDER BY b.booking_date DESC`,
      [userId]
    );

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// ============= ADMIN ENDPOINTS =============

// Verify JWT token middleware
const verifyAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    req.admin = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Get all bookings (admin)
app.get('/api/admin/bookings', verifyAdmin, async (req, res) => {
  const conn = await getConnection();
  try {
    const { movieId, showId, showDate } = req.query;

    let query = `SELECT b.id, b.booking_date, b.total_amount, b.booking_status,
                        m.title, s.show_date, s.show_time, s.theater_name, b.seat_ids,
                        u.email, u.full_name, u.phone
                 FROM bookings b
                 JOIN shows s ON b.show_id = s.id
                 JOIN movies m ON s.movie_id = m.id
                 JOIN users u ON b.user_id = u.id
                 WHERE 1=1`;

    const params = [];

    if (movieId) {
      query += ' AND m.id = ?';
      params.push(movieId);
    }

    if (showId) {
      query += ' AND s.id = ?';
      params.push(showId);
    }

    if (showDate) {
      query += ' AND DATE(s.show_date) = ?';
      params.push(showDate);
    }

    query += ' ORDER BY b.booking_date DESC';

    const [bookings] = await conn.query(query, params);

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Get show details with booking info (admin)
app.get('/api/admin/shows/:showId', verifyAdmin, async (req, res) => {
  const conn = await getConnection();
  try {
    const { showId } = req.params;

    const [shows] = await conn.query(
      `SELECT s.id, s.show_date, s.show_time, s.theater_name, s.total_seats, s.available_seats, s.price,
              m.title, m.genre
       FROM shows s
       JOIN movies m ON s.movie_id = m.id
       WHERE s.id = ?`,
      [showId]
    );

    if (shows.length === 0) {
      return res.status(404).json({ message: 'Show not found' });
    }

    const [bookings] = await conn.query(
      `SELECT b.id, b.booking_date, b.total_amount, u.email, u.full_name,
              GROUP_CONCAT(CONCAT(s.row_letter, s.seat_number)) as seats
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       JOIN seats s ON b.show_id = s.show_id AND JSON_CONTAINS(b.seat_ids, JSON_OBJECT('number', s.seat_number, 'row', s.row_letter))
       WHERE b.show_id = ?
       GROUP BY b.id
       ORDER BY b.booking_date DESC`,
      [showId]
    );

    res.json({ show: shows[0], bookings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Get all shows (admin)
app.get('/api/admin/shows', verifyAdmin, async (req, res) => {
  const conn = await getConnection();
  try {
    const [shows] = await conn.query(
      `SELECT s.id, s.show_date, s.show_time, s.theater_name, s.total_seats, s.available_seats, s.price,
              m.id as movie_id, m.title
       FROM shows s
       JOIN movies m ON s.movie_id = m.id
       ORDER BY s.show_date DESC, s.show_time`
    );

    res.json(shows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Add new movie (admin)
app.post('/api/admin/movies', verifyAdmin, async (req, res) => {
  const conn = await getConnection();
  try {
    const { title, description, genre, duration, rating, posterUrl } = req.body;

    const [result] = await conn.query(
      'INSERT INTO movies (title, description, genre, duration, rating, poster_url) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description, genre, duration, rating, posterUrl]
    );

    res.json({ id: result.insertId, message: 'Movie added successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Add new show (admin)
app.post('/api/admin/shows', verifyAdmin, async (req, res) => {
  const conn = await getConnection();
  try {
    const { movieId, showTime, showDate, theaterName, totalSeats, price } = req.body;

    const [result] = await conn.query(
      'INSERT INTO shows (movie_id, show_time, show_date, theater_name, total_seats, available_seats, price) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [movieId, showTime, showDate, theaterName, totalSeats, totalSeats, price]
    );

    // Generate seats for this show
    const showId = result.insertId;
    for (let row = 1; row <= 10; row++) {
      const rowChar = String.fromCharCode(64 + row);
      const maxSeatsPerRow = Math.ceil(totalSeats / 10);

      for (let seat = 1; seat <= maxSeatsPerRow && (row - 1) * maxSeatsPerRow + seat <= totalSeats; seat++) {
        await conn.query('INSERT INTO seats (show_id, seat_number, row_letter, is_booked) VALUES (?, ?, ?, FALSE)', [
          showId,
          seat,
          rowChar,
        ]);
      }
    }

    res.json({ id: showId, message: 'Show added successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    conn.release();
  }
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});

process.on('SIGINT', () => {
  console.log('Shutting down gracefully...');
  pool.end();
  process.exit(0);
});
