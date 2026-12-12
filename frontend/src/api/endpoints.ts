import { http } from './client';
import type { AdminBooking, Booking, EventItem, EventPayload, Overview, SearchFilters, Session } from './types';

const data = <T>(request: Promise<{ data: T }>) => request.then((response) => response.data);

export const authApi = {
  login: (body: { email: string; password: string }) => data<Session>(http.post('/auth/login', body)),
  register: (body: { name: string; email: string; password: string }) => data<Session>(http.post('/auth/register', body)),
};

export const eventsApi = {
  search: (filters: SearchFilters = {}) => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    const url = Object.keys(params).length ? '/events/search' : '/events';
    return data<{ events: EventItem[] }>(http.get(url, { params })).then((r) => r.events);
  },
  get: (id: string | number) => data<{ event: EventItem }>(http.get(`/events/${id}`)).then((r) => r.event),
  create: (body: EventPayload) => data<{ event: EventItem }>(http.post('/events', body)).then((r) => r.event),
  update: (id: number, body: Partial<EventPayload>) => data<{ event: EventItem }>(http.put(`/events/${id}`, body)).then((r) => r.event),
  remove: (id: number) => http.delete(`/events/${id}`).then(() => undefined),
  addSeats: (id: number, seats: number) => data<{ event: EventItem }>(http.post(`/events/${id}/add-seats`, { seats })).then((r) => r.event),
  book: (id: number, tickets: number) => data<{ booking: Booking }>(http.post(`/events/${id}/book`, { tickets })).then((r) => r.booking),
};

export const bookingsApi = {
  mine: () => data<{ bookings: Booking[] }>(http.get('/bookings/me')).then((r) => r.bookings),
  get: (id: string) => data<{ booking: Booking }>(http.get(`/bookings/${id}`)).then((r) => r.booking),
  cancel: (id: number) => data<{ booking: Booking }>(http.post(`/bookings/${id}/cancel`)).then((r) => r.booking),
};

export const adminApi = {
  overview: () => data<Overview>(http.get('/admin/overview')),
  events: () => data<{ events: EventItem[] }>(http.get('/admin/events')).then((r) => r.events),
  bookings: () => data<{ bookings: AdminBooking[] }>(http.get('/admin/bookings')).then((r) => r.bookings),
};
