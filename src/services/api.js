import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== Auth API ====================
export const authAPI = {
  sendOTP: (phone) => api.post('/auth/send-otp', { phone }),
  checkUserExists: (phone) => api.post('/auth/check-user', { phone }),
  signup: (userData) => api.post('/auth/signup', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  verifyOTP: (phone, otp, role, name) => api.post('/auth/verify-otp', { phone, otp, role, name }), // Legacy
};

// ==================== Rider API ====================
export const riderAPI = {
  getNearbyDrivers: (lat, lng, radius = 5000) =>
    api.get('/rider/nearby-drivers', { params: { lat, lng, radius } }),
  
  requestRide: (rideData) => api.post('/rider/request-ride', rideData),
  
  getTrip: (tripId) => api.get(`/rider/trip/${tripId}`),
  
  getHistory: () => api.get('/rider/history'),
  
  cancelRide: (rideId) => api.post(`/rider/cancel/${rideId}`),
  
  getPayment: (rideId) => api.get(`/rider/payment/${rideId}`),
  
  payRide: (rideId, paymentMethod) =>
    api.post(`/rider/payment/${rideId}/pay`, { paymentMethod }),
};

// ==================== Driver API ====================
export const driverAPI = {
  updateStatus: (isOnline, location = null) => 
    api.put('/driver/status', { isOnline, location }),
  
  getRequests: () => api.get('/driver/requests'),
  
  getRide: (rideId) => api.get(`/driver/ride/${rideId}`),
  
  acceptRide: (rideId) => api.post(`/driver/accept/${rideId}`),
  
  startRide: (rideId) => api.post(`/driver/start/${rideId}`),
  
  completeRide: (rideId) => api.post(`/driver/complete/${rideId}`),
  
  updateLocation: (lat, lng) => api.post('/driver/location', { lat, lng }),
};

// ==================== Admin API ====================
export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  
  getRides: () => api.get('/admin/rides'),
  
  getStats: () => api.get('/admin/stats'),
};

// ==================== Health Check ====================
export const healthCheck = () =>
  axios.get(`${API_URL.replace('/api', '')}/health`);

export default api;
