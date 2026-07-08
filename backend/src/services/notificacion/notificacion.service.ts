import { AppDataSource } from '../../config/database';
import { Notificacion } from '../../entities/notificacion/notificacion.entity';

export class NotificacionService {
    private notifRepo = AppDataSource.getRepository(Notificacion);

    async getAllNotificaciones(): Promise<any[]> {
        const notifs = await this.notifRepo.find({
            order: { fecha: 'DESC' }
        });

        const formatDate = (date: Date): string => {
            const pad = (n: number) => n.toString().padStart(2, '0');
            const day = pad(date.getDate());
            const month = pad(date.getMonth() + 1);
            const year = date.getFullYear();
            const hours = pad(date.getHours());
            const minutes = pad(date.getMinutes());
            return `${day}/${month}/${year} ${hours}:${minutes}`;
        };

        return notifs.map(n => ({
            id: n.id.toString(),
            usuario: n.usuario,
            accion: n.accion,
            paciente: n.paciente,
            fecha: formatDate(n.fecha),
            leidoPor: n.leido_por ? n.leido_por.map(id => id.toString()) : []
        }));
    }

    async createNotificacion(usuario: string, accion: string, paciente: string, authorId: number): Promise<any> {
        const notif = new Notificacion();
        notif.usuario = usuario;
        notif.accion = accion;
        notif.paciente = paciente;
        notif.leido_por = [authorId];

        await this.notifRepo.save(notif);

        const formatDate = (date: Date): string => {
            const pad = (n: number) => n.toString().padStart(2, '0');
            const day = pad(date.getDate());
            const month = pad(date.getMonth() + 1);
            const year = date.getFullYear();
            const hours = pad(date.getHours());
            const minutes = pad(date.getMinutes());
            return `${day}/${month}/${year} ${hours}:${minutes}`;
        };

        return {
            id: notif.id.toString(),
            usuario: notif.usuario,
            accion: notif.accion,
            paciente: notif.paciente,
            fecha: formatDate(new Date()),
            leidoPor: notif.leido_por.map(id => id.toString())
        };
    }

    async markAllAsRead(userId: number): Promise<void> {
        const notifs = await this.notifRepo.find();
        
        for (const notif of notifs) {
            const currentRead = notif.leido_por || [];
            // Parse to numbers to compare cleanly
            const currentReadNums = currentRead.map(id => Number(id));
            if (!currentReadNums.includes(Number(userId))) {
                notif.leido_por = [...currentReadNums, Number(userId)];
                await this.notifRepo.save(notif);
            }
        }
    }
}
