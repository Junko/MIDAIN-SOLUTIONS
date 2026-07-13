import { Component, inject, signal, computed } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { UiService } from '../../../core/services/ui.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="h-16 bg-white border-b border-slate-900 flex items-center justify-between px-8 no-print shadow-xs z-20 relative">
      <!-- Clean Left Header Area -->
      <div></div>

      <!-- Right Area: Date, Notifications, and User profile dropdown -->
      <div class="flex items-center gap-6">
        
        <!-- Date display -->
        <span class="text-xs font-semibold text-slate-800 bg-slate-200 px-3 py-1 rounded-md border border-slate-300">
          {{ todayDate }}
        </span>

        <!-- Notification Bell Component -->
        <div class="relative">
          <button 
            (click)="toggleNotifications()"
            class="p-1.5 rounded-full hover:bg-slate-100 transition-colors relative focus:outline-none border border-slate-200 hover:border-slate-800 cursor-pointer"
            title="Notificaciones de cambios"
          >
            <!-- Bell Icon -->
            <svg class="h-5 w-5 text-slate-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            
            <!-- Red Badge Indicator -->
            <span 
              *ngIf="notificationService.unreadCount() > 0"
              class="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 bg-red-600 border-2 border-white rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-xs"
            >
              {{ notificationService.unreadCount() }}
            </span>
          </button>

          <!-- Notifications Dropdown List Overlay -->
          <div 
            *ngIf="showDropdown()"
            class="absolute right-0 mt-2 w-80 bg-white border border-slate-900 rounded-lg shadow-lg py-2 z-50 text-slate-800"
          >
            <div class="px-4 py-2 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-lg">
              <span class="text-xs font-bold text-slate-700">Cambios Recientes</span>
              <button 
                *ngIf="notificationService.unreadCount() > 0"
                (click)="markAllRead()"
                class="text-[10px] text-sky-600 hover:text-sky-800 font-bold hover:underline cursor-pointer"
              >
                Marcar leídas
              </button>
            </div>

            <!-- List -->
            <div class="max-h-72 overflow-y-auto divide-y divide-slate-100">
              <div 
                *ngFor="let n of unreadNotifications().slice(0, 6)"
                class="p-3 hover:bg-slate-50 transition-colors flex items-start gap-2"
                [class.bg-sky-50\/40]="isUnread(n)"
              >
                <!-- Blue dot indicator for unread -->
                <span 
                  *ngIf="isUnread(n)" 
                  class="w-2.5 h-2.5 bg-sky-500 rounded-full flex-shrink-0 mt-1"
                ></span>
                
                <div class="flex-1 min-w-0">
                  <p class="text-xs text-slate-700 leading-tight">
                    <strong class="text-slate-900">{{ n.usuario }}</strong> {{ n.accion }}
                  </p>
                  <p class="text-[10px] font-semibold text-slate-800 mt-1">
                    Paciente: {{ n.paciente }}
                  </p>
                  <span class="text-[9px] text-slate-400 block mt-0.5 font-medium">
                    {{ n.fecha }}
                  </span>
                </div>
              </div>

              <!-- Empty State -->
              <div 
                *ngIf="unreadNotifications().length === 0"
                class="p-4 text-center text-xs text-slate-400 italic"
              >
                No hay notificaciones de cambios.
              </div>
            </div>

            <!-- Dropdown Footer linking to all notifications -->
            <div class="px-4 py-2 border-t border-slate-100 text-center bg-slate-50 rounded-b-lg">
              <button 
                (click)="goToNotificationsHistory()"
                class="text-[10px] text-[#0c406b] hover:text-[#082849] font-bold hover:underline cursor-pointer w-full"
              >
                Ver todo el historial de cambios
              </button>
            </div>
          </div>
        </div>

        <!-- User profile badge with click-to-toggle dropdown -->
        <div class="relative">
          <button 
            (click)="toggleProfileMenu()"
            class="flex items-center gap-2 hover:bg-slate-100 p-1.5 rounded-lg border border-slate-300 hover:border-slate-800 cursor-pointer focus:outline-none transition-all"
            title="Opciones de perfil"
          >
            <!-- Circular avatar with initials -->
            <div class="w-8 h-8 rounded-full bg-[#0c406b] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
              {{ userInitials() }}
            </div>
            
            <!-- Fixed width text box, showing only the first name and truncating if too long -->
            <div class="text-left border-l border-slate-300 pl-2.5 w-24 flex flex-col justify-center">
              <span class="block text-xs font-bold text-slate-900 leading-tight truncate">
                {{ userFirstName() }}
              </span>
            </div>
            
            <!-- Down Arrow -->
            <svg class="h-3 w-3 text-slate-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <!-- Gmail/YouTube-style Profile Dropdown Menu Card -->
          <div 
            *ngIf="showProfileMenu()"
            class="absolute right-0 mt-2 w-72 bg-white border border-slate-900 rounded-lg shadow-lg py-4 px-4 z-50 text-slate-800 space-y-3.5"
          >
            <!-- User summary header -->
            <div class="flex flex-col items-center text-center space-y-2 border-b border-slate-200 pb-3">
              <div class="w-12 h-12 rounded-full bg-[#0c406b] text-white flex items-center justify-center font-bold text-base">
                {{ userInitials() }}
              </div>
              <div class="leading-tight">
                <h4 class="font-bold text-sm text-slate-900">{{ authService.currentUser()?.nombre }}</h4>
                <p class="text-[11px] text-slate-500 font-medium mt-0.5">{{ authService.currentUser()?.correo }}</p>
              </div>
              <div>
                <span [class]="getRoleBadgeClass(authService.currentUser()?.rol)">
                  {{ getRoleLabel(authService.currentUser()?.rol) }}
                </span>
              </div>
            </div>

            <!-- Action buttons -->
            <div class="flex flex-col gap-2 pt-0.5">
              <button 
                (click)="goToProfile()"
                class="w-full py-1.5 px-3 hover:bg-slate-100 border border-slate-300 rounded-md text-xs font-bold text-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <svg class="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Mi Perfil
              </button>
              
              <button 
                (click)="logout()"
                class="w-full py-1.5 px-3 bg-rose-50 hover:bg-rose-100 border border-rose-300 rounded-md text-xs font-bold text-rose-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>

      </div>
    </header>
  `
})
export class HeaderComponent {
  protected readonly authService = inject(AuthService);
  protected readonly notificationService = inject(NotificationService);
  protected readonly uiService = inject(UiService);
  private readonly router = inject(Router);

  showDropdown = signal(false);
  showProfileMenu = signal(false);

  unreadNotifications = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return [];
    return this.notificationService.filteredNotifications().filter(n => !n.leidoPor.includes(user.id));
  });

  get todayDate(): string {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date().toLocaleDateString('es-ES', options);
  }

  toggleNotifications(): void {
    this.showProfileMenu.set(false);
    this.showDropdown.update(v => !v);
  }

  toggleProfileMenu(): void {
    this.showDropdown.set(false);
    this.showProfileMenu.update(v => !v);
  }

  markAllRead(): void {
    this.notificationService.markAllAsRead();
  }

  isUnread(n: any): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    return !n.leidoPor.includes(user.id);
  }

  userInitials(): string {
    const name = this.authService.currentUser()?.nombre || '';
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  }

  getRoleLabel(rol?: string): string {
    if (rol === 'superadmin') return 'Superadmin';
    if (rol === 'admin') return 'Administrador';
    return 'Doctor';
  }

  getRoleBadgeClass(rol?: string): string {
    if (rol === 'superadmin') return 'px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-100';
    if (rol === 'admin') return 'px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100';
    return 'px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-100';
  }

  goToProfile(): void {
    this.showProfileMenu.set(false);
    this.router.navigate(['/dashboard/profile']);
  }

  goToNotificationsHistory(): void {
    this.showDropdown.set(false);
    this.router.navigate(['/dashboard/notificaciones']);
  }

  userFirstName(): string {
    const name = this.authService.currentUser()?.nombre || '';
    if (!name) return '';
    return name.trim().split(' ')[0];
  }

  logout(): void {
    this.showProfileMenu.set(false);
    this.uiService.showLoading();
    this.authService.logout();
    setTimeout(() => {
      window.location.reload();
    }, 800);
  }
}

