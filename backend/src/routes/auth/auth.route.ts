import { Router } from 'express';
import { AuthController } from '../../controllers/auth/auth.controller';

const router = Router();
const authController = new AuthController();

router.post('/login', (req, res) => authController.login(req, res));
router.post('/register', (req, res) => authController.register(req, res));
router.get('/users', (req, res) => authController.getAllUsers(req, res));
router.put('/users/:id', (req, res) => authController.update(req, res));
router.delete('/users/:id', (req, res) => authController.delete(req, res));

export default router;
