import type { Request, Response } from 'express';
import type { EventService } from '../services/eventService';

/** Translates HTTP requests into EventService calls. Bodies are validated by middleware first. */
export class EventController {
  constructor(private readonly eventService: EventService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.eventService.create(req.body));
  };

  listUpcoming = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.eventService.listUpcoming());
  };

  getById = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    res.json(await this.eventService.getById(req.params.id));
  };
}
