import { Request, Response } from 'express';
import { NotificacionService } from '../../services/notificacion/notificacion.service';

const notifService = new NotificacionService();

export class NotificacionController {

    static async getAll(req: Request, res: Response) {
        try {
            const list = await notifService.getAllNotificaciones();
            res.json(list);
        } catch (error: any) {
            res.status(500).json({ message: error.message || 'Error al obtener notificaciones' });
        }
    }

    static async create(req: Request, res: Response) {
        try {
            const { usuario, accion, paciente, authorId } = req.body;
            if (!usuario || !accion || !paciente || authorId === undefined) {
                return res.status(400).json({ message: 'Todos los campos son obligatorios' });
            }

            const parsedAuthorId = Number(authorId);
            if (isNaN(parsedAuthorId)) {
                return res.status(400).json({ message: 'El authorId debe ser un número válido' });
            }

            const notif = await notifService.createNotificacion(usuario, accion, paciente, parsedAuthorId);
            res.status(201).json(notif);
        } catch (error: any) {
            res.status(400).json({ message: error.message || 'Error al registrar la notificación' });
        }
    }

    static async markRead(req: Request, res: Response) {
        try {
            const { userId } = req.body;
            if (userId === undefined) {
                return res.status(400).json({ message: 'El userId es obligatorio' });
            }

            const parsedUserId = Number(userId);
            if (isNaN(parsedUserId)) {
                return res.status(400).json({ message: 'El userId debe ser un número válido' });
            }

            await notifService.markAllAsRead(parsedUserId);
            res.json({ message: 'Notificaciones marcadas como leídas' });
        } catch (error: any) {
            res.status(400).json({ message: error.message || 'Error al actualizar notificaciones' });
        }
    }
}
