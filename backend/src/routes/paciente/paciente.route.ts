import { Router } from 'express';
import { PacienteController } from '../../controllers/paciente/paciente.controller';

const router = Router();

router.get('/all', PacienteController.getAll);
router.get('/total', PacienteController.getTotal);
router.get('/:dni', PacienteController.getByDni);
router.post('/register', PacienteController.register);
router.put('/:dni', PacienteController.update);
router.delete('/:dni', PacienteController.delete);

export default router;