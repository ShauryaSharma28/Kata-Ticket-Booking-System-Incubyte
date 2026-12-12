import express, { Express } from 'express';
import cors from 'cors';
import { buildDependencies, type AppDependencies } from './container';
import { AuthController } from './controllers/authController';
import { BookingController } from './controllers/bookingController';
import { EventController } from './controllers/eventController';
import { authRoutes } from './routes/authRoutes';
import { bookingRoutes } from './routes/bookingRoutes';
import { eventRoutes } from './routes/eventRoutes';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';

/**
 * Builds the Express application without starting a server,
 * so tests can exercise it in-process with Supertest.
 */
export function createApp(deps: AppDependencies = buildDependencies()): Express {
  const app = express();

  app.use(cors({ origin: deps.corsOrigins }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes(new AuthController(deps.authService)));
  app.use('/api', bookingRoutes(new BookingController(deps.bookingService), deps.tokenService));
  app.use('/api/events', eventRoutes(new EventController(deps.eventService), deps.tokenService));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
