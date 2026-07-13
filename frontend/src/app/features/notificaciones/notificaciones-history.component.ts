import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../../core/services/notification.service';
import { AuthService } from '../../core/services/auth.service';
import { PacienteNotification } from '../../core/models/paciente.model';

@Component({
  selector: 'app-notificaciones-history',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="space-y-6 font-sans pb-16">
      
      <!-- Top Title Bar -->
      <div class="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 class="text-xl font-bold text-slate-900 tracking-tight">Notificaciones</h1>
        </div>
        <a 
          routerLink="/dashboard/paciente"
          class="px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          Volver al Directorio
        </a>
      </div>

      <!-- List of notifications -->
      <div class="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        
        <!-- Header Row -->
        <div class="grid grid-cols-12 gap-3 bg-slate-50 border-b border-slate-200 px-5 py-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
          <div class="col-span-3">Usuario Autor</div>
          <div class="col-span-1">Tipo de Acción</div>
          <div class="col-span-4">Detalle de Acción</div>
          <div class="col-span-2">Paciente Afectado</div>
          <div class="col-span-2 text-right">Fecha y Hora</div>
        </div>

        <!-- Body Rows -->
        <div class="divide-y divide-slate-100">
          
          <div 
            *ngFor="let n of paginatedList()"
            class="grid grid-cols-12 gap-3 px-5 py-3.5 items-center hover:bg-slate-50/50 transition-colors text-xs text-slate-700"
            [class.bg-sky-50\/20]="isNew(n)"
          >
            <!-- Author -->
            <div class="col-span-3 font-semibold text-slate-900 flex items-center gap-2">
              <!-- Colored circle depending on actor role -->
              <span 
                [class]="getActorIndicatorClass(n.usuario)" 
                class="w-2.5 h-2.5 rounded-full flex-shrink-0"
              ></span>
              <span class="truncate pr-2">{{ n.usuario }}</span>
            </div>

            <!-- Action Type -->
            <div class="col-span-1 flex items-center">
              <span [class]="getActionBadgeClass(n.accion)" class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex-shrink-0">
                {{ getActionVerb(n.accion) }}
              </span>
            </div>

            <!-- Action Detail (wrapping text, no truncation) -->
            <div class="col-span-4 pr-4 text-slate-600 whitespace-normal break-words leading-relaxed font-medium">
              {{ getActionDetail(n.accion) }}
            </div>

            <!-- Affected Patient -->
            <div class="col-span-2 font-bold text-slate-800 truncate">
              {{ n.paciente }}
            </div>

            <!-- Date and Time -->
            <div class="col-span-2 text-right font-medium text-slate-400 font-mono text-[11px]">
              {{ n.fecha }}
            </div>
          </div>

          <!-- Empty State -->
          <div *ngIf="filteredList().length === 0" class="p-12 text-center space-y-3">
            <svg class="h-12 w-12 text-slate-300 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h4 class="text-xs font-bold text-slate-800">No se encontraron registros</h4>
              <p class="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">
                No hay novedades registradas en el sistema.
              </p>
            </div>
          </div>

        </div>

        <!-- Pagination Controls -->
        <div *ngIf="filteredList().length > 0" class="flex justify-between items-center bg-slate-50 border-t border-slate-200 px-6 py-3.5 text-xs select-none no-print">
          <div class="text-slate-500 font-medium">
            Mostrando <strong class="text-slate-700 font-bold">{{ getStartIndex() }}-{{ getEndIndex() }}</strong> de <strong class="text-slate-700 font-bold">{{ filteredList().length }}</strong> notificaciones
          </div>
          <div class="flex gap-2">
            <button 
              type="button"
              (click)="prevPage()"
              [disabled]="currentPage() === 1"
              class="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Anterior
            </button>
            <span class="px-3 py-1.5 font-bold text-slate-800 flex items-center">
              Página {{ currentPage() }} de {{ totalPages() }}
            </span>
            <button 
              type="button"
              (click)="nextPage()"
              [disabled]="currentPage() === totalPages()"
              class="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Siguiente
            </button>
          </div>
        </div>

      </div>

    </div>
  `
})
export class NotificacionesHistoryComponent implements OnInit {
  protected readonly notificationService = inject(NotificationService);
  private readonly authService = inject(AuthService);

  // Use the service's filtered notifications list directly
  readonly filteredList = this.notificationService.filteredNotifications;

  // Pagination state signals
  readonly currentPage = signal(1);
  readonly pageSize = 10;

  readonly totalPages = computed(() => {
    return Math.ceil(this.filteredList().length / this.pageSize) || 1;
  });

  readonly paginatedList = computed(() => {
    const list = this.filteredList();
    const start = (this.currentPage() - 1) * this.pageSize;
    const end = start + this.pageSize;
    return list.slice(start, end);
  });

  ngOnInit(): void {
    // Automatically mark all notifications as read when entering this page
    this.notificationService.markAllAsRead();
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.set(this.currentPage() + 1);
    }
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.set(this.currentPage() - 1);
    }
  }

  getStartIndex(): number {
    if (this.filteredList().length === 0) return 0;
    return (this.currentPage() - 1) * this.pageSize + 1;
  }

  getEndIndex(): number {
    const end = this.currentPage() * this.pageSize;
    const total = this.filteredList().length;
    return end > total ? total : end;
  }

  isNew(n: PacienteNotification): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    return !n.leidoPor.includes(user.id);
  }

  getActorIndicatorClass(usuario: string): string {
    if (usuario.startsWith('El doctor')) {
      return 'bg-sky-500'; // Doctor
    }
    return 'bg-emerald-500'; // Admin / Superadmin
  }

  getActionVerb(accion: string): string {
    const lower = accion.toLowerCase();
    if (lower.includes('registró') || lower.includes('creó')) return 'Creación';
    if (lower.includes('eliminó') || lower.includes('borró')) return 'Eliminación';
    return 'Edición';
  }

  getActionBadgeClass(accion: string): string {
    const verb = this.getActionVerb(accion);
    if (verb === 'Creación') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    if (verb === 'Eliminación') return 'bg-rose-50 text-rose-700 border border-rose-200';
    return 'bg-amber-50 text-amber-700 border border-amber-200';
  }

  getActionDetail(accion: string): string {
    // Capitalize first letter and return
    return accion.charAt(0).toUpperCase() + accion.slice(1);
  }
}
