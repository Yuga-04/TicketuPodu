import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useEffect } from 'react';

// Pages
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import HomePage from './pages/HomePage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import SeatSelectionPage from './pages/SeatSelectionPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import MyBookingsPage from './pages/MyBookingsPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import Navbar from './components/Navbar';

function PrivateRoute({ children, requiredRole = null }) {
  const { isAuthenticated, role } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/" />;
  }

  return children;
}

function App() {
  const { token, isAuthenticated } = useAuthStore();

  useEffect(() => {
    // Check if token exists in localStorage on app load
    const storedToken = localStorage.getItem('token');
    if (storedToken && !isAuthenticated) {
      // Token exists but not in store, it will be restored by persistence middleware
    }
  }, []);

  return (
    <Router>
      {isAuthenticated && <Navbar />}
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" /> : <LoginPage />}
        />
        <Route
          path="/signup"
          element={isAuthenticated ? <Navigate to="/" /> : <SignupPage />}
        />
        <Route
          path="/forgot-password"
          element={
            isAuthenticated ? <Navigate to="/" /> : <ForgotPasswordPage />
          }
        />
        <Route
          path="/admin/login"
          element={
            isAuthenticated && useAuthStore.getState().role === 'admin' ? (
              <Navigate to="/admin/dashboard" />
            ) : (
              <AdminLoginPage />
            )
          }
        />

        {/* User Routes */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <HomePage />
            </PrivateRoute>
          }
        />
        <Route
          path="/movie/:movieId"
          element={
            <PrivateRoute>
              <MovieDetailsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/seats/:showId"
          element={
            <PrivateRoute>
              <SeatSelectionPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/confirmation/:bookingId"
          element={
            <PrivateRoute>
              <BookingConfirmationPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <PrivateRoute>
              <MyBookingsPage />
            </PrivateRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <PrivateRoute requiredRole="admin">
              <AdminDashboardPage />
            </PrivateRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
