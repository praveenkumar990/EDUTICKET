import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor — attach auth token + log in dev mode
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('eduticket_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (import.meta.env.DEV) {
      console.log(
        `📤 [${config.method?.toUpperCase()}] ${config.baseURL}${config.url}`,
        config.data || ''
      );
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — extract error messages
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const serverMessage =
        error.response.data?.message || 'An unexpected error occurred';
      const enhancedError = new Error(serverMessage);
      enhancedError.status = error.response.status;
      enhancedError.data = error.response.data;
      return Promise.reject(enhancedError);
    } else if (error.request) {
      const networkError = new Error(
        'Unable to connect to server. Please try again.'
      );
      networkError.status = 0;
      return Promise.reject(networkError);
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ───────────────────────────────────────────
export const loginUser = (payload) => axiosClient.post('/api/auth/login', payload);
export const registerUser = (payload) => axiosClient.post('/api/auth/register', payload);
export const getUserProfile = () => axiosClient.get('/api/auth/profile');
export const updateUserProfile = (payload) => axiosClient.put('/api/auth/profile', payload);

// ─── Events API ─────────────────────────────────────────
export const getEvents = () => axiosClient.get('/api/event');
export const createEvent = (payload) => axiosClient.post('/api/event', payload);
export const updateEvent = (id, payload) => axiosClient.put(`/api/event/${id}`, payload);
export const deleteEvent = (id) => axiosClient.delete(`/api/event/${id}`);

// ─── Bookings API ───────────────────────────────────────
export const createBooking = (payload) => axiosClient.post('/api/book', payload);
export const processPayment = (bookingId) => axiosClient.post(`/api/book/${bookingId}/pay`);
export const getMyBookings = () => axiosClient.get('/api/book/my');
export const getAllBookings = () => axiosClient.get('/api/book/all');

// ─── Admin API ──────────────────────────────────────────
export const getAdminStats = () => axiosClient.get('/api/admin/stats');

export default axiosClient;
