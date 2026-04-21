# API Documentation - MovieBook

Complete API reference for the Movie Ticket Booking System.

## Base URL
```
http://localhost:5000
```

## Authentication
All protected endpoints require JWT token in the `Authorization` header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Authentication Endpoints

### Admin Login
Login as administrator with fixed credentials.

**POST** `/api/admin/login`

Request Body:
```json
{
  "email": "admin@moviebooking.com",
  "password": "Admin@123"
}
```

Response (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "role": "admin",
  "email": "admin@moviebooking.com"
}
```

---

### User Signup
Register a new user account with security questions.

**POST** `/api/auth/signup`

Request Body:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "fullName": "John Doe",
  "phone": "+1-555-123-4567",
  "securityQuestions": [
    {
      "question": "What is your mother's maiden name?",
      "answer": "Smith"
    },
    {
      "question": "What was the name of your first pet?",
      "answer": "Fluffy"
    },
    {
      "question": "What is your favorite movie?",
      "answer": "Inception"
    }
  ]
}
```

Response (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "role": "user",
  "userId": 1,
  "email": "user@example.com"
}
```

Errors:
```json
{
  "message": "Email already registered"  // 400
}
```

---

### User Login
Login with email and password.

**POST** `/api/auth/login`

Request Body:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

Response (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "role": "user",
  "userId": 1,
  "email": "user@example.com"
}
```

Errors:
```json
{
  "message": "Invalid email or password"  // 401
}
```

---

### Get Security Questions
Retrieve security questions for password recovery.

**POST** `/api/auth/get-security-questions`

Request Body:
```json
{
  "email": "user@example.com"
}
```

Response (200):
```json
{
  "userId": 1,
  "questions": [
    {
      "id": 1,
      "question": "What is your mother's maiden name?"
    },
    {
      "id": 2,
      "question": "What was the name of your first pet?"
    }
  ]
}
```

---

### Reset Password
Reset password using security question answers.

**POST** `/api/auth/reset-password`

Request Body:
```json
{
  "userId": 1,
  "newPassword": "NewSecurePass456",
  "answers": [
    "Smith",
    "Fluffy"
  ]
}
```

Response (200):
```json
{
  "message": "Password reset successfully"
}
```

Errors:
```json
{
  "message": "Security answers are incorrect"  // 401
}
```

---

## Movie Endpoints

### Get All Movies
Get list of all available movies with upcoming shows.

**GET** `/api/movies`

Response (200):
```json
[
  {
    "id": 1,
    "title": "The Dark Knight",
    "description": "When the menace known as the Joker wreak havoc...",
    "genre": "Action",
    "duration": 152,
    "rating": "PG-13",
    "poster_url": "https://..."
  }
]
```

---

## Show Endpoints

### Get Shows for Movie
Get all showtimes for a specific movie.

**GET** `/api/shows/:movieId`

Response (200):
```json
[
  {
    "id": 1,
    "movie_id": 1,
    "show_time": "19:00",
    "show_date": "2024-04-25",
    "theater_name": "Theater 1",
    "total_seats": 80,
    "available_seats": 45,
    "price": 250.00
  }
]
```

---

### Get Seats for Show
Get seat details and availability for a show.

**GET** `/api/shows/:showId/seats`

Response (200):
```json
[
  {
    "id": 1,
    "seat_number": 1,
    "row_letter": "A",
    "is_booked": false,
    "locked_by": null,
    "locked_until": null
  }
]
```

Seat Status:
- `is_booked: false, locked_by: null` - Available
- `is_booked: false, locked_by: 2` - Locked by user 2
- `is_booked: true` - Already booked

---

## Booking Endpoints

### Create Booking
Create a new booking for selected seats.

**POST** `/api/bookings`

Headers:
```
Authorization: Bearer <jwt_token>
```

Request Body:
```json
{
  "userId": 1,
  "showId": 1,
  "seats": [
    {
      "row": "A",
      "number": 1
    },
    {
      "row": "A",
      "number": 2
    }
  ]
}
```

Response (200):
```json
{
  "bookingId": 5,
  "totalAmount": 500.00
}
```

Errors:
```json
{
  "message": "Seat A1 is already booked"  // 400
}
```

---

### Get User Bookings
Get all bookings for a user.

**GET** `/api/users/:userId/bookings`

Headers:
```
Authorization: Bearer <jwt_token>
```

Response (200):
```json
[
  {
    "id": 5,
    "booking_date": "2024-04-20T10:30:00.000Z",
    "total_amount": 500.00,
    "booking_status": "confirmed",
    "title": "The Dark Knight",
    "show_date": "2024-04-25",
    "show_time": "19:00",
    "theater_name": "Theater 1",
    "seat_ids": "[{\"row\":\"A\",\"number\":1},{\"row\":\"A\",\"number\":2}]"
  }
]
```

---

## Admin Endpoints

### Get All Shows
Get list of all shows (admin only).

**GET** `/api/admin/shows`

Headers:
```
Authorization: Bearer <admin_jwt_token>
```

Response (200):
```json
[
  {
    "id": 1,
    "show_date": "2024-04-25",
    "show_time": "19:00",
    "theater_name": "Theater 1",
    "total_seats": 80,
    "available_seats": 45,
    "price": 250.00,
    "movie_id": 1,
    "title": "The Dark Knight"
  }
]
```

---

### Get Show Details
Get detailed show information with bookings (admin only).

**GET** `/api/admin/shows/:showId`

Headers:
```
Authorization: Bearer <admin_jwt_token>
```

