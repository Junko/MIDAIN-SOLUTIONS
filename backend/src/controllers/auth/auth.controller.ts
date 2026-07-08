import { Request, Response } from 'express';
import { AuthService } from '../../services/auth/auth.service';

const authService = new AuthService();

export class AuthController {
    async login(req: Request, res: Response) {
        const correo = req.body.correo || req.body.email;
        const contrasena = req.body.contrasena || req.body.password;

        if (!correo || !contrasena) {
            res.status(400).json({ message: 'El correo y la contraseña son obligatorios' });
            return;
        }

        try {
            const { token, user } = await authService.login(correo, contrasena);
            res.json({ token, user });
        } catch (error: any) {
            res.status(401).json({ message: error.message || 'Credenciales inválidas' });
        }
    }

    async register(req: Request, res: Response) {
        const { nombre, correo, rol, especialidad, contrasena } = req.body;

        if (!nombre || !correo || !rol) {
            res.status(400).json({ message: 'El nombre, correo y rol son obligatorios' });
            return;
        }

        try {
            const user = await authService.createUser({ nombre, correo, rol, especialidad, contrasena });
            res.status(201).json(user);
        } catch (error: any) {
            res.status(400).json({ message: error.message || 'Error al registrar usuario' });
        }
    }

    async getAllUsers(req: Request, res: Response) {
        try {
            const users = await authService.getAllUsers();
            res.json(users);
        } catch (error: any) {
            res.status(500).json({ message: error.message || 'Error al obtener usuarios' });
        }
    }

    async update(req: Request, res: Response) {
        const id = String(req.params.id);
        const { nombre, correo, rol, especialidad, contrasena } = req.body;

        try {
            const user = await authService.updateUser(id, { nombre, correo, rol, especialidad, contrasena });
            res.json(user);
        } catch (error: any) {
            res.status(400).json({ message: error.message || 'Error al actualizar usuario' });
        }
    }

    async delete(req: Request, res: Response) {
        const id = String(req.params.id);

        try {
            await authService.deleteUser(id);
            res.json({ message: 'Usuario eliminado exitosamente' });
        } catch (error: any) {
            res.status(400).json({ message: error.message || 'Error al eliminar usuario' });
        }
    }
}
