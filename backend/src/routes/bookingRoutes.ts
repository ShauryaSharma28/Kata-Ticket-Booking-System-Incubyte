import { Router } from 'express';
import type { BookingController } from '../controllers/bookingController';
import { authenticate } from '../middleware/authenticate';
import { validateBody } from '../middleware/validateBody';
import type { TokenService } from '../services/tokenService';
import { bookTicketsSchema } from '../validation/bookingSchemas';

/**
 * Booking routes, mounted at /api. Authentication is applied per route rather
 * than with router.use, so it never touches other /api paths such as /api/auth.
 */
export function bookingRoutes(controller: BookingController, tokens: TokenService): Router {
  const router = Router();
  const requireLogin = authenticate(tokens);

  router.post('/events/:id/book', requireLogin, validateBody(bookTicketsSchema), controller.book);
  router.get('/bookings/me', requireLogin, controller.listMine);
  router.post('/bookings/:id/cancel', requireLogin, controller.cancel);

  return router;
}
