
import api from './axios';

export function getEvents(params = {}) {
  return api.get('/events', { params });
}

export function createEvent(eventData) {
  return api.post('/events', eventData);
}

export function updateEvent(eventId, eventData) {
  return api.put(`/events/${eventId}`, eventData);
}

export function deleteEvent(eventId) {
  return api.delete(`/events/${eventId}`);
}

export function addSeats(eventId, seats) {
  return api.patch(`/events/${eventId}/seats`, { seats });
}
