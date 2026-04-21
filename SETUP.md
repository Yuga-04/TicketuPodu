# Quick Setup Guide - Movie Ticket Booking App

Follow these simple steps to get the application running in less than 10 minutes.

## Prerequisites Check

```bash
# Check Node.js version (should be v16 or higher)
node --version

# Check npm version
npm --version

# Check if MySQL is installed
mysql --version
```

If any are missing, install them first:
- [Node.js](https://nodejs.org/)
- [MySQL](https://dev.mysql.com/downloads/)

---

## Step 1: Database Setup (2 minutes)

### Open MySQL Command Line or MySQL Workbench

```bash
# Login to MySQL
mysql -u root -p
# Enter your MySQL root password
```

### Copy-paste entire database.sql content:

The `database.sql` file contains all necessary commands. Open it and paste the entire content into MySQL, or run:

```bash
mysql -u root -p < database.sql
```

**Verify it worked:**
```sql
USE movie_booking_db;
SHOW TABLES;
-- You should see 6 tables: users, security_questions, movies, shows, seats, bookings
SELECT COUNT(*) FROM movies;
-- You should see 5 sample movies
```

---

## Step 2: Environment Setup (1 minute)

Create a `.env` file in the root directory:

```bash
# Root directory - create .env file
cat > .env << EOF
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=movie_booking_db
JWT_SECRET=your_super_secret_key_2024
PORT=5000
VITE_API_URL=http://localhost:5000
VITE_WS_URL=ws://localhost:5000
EOF
```

Replace `YOUR_MYSQL_PASSWORD` with your actual MySQL password.

---

## Step 3: Install Backend Dependencies (2 minutes)

```bash
# In root directory
npm install
```

---

## Step 4: Install Frontend Dependencies (3 minutes)

```bash
# Navigate to client folder
cd client

# Install dependencies
npm install

# Go back to root
cd ..
```

---

## Step 5: Start the Application

### Open Two Terminal Windows

**Terminal 1 - Backend Server:**
```bash
# From root directory
npm run server
```

Expected output:
```
Server running on http://localhost:5000
```

**Terminal 2 - Frontend Development Server:**
```bash
# From root directory
cd client
npm run dev
```

Expected output:
```
VITE v5.0.0  ready in xxx ms

➜  Local:   http://localhost:3000/
➜  press h to show help
```

---

## Step 6: Access the Application

Open your web browser and go to:

### User Login
- **URL**: http://localhost:3000
- **Sign Up**: Create a new account (email, password, name, phone, security questions)
- **Login**: Use your credentials

### Admin Login
- **URL**: http://localhost:3000/admin/login
- **Email**: admin@moviebooking.com
- **Password**: Admin@123

---

## Testing the Application

### User Flow Test
1. Go to http://localhost:3000
2. Click "Sign up here" and create a new account
3. Fill in all details including security questions
4. Browse available movies
5. Select a movie and show
6. Click seats to select them (watch for real-time updates!)
7. Confirm booking
8. View your booking in "My Bookings"

### Admin Flow Test
1. Go to http://localhost:3000/admin/login
2. Login with admin@moviebooking.com / Admin@123
3. Click "Add Movie" and add a new movie
4. Click "Add Show" and create a showtime
5. Go back to user mode and book the new movie
6. Return to admin and verify booking in "Bookings" tab

### Real-time Test (Advanced)
1. Open two browser windows side-by-side
2. In Window 1: Go to a show and select seat A1
3. In Window 2: Watch seat A1 turn blue (locked) in real-time!
4. Complete booking in Window 1
5. In Window 2: Watch seat A1 turn gray (booked)

---

## Common Issues & Solutions

### Port Already in Use
```bash
# If port 5000 is in use:
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

### MySQL Connection Error
```
Error: Access denied for user 'root'@'localhost'
```
**Solution**: Check your .env file has correct password. Also verify MySQL is running.

### WebSocket Connection Failed
**Solution**: 
- Make sure backend is running on port 5000
- Check browser console for error messages
- Verify VITE_WS_URL in .env is correct

### Database Already Exists
```sql
DROP DATABASE movie_booking_db;
-- Then run database.sql again
```

### Permission Denied Error
```bash
# Try running as administrator or sudo
sudo mysql -u root -p < database.sql
```

---

## File Structure Reference

```
movie-ticket-booking-app/
├── server.js              ← Backend server (Express)
├── database.sql           ← Database schema
├── package.json           ← Root dependencies
├── .env                   ← Your config (create from .env.example)
├── README.md              ← Full documentation
│
└── client/                ← Frontend (React + Vite)
    ├── src/
    │   ├── pages/         ← All page components
    │   ├── components/    ← Reusable components
    │   ├── store/         ← Zustand stores
    │   ├── utils/         ← API and WebSocket helpers
    │   ├── App.jsx        ← Main app component
    │   ├── main.jsx       ← Entry point
    │   └── index.css      ← Global styles
    └── package.json       ← Frontend dependencies
```

---

## Default Demo Accounts

### User Account
You can create any account with:
- Any valid email
- Any password (min 6 chars)
- Your name and phone
- Security questions (2-3)

### Admin Account
- **Email**: admin@moviebooking.com
- **Password**: Admin@123
- ⚠️ **CHANGE THIS IN PRODUCTION!**

---

## API & WebSocket

### API Server
- Base URL: http://localhost:5000
- All endpoints are in server.js

### WebSocket Server
- WebSocket URL: ws://localhost:5000
- Real-time seat updates and booking management

---

## Performance Notes

### Seat Locking Duration
- Default: 15 minutes
- When user selects a seat, it's locked for 15 minutes
- Prevents double booking
- Auto-unlocks after timeout

### Real-time Updates
- WebSocket provides instant updates
- No polling delays
- Works across multiple browsers

### Database
- Includes 5 sample movies
- 10 pre-created shows
- Auto-generated seats per show
- Ready for bookings

---

## Next Steps

1. ✅ Database running
2. ✅ Backend running on :5000
3. ✅ Frontend running on :3000
4. 🎬 **Start booking movies!**

---

## For Production Deployment

See README.md section "Production Deployment" for:
- Security recommendations
- Environment variable setup
- Database migration
- HTTPS configuration
- Performance optimization

---

## Need Help?

1. **Check the README.md** for detailed documentation
2. **Check browser console** (F12) for errors
3. **Check server terminal** for backend errors
4. **Verify MySQL connection** in .env
5. **Restart both servers** if something seems stuck

---

**You're all set! Happy booking! 🎬🎉**
