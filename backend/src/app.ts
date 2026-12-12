import express, { Express } from 'express';
import cors from 'cors';
import { notFound } from './middleware/notFound';

/**
 * Builds the Express application without starting a server,
 * so tests can exercise it in-process with Supertest.
 */
export function createApp(): Express {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use(notFound);

  return app;
}
