import { Route, Routes } from 'react-router';
import { AuthProvider } from './auth/AuthContext';
import { RequireAdmin, RequireAuth } from './auth/guards';
import { AppLayout } from './components/layout/AppLayout';
import { AuroraBackground } from './components/layout/AuroraBackground';
import { ToastProvider } from './components/ui/Toast';
import { AdminEventsPage } from './pages/admin/AdminEventsPage';
import { CreateEventPage } from './pages/admin/CreateEventPage';
import { EditEventPage } from './pages/admin/EditEventPage';
import { BookingConfirmationPage } from './pages/BookingConfirmationPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { HomeRoute } from './pages/HomeRoute';
import { LoginPage } from './pages/LoginPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RegisterPage } from './pages/RegisterPage';

/** Top-level providers and the route table. */
export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AuroraBackground />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<AppLayout />}>
            <Route index element={<HomeRoute />} />
            <Route element={<RequireAuth />}>
              <Route path="events/:id" element={<EventDetailsPage />} />
              <Route path="booking-confirmed" element={<BookingConfirmationPage />} />
              <Route path="bookings" element={<MyBookingsPage />} />
            </Route>
            <Route element={<RequireAdmin />}>
              <Route path="admin" element={<AdminEventsPage />} />
              <Route path="admin/events/new" element={<CreateEventPage />} />
              <Route path="admin/events/:id/edit" element={<EditEventPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
