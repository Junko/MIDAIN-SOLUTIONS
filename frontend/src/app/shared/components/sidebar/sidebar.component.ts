import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIf],
  template: `
    <div class="flex flex-col h-full bg-[#0c406b] text-white w-64 border-r border-slate-200">
      <!-- Brand Header -->
      <div class="h-16 flex items-center px-4 border-b border-blue-900 bg-[#082849] justify-center">
        <img src="/logo.png" alt="Corporación MIDAIN SOLUTIONS" class="max-h-12 w-auto object-contain" />
      </div>

      <!-- User Profile Summary -->
      <div class="p-6 border-b border-blue-900 bg-[#0c406b]/40">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-sky-500 flex items-center justify-center font-bold text-white text-base">
            {{ userInitials() }}
          </div>
          <div class="overflow-hidden">
            <h4 class="font-semibold text-sm truncate">{{ authService.currentUser()?.nombre }}</h4>
            <div class="mt-1">
              <span [class]="roleClass()">
                {{ roleName() }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Navigation Links -->
      <nav class="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <a routerLink="/dashboard/paciente" routerLinkActive="bg-[#074b81] text-sky-400" [routerLinkActiveOptions]="{exact: true}"
           class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:bg-[#074b81]/50 hover:text-white transition-colors font-medium">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          Directorio
        </a>

        <!-- Historial Cambios -->
        <a routerLink="/dashboard/notificaciones" routerLinkActive="bg-[#074b81] text-sky-400"
           class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:bg-[#074b81]/50 hover:text-white transition-colors font-medium">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Notificaciones
        </a>

        <!-- Register Patient (Admin and Superadmin only) -->
        <a *ngIf="!authService.isDoctor()" routerLink="/dashboard/paciente/new" routerLinkActive="bg-[#074b81] text-sky-400"
           class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:bg-[#074b81]/50 hover:text-white transition-colors font-medium">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Registrar Paciente
        </a>

        <!-- User Management (Superadmin only) -->
        <a *ngIf="authService.isSuperadmin()" routerLink="/dashboard/users" routerLinkActive="bg-[#074b81] text-sky-400"
           class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:bg-[#074b81]/50 hover:text-white transition-colors font-medium">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          Usuarios Sistema
        </a>


      </nav>

      <!-- Logout Action -->
      <div class="p-4 border-t border-blue-900 bg-[#082849]">
        <button (click)="logout()"
                class="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-rose-300 hover:bg-rose-950/40 hover:text-rose-200 transition-colors font-medium">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Cerrar Sesión
        </button>
      </div>
    </div>
  `
})
export class SidebarComponent {
  protected readonly authService = inject(AuthService);

  userInitials(): string {
    const name = this.authService.currentUser()?.nombre || '';
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  }

  roleName(): string {
    const rol = this.authService.currentUser()?.rol;
    if (rol === 'superadmin') return 'Superadmin';
    if (rol === 'admin') return 'Administrador';
    if (rol === 'doctor') return 'Doctor';
    return 'Usuario';
  }

  roleClass(): string {
    const rol = this.authService.currentUser()?.rol;
    if (rol === 'superadmin') return 'px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30';
    if (rol === 'admin') return 'px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
    return 'px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-sky-500/20 text-sky-300 border border-sky-500/30';
  }

  logout(): void {
    this.authService.logout();
    window.location.reload(); // Reload window to flush route states
  }
}