Response (200):
```json
{
  "show": {
    "id": 1,
    "show_date": "2024-04-25",
    "show_time": "19:00",
    "theater_name": "Theater 1",
    "total_seats": 80,
    "available_seats": 45,
    "price": 250.00,
    "title": "The Dark Knight",
    "genre": "Action"
  },
  "bookings": [
    {
      "id": 5,
      "booking_date": "2024-04-20T10:30:00.000Z",
      "total_amount": 500.00,
      "email": "user@example.com",
      "full_name": "John Doe",
      "seats": "A1,A2"
    }
  ]
}
```

---

### Get All Bookings
Get all bookings with optional filters (admin only).

**GET** `/api/admin/bookings`

Headers:
```
Authorization: Bearer <admin_jwt_token>
```

Query Parameters:
```
?movieId=1&showId=1&showDate=2024-04-25
```

Response (200):
```json
[
  {
    "id": 5,
    "booking_date": "2024-04-20T10:30:00.000Z",
    "total_amount": 500.00,
    "booking_status": "confirmed",
    "title": "The Dark Knight",
    "show_date": "2024-04-25",
    "show_time": "19:00",
    "theater_name": "Theater 1",
    "seat_ids": "[{\"row\":\"A\",\"number\":1}]",
    "email": "user@example.com",
    "full_name": "John Doe",
    "phone": "+1-555-123-4567"
  }
]
```

---

### Add Movie
Add a new movie (admin only).

**POST** `/api/admin/movies`

Headers:
```
Authorization: Bearer <admin_jwt_token>
```

Request Body:
```json
{
  "title": "Oppenheimer",
  "description": "The story of J. Robert Oppenheimer...",
  "genre": "Drama",
  "duration": 180,
  "rating": "R",
  "posterUrl": "https://..."
}
```

Response (200):
```json
{
  "id": 6,
  "message": "Movie added successfully"
}
```

---

### Add Show
Add a new show (admin only).

**POST** `/api/admin/shows`

Headers:
```
Authorization: Bearer <admin_jwt_token>
```

Request Body:
```json
{
  "movieId": 1,
  "showTime": "19:00",
  "showDate": "2024-05-01",
  "theaterName": "Theater 1",
  "totalSeats": 80,
  "price": 300.00
}
```

Response (200):
```json
{
  "id": 11,
  "message": "Show added successfully"
}
```

---

## WebSocket Events

### Connection
Connect to WebSocket server with authentication.

**URL**: `ws://localhost:5000`

**Send on connect**:
```json
{
  "type": "auth",
  "userId": 1
}
```

---

### Get Show Seats
Request current seat status for a show.

**Send**:
```json
{
  "type": "get_show_seats",
  "showId": 1
}
```

**Receive**:
```json
{
  "type": "show_seats",
  "seats": [
    {
      "id": 1,
      "seat_number": 1,
      "row_letter": "A",
      "is_booked": false,
      "locked_by": null,
      "locked_until": null
    }
  ]
}
```

---

### Lock Seat
Lock a seat to prevent other users from booking.

**Send**:
```json
{
  "type": "lock_seat",
  "showId": 1,
  "seatNumber": 1,
  "rowLetter": "A",
  "userId": 1
}
```

**Broadcast to all users**:
```json
{
  "type": "seat_locked",
  "seat": "A1",
  "userId": 1
}
```

---

### Unlock Seat
Unlock a seat (either manual or timeout).

**Send**:
```json
{
  "type": "unlock_seat",
  "showId": 1,
  "seatNumber": 1,
  "rowLetter": "A",
  "userId": 1
}
```

**Broadcast to all users**:
```json
{
  "type": "seat_unlocked",
  "seat": "A1"
}
```

---

### Book Seat
Book selected seats through WebSocket.

**Send**:
```json
{
  "type": "book_seat",
  "showId": 1,
  "seats": [
    {"row": "A", "number": 1},
    {"row": "A", "number": 2}
  ],
  "userId": 1
}
```

**Receive Success**:
```json
{
  "type": "booking_success",
  "message": "Seats booked successfully"
}
```

**Broadcast to all users**:
```json
{
  "type": "seats_booked",
  "seats": ["A1", "A2"],
  "userId": 1
}
```

**Receive Error**:
```json
{
  "type": "booking_error",
  "message": "Seat A1 is no longer available"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "Invalid input data"
}
```

### 401 Unauthorized
```json
{
  "message": "Invalid token or credentials"
}
```

### 403 Forbidden
```json
{
  "message": "Unauthorized access"
}
```

### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

### 500 Server Error
```json
{
  "message": "Internal server error"
}
```

---

## Rate Limiting (Recommended)
Not implemented by default. For production, implement:
- 100 requests per minute per IP
- 50 booking requests per hour per user
- 10 admin operations per minute

---

## CORS Configuration
Default: Allows all origins (`*`)
For production, configure specific origins:
```javascript
cors({
  origin: ['https://yourdomain.com'],
  credentials: true
})
```

---

## Security Notes
1. Always use HTTPS in production
2. Use WSS (WebSocket Secure) instead of WS
3. Implement rate limiting
4. Validate all inputs
5. Use environment variables for secrets
6. Enable CORS properly
7. Keep JWT secret secure
8. Use strong admin password
9. Log all API requests
10. Implement request signing for sensitive operations

---

## Testing with cURL

### Admin Login
```bash
curl -X POST http://localhost:5000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@moviebooking.com","password":"Admin@123"}'
```

### Get Movies
```bash
curl -X GET http://localhost:5000/api/movies
```

### Get Shows
```bash
curl -X GET http://localhost:5000/api/shows/1
```

### Create Booking
```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"showId":1,"seats":[{"row":"A","number":1}]}'
```

---

## Pagination
Not currently implemented. For future versions:
```
GET /api/bookings?page=1&limit=10
```

Response would include:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}
```
