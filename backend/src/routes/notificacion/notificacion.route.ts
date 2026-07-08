import { Router } from 'express';
import { NotificacionController } from '../../controllers/notificacion/notificacion.controller';

const router = Router();

router.get('/', NotificacionController.getAll);
router.post('/', NotificacionController.create);
router.post('/mark-read', NotificacionController.markRead);

export default router;
