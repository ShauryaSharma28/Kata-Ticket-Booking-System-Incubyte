import type { Request, Response } from 'express';
import type { EventService } from '../services/eventService';

/** Translates HTTP requests into EventService calls. Bodies are validated by middleware first. */
export class EventController {
  constructor(private readonly eventService: EventService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.eventService.create(req.body));
  };
}
