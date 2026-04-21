import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  adminLogin: (email, password) =>
    apiClient.post('/api/admin/login', { email, password }),
  
  signup: (data) =>
    apiClient.post('/api/auth/signup', data),
  
  login: (email, password) =>
    apiClient.post('/api/auth/login', { email, password }),
  
  getSecurityQuestions: (email) =>
    apiClient.post('/api/auth/get-security-questions', { email }),
  
  resetPassword: (userId, newPassword, answers) =>
    apiClient.post('/api/auth/reset-password', { userId, newPassword, answers }),
};

// Movies API
export const moviesAPI = {
  getAll: () =>
    apiClient.get('/api/movies'),
  
  getShows: (movieId) =>
    apiClient.get(`/api/shows/${movieId}`),
  
  getSeats: (showId) =>
    apiClient.get(`/api/shows/${showId}/seats`),
};

// Bookings API
export const bookingsAPI = {
  create: (data) =>
    apiClient.post('/api/bookings', data),
  
  getByUser: (userId) =>
    apiClient.get(`/api/users/${userId}/bookings`),
};

// Admin API
export const adminAPI = {
  getBookings: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.movieId) params.append('movieId', filters.movieId);
    if (filters.showId) params.append('showId', filters.showId);
    if (filters.showDate) params.append('showDate', filters.showDate);
    return apiClient.get(`/api/admin/bookings?${params}`);
  },
  
  getShows: () =>
    apiClient.get('/api/admin/shows'),
  
  getShowDetails: (showId) =>
    apiClient.get(`/api/admin/shows/${showId}`),
  
  addMovie: (data) =>
    apiClient.post('/api/admin/movies', data),
  
  addShow: (data) =>
    apiClient.post('/api/admin/shows', data),


  getMovies: () =>
  apiClient.get('/api/admin/movies'),
};

export default apiClient;
