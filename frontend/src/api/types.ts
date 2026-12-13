export interface User {
  id: number;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
}

export interface Session {
  token: string;
  user: User;
}

export interface EventItem {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  description: string;
  imageUrl: string | null;
  startsAt: string;
  timezone: string;
  price: number;
  capacity: number;
  seatsAvailable: number;
  isDeleted: boolean;
}

export type EventPayload = Pick<
  EventItem,
  'code' | 'name' | 'venue' | 'category' | 'description' | 'startsAt' | 'timezone' | 'price' | 'capacity' | 'imageUrl'
>;

export type SearchFilters = Partial<Record<'q' | 'category' | 'from' | 'to' | 'minPrice' | 'maxPrice', string>>;

export interface Booking {
  id: number;
  tickets: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: string;
  canCancel: boolean;
  event: EventItem;
}

export type AdminBooking = Booking & { customerName: string };

export interface Overview {
  totalEvents: number;
  categories: number;
  totalBookings: number;
  ticketsSold: number;
  bookingsLast7Days: number;
  upcomingEvents: number;
  upcomingNext30Days: number;
  availableSeats: number;
  totalCapacity: number;
}
