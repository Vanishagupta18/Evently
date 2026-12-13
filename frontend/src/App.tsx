import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { RequireAdmin, RequireAuth } from './auth/guards';
import { AdminLayout } from './components/layout/AdminLayout';
import { CustomerLayout } from './components/layout/CustomerLayout';
import { AddEventPage } from './pages/admin/AddEventPage';
import { AddSeatsPage } from './pages/admin/AddSeatsPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { EditEventPage } from './pages/admin/EditEventPage';
import { ManageEventsPage } from './pages/admin/ManageEventsPage';
import { OverviewPage } from './pages/admin/OverviewPage';
import { ConfirmationPage } from './pages/customer/ConfirmationPage';
import { DiscoveryPage } from './pages/customer/DiscoveryPage';
import { EventDetailsPage } from './pages/customer/EventDetailsPage';
import { LoginPage } from './pages/customer/LoginPage';
import { MyBookingsPage } from './pages/customer/MyBookingsPage';
import { NotFoundPage } from './pages/customer/NotFoundPage';
import { RegisterPage } from './pages/customer/RegisterPage';

export function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo?.(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin/login" element={<LoginPage admin />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<CustomerLayout />}>
        {/* Visitors can browse. Booking and bookings need an account. */}
        <Route path="/" element={<DiscoveryPage />} />
        <Route path="/events/:id" element={<EventDetailsPage />} />
        <Route element={<RequireAuth />}>
          <Route path="/bookings" element={<MyBookingsPage />} />
          <Route path="/bookings/:id/confirmation" element={<ConfirmationPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route element={<RequireAdmin />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="events" element={<ManageEventsPage />} />
          <Route path="events/new" element={<AddEventPage />} />
          <Route path="events/:id/edit" element={<EditEventPage />} />
          <Route path="events/:id/seats" element={<AddSeatsPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
