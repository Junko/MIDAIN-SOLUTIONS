import { Injectable, signal, computed, inject } from '@angular/core';
import { SystemUser } from '../models/paciente.model';
import { ApiService } from './api.service';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly SESSION_KEY = 'hosp_session_user';
  private readonly api = inject(ApiService);

  // Current logged in user state using Signals
  readonly currentUser = signal<SystemUser | null>(this.getStoredSession());
  readonly users = signal<SystemUser[]>([]);

  // Computed state for easy template checking
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly isSuperadmin = computed(() => this.currentUser()?.rol === 'superadmin');
  readonly isAdmin = computed(() => this.currentUser()?.rol === 'admin');
  readonly isDoctor = computed(() => this.currentUser()?.rol === 'doctor');

  constructor() {}

  // Attempt login with email and password (real API call)
  login(correo: string, contrasena: string): Observable<any> {
    return this.api.post<any>('auth/login', { correo, contrasena }).pipe(
      tap(res => {
        // res contains { token, user }
        localStorage.setItem('token', res.token);
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(res.user));
        this.currentUser.set(res.user);
      })
    );
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem('token');
  }

  // Update profile information for any user in backend and refresh local session
  updateSystemUserProfile(userId: string, nombre: string, correo: string, contrasena?: string): Observable<any> {
    const body: Partial<SystemUser> = { nombre, correo };
    if (contrasena) {
      body.contrasena = contrasena;
    }
    return this.updateSystemUser(userId, body).pipe(
      tap((updatedUser) => {
        const current = this.currentUser();
        if (current && current.id === userId) {
          const userSession: SystemUser = {
            ...current,
            nombre: updatedUser.nombre,
            correo: updatedUser.correo,
            especialidad: updatedUser.especialidad,
            rol: updatedUser.rol
          };
          this.currentUser.set(userSession);
          localStorage.setItem(this.SESSION_KEY, JSON.stringify(userSession));
        }
      })
    );
  }

  // Get list of all system users from backend database
  getSystemUsers(): Observable<SystemUser[]> {
    return this.api.get<SystemUser[]>('auth/users').pipe(
      tap(list => this.users.set(list || []))
    );
  }

  // Create a new system user in database
  createSystemUser(user: Omit<SystemUser, 'id' | 'fechaRegistro'>): Observable<any> {
    return this.api.post<any>('auth/register', user);
  }

  // Update an existing system user in database
  updateSystemUser(id: string, user: Partial<SystemUser>): Observable<any> {
    return this.api.put<any>(`auth/users/${id}`, user);
  }

  // Delete a system user from database
  deleteSystemUser(id: string): Observable<any> {
    return this.api.delete<any>(`auth/users/${id}`);
  }

  private getStoredSession(): SystemUser | null {
    const session = localStorage.getItem(this.SESSION_KEY);
    return session ? JSON.parse(session) : null;
  }
}
