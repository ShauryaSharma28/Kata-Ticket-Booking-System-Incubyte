import { Route, Routes } from 'react-router';
import { AuthProvider } from './auth/AuthContext';
import { RequireAuth } from './auth/guards';
import { AppLayout } from './components/layout/AppLayout';
import { AuroraBackground } from './components/layout/AuroraBackground';
import { ToastProvider } from './components/ui/Toast';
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
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
