
import api from './axios';

export function createBooking(bookingData) {
  return api.post('/bookings', bookingData);
}

export function getMyBookings() {
  return api.get('/bookings');
}

export function cancelBooking(bookingId) {
  return api.delete(`/bookings/${bookingId}`);
}
