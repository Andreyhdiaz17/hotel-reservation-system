import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores
api.interceptors.response.use(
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

// ================== Auth API ==================
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),

  // 🔹 Nuevas funciones para Dashboard
  getStats: () => api.get('/auth/stats'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// ================== Rooms API ==================
export const roomsAPI = {
  getAll: () => api.get('/rooms'),
  getAvailable: (checkIn, checkOut) =>
    api.get(`/rooms/available?checkIn=${checkIn}&checkOut=${checkOut}`),
  getById: (id) => api.get(`/rooms/${id}`),
  getTypes: () => api.get('/rooms/types'),

  // 🔹 Nuevas funciones usadas en Home.js y Rooms.js
  getFeatured: () => api.get('/rooms/featured'),
  search: (query) => api.get(`/rooms/search?${query}`),
  checkAvailability: (id, checkIn, checkOut) =>
    api.get(`/rooms/${id}/availability?checkIn=${checkIn}&checkOut=${checkOut}`),
};

// ================== Reservations API ==================
export const reservationsAPI = {
  create: (reservationData) => api.post('/reservations', reservationData),
  getMyReservations: () => api.get('/reservations/my'),
  getAll: () => api.get('/reservations/all'),
  getById: (id) => api.get(`/reservations/${id}`),
  updateStatus: (id, status) =>
    api.patch(`/reservations/${id}/status`, { status }),
  cancel: (id) => api.patch(`/reservations/${id}/cancel`),

  // 🔹 Alias para compatibilidad con tu código
  bookRoom: (reservationData) => api.post('/reservations', reservationData),
  getUserReservations: () => api.get('/reservations/my'),
  getRecent: () => api.get('/reservations/recent'),
};

export default api;
