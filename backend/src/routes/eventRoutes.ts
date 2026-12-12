import { Router } from 'express';
import type { EventController } from '../controllers/eventController';
import { authenticate } from '../middleware/authenticate';
import { requireAdmin } from '../middleware/requireAdmin';
import { validateBody } from '../middleware/validateBody';
import type { TokenService } from '../services/tokenService';
import { createEventSchema } from '../validation/eventSchemas';

/** Every events route needs a logged-in user; changes additionally need an admin. */
export function eventRoutes(controller: EventController, tokens: TokenService): Router {
  const router = Router();
  router.use(authenticate(tokens));

  router.get('/', controller.listUpcoming);
  router.post('/', requireAdmin, validateBody(createEventSchema), controller.create);
  router.get('/:id', controller.getById);

  return router;
}
