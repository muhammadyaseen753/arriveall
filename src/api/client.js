import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_URL });

// Attach admin JWT (if present) to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("arriveall_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Surface a consistent error message from any failure
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message || err.message || "Something went wrong. Please try again.";
    return Promise.reject(new Error(message));
  }
);

/* ---------------- Auth ---------------- */
export const login = (email, password) => api.post("/auth/login", { email, password }).then((r) => r.data);
export const register = (payload) => api.post("/auth/register", payload).then((r) => r.data);
export const getMe = () => api.get("/auth/me").then((r) => r.data);

/* ---------------- Hotels ---------------- */
export const getHotels = (params) => api.get("/hotels", { params }).then((r) => r.data);
export const getHotel = (id) => api.get(`/hotels/${id}`).then((r) => r.data);
export const createHotel = (payload) => api.post("/hotels", payload).then((r) => r.data);
export const updateHotel = (id, payload) => api.put(`/hotels/${id}`, payload).then((r) => r.data);
export const deleteHotel = (id) => api.delete(`/hotels/${id}`).then((r) => r.data);

/* ---------------- Bookings ---------------- */
export const createBooking = (payload) => api.post("/bookings", payload).then((r) => r.data);
export const getBookings = (params) => api.get("/bookings", { params }).then((r) => r.data);
export const getBooking = (id) => api.get(`/bookings/${id}`).then((r) => r.data);
export const updateBookingStatus = (id, payload) =>
  api.patch(`/bookings/${id}/status`, payload).then((r) => r.data);
export const trackBooking = (ref) => api.get(`/bookings/track/${ref}`).then((r) => r.data);

/* ---------------- Messages / Notifications ---------------- */
export const notifyGuestEmail = (bookingId, message) =>
  api.post(`/messages/${bookingId}/notify-guest/email`, { message }).then((r) => r.data);
export const notifyGuestWhatsapp = (bookingId, message) =>
  api.post(`/messages/${bookingId}/notify-guest/whatsapp`, { message }).then((r) => r.data);
export const contactHotel = (bookingId, channel, message) =>
  api.post(`/messages/${bookingId}/contact-hotel`, { channel, message }).then((r) => r.data);

export default api;
