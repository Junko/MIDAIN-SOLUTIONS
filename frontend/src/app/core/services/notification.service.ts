import { Injectable, inject, signal, computed } from '@angular/core';
import { PacienteNotification } from '../models/paciente.model';
import { AuthService } from './auth.service';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);

  // Notifications list signal
  readonly notifications = signal<PacienteNotification[]>([]);

  // Computed list of notifications filtered by user role and registration date
  readonly filteredNotifications = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return [];

    let list = this.notifications();

    // Filter notifications based on user's registration date
    if (user.fechaRegistro) {
      const regParts = user.fechaRegistro.split('-');
      if (regParts.length === 3) {
        const regYear = parseInt(regParts[0], 10);
        const regMonth = parseInt(regParts[1], 10) - 1;
        const regDay = parseInt(regParts[2], 10);
        const regDate = new Date(regYear, regMonth, regDay, 0, 0, 0);

        list = list.filter(n => {
          const parts = n.fecha.split(' ');
          if (parts.length >= 1) {
            const dateParts = parts[0].split('/');
            if (dateParts.length === 3) {
              const notifYear = parseInt(dateParts[2], 10);
              const notifMonth = parseInt(dateParts[1], 10) - 1;
              const notifDay = parseInt(dateParts[0], 10);
              const notifDate = new Date(notifYear, notifMonth, notifDay, 0, 0, 0);
              return notifDate.getTime() >= regDate.getTime();
            }
          }
          return true;
        });
      }
    }

    if (user.rol === 'doctor') {
      // Doctor only sees admin/superadmin actions (non-doctor authors)
      return list.filter(n => !n.usuario.startsWith('El doctor'));
    } else if (user.rol === 'admin') {
      // Admin only sees doctor actions
      return list.filter(n => n.usuario.startsWith('El doctor'));
    } else {
      // Superadmin sees all notifications
      return list;
    }
  });

  // Computed unread notifications count for the current logged in user
  readonly unreadCount = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return 0;
    
    return this.filteredNotifications().filter(n => !n.leidoPor.includes(user.id)).length;
  });

  constructor() {
    this.loadNotifications();
  }

  // Load from backend API
  loadNotifications(): void {
    this.api.get<PacienteNotification[]>('notificaciones').subscribe({
      next: (list) => {
        this.notifications.set(list || []);
      },
      error: (err) => {
        console.error('Error al cargar notificaciones desde el backend:', err);
      }
    });
  }

  // Add a new change notification log to backend
  addNotification(accion: string, pacienteNombre: string): void {
    const user = this.authService.currentUser();
    if (!user) return;

    const payload = {
      usuario: user.rol === 'doctor' ? `El doctor ${user.nombre}` : `El administrador ${user.nombre}`,
      accion: accion,
      paciente: pacienteNombre,
      authorId: parseInt(user.id, 10)
    };

    this.api.post<PacienteNotification>('notificaciones', payload).subscribe({
      next: (newNotif) => {
        // Update local signal immediately by adding it to the front
        this.notifications.update(list => [newNotif, ...list]);
      },
      error: (err) => {
        console.error('Error al agregar notificación en el backend:', err);
      }
    });
  }

  // Mark all notifications as read for the current user in backend
  markAllAsRead(): void {
    const user = this.authService.currentUser();
    if (!user) return;

    const payload = {
      userId: parseInt(user.id, 10)
    };

    this.api.post<any>('notificaciones/mark-read', payload).subscribe({
      next: () => {
        // Update local signal to include current user ID in leidoPor
        this.notifications.update(list => 
          list.map(n => {
            if (!n.leidoPor.includes(user.id)) {
              return {
                ...n,
                leidoPor: [...n.leidoPor, user.id]
              };
            }
            return n;
          })
        );
      },
      error: (err) => {
        console.error('Error al marcar notificaciones como leídas en el backend:', err);
      }
    });
  }
}
