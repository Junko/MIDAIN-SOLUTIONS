import { Router } from 'express';

// --- Auth ---
import authRoutes from './auth/auth.route';
// --- Pacientes ---
import pacienteRoutes from './paciente/paciente.route';
// --- Notificaciones ---
import notificacionRoutes from './notificacion/notificacion.route';

const router = Router();

router.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});

// --- Auth ---
router.use('/auth', authRoutes);
// --- Pacientes ---
router.use('/paciente', pacienteRoutes);
// --- Notificaciones ---
router.use('/notificaciones', notificacionRoutes);

export default router;
