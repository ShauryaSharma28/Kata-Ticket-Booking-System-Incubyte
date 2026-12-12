import type { Request, Response } from 'express';
import type { BookingService } from '../services/bookingService';

/** HTTP layer for bookings. req.user is set by authenticate; bodies are pre-validated. */
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  book = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const booking = await this.bookingService.book(req.user!.userId, req.params.id, req.body.tickets);
    res.status(201).json(booking);
  };

  listMine = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.bookingService.listForUser(req.user!.userId));
  };

  cancel = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    res.json(await this.bookingService.cancel(req.user!.userId, req.params.id));
  };
}
