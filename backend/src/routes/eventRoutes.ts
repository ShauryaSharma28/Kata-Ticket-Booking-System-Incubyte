import { Router } from 'express';
import type { EventController } from '../controllers/eventController';
import { authenticate } from '../middleware/authenticate';
import { requireAdmin } from '../middleware/requireAdmin';
import { validateBody } from '../middleware/validateBody';
import { validateQuery } from '../middleware/validateQuery';
import type { TokenService } from '../services/tokenService';
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
} from '../validation/eventSchemas';

/** Every events route needs a logged-in user; changes additionally need an admin. */
export function eventRoutes(controller: EventController, tokens: TokenService): Router {
  const router = Router();
  router.use(authenticate(tokens));

  router.get('/', controller.listUpcoming);
  router.post('/', requireAdmin, validateBody(createEventSchema), controller.create);
  // Must be registered before '/:id', otherwise "search" would be read as an event id.
  router.get('/search', validateQuery(searchEventsSchema), controller.search);
  router.get('/:id', controller.getById);
  router.put('/:id', requireAdmin, validateBody(updateEventSchema), controller.update);
  router.delete('/:id', requireAdmin, controller.delete);
  router.post('/:id/add-seats', requireAdmin, validateBody(addSeatsSchema), controller.addSeats);

  return router;
}
