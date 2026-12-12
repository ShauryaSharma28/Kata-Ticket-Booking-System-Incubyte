import { Request, Response } from 'express';

/** Fallback handler for any route that no router matched. */
export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ message: 'Route not found' });
}
