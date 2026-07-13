import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PacienteService } from '../../../core/services/paciente.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { UiService } from '../../../core/services/ui.service';
import { Paciente } from '../../../core/models/paciente.model';
import * as XLSX from 'xlsx-js-style';

@Component({
  selector: 'app-paciente-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="space-y-6 font-sans">
      <!-- Upper Section: Title and Main Actions -->
      <div class="flex justify-between items-center no-print">
        <div>
          <h1 class="text-xl font-bold text-slate-900 tracking-tight">Directorio de Expedientes Médicos</h1>
        </div>
        <div class="flex items-center gap-3">
          <!-- Export Button (Always visible) -->
          <button 
            (click)="exportToExcel()"
            class="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
          >
            <svg class="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exportar Excel (.xlsx)
          </button>

          <!-- Register Patient Button (Admin/Superadmin only) -->
          <a 
            *ngIf="!authService.isDoctor()"
            routerLink="/dashboard/paciente/new"
            class="flex items-center gap-2 px-3 py-1.5 bg-[#0c406b] hover:bg-[#082849] border-0 rounded-md text-xs font-bold uppercase text-white transition-colors shadow-xs cursor-pointer"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Registrar Paciente
          </a>
        </div>
      </div>

      <!-- Filter Controls Card -->
      <div class="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-4 no-print">
        <div class="max-w-md">
          <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
            Búsqueda (Solicitud, Apellidos, DNI, Nombre)
          </label>
          <input 
            type="text" 
            [ngModel]="searchFilter()"
            (ngModelChange)="onSearchChange($event)"
            placeholder="Buscar por solicitud, apellidos, DNI, nombre..."
            class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-all text-slate-800"
          />
        </div>

        <!-- Filter Helpers -->
        <div class="flex justify-between items-center border-t border-slate-100 pt-3">
          <span class="text-xs text-slate-500 font-medium">
            Se encontraron <strong class="text-slate-700 font-bold">{{ totalCount() }}</strong> expedientes.
          </span>
          <button 
            *ngIf="hasFiltersActive()"
            (click)="clearFilters()"
            class="text-xs text-sky-600 hover:text-sky-700 font-bold flex items-center gap-1 cursor-pointer border-0 bg-transparent"
          >
            Limpiar Filtros
          </button>
        </div>
      </div>

      <!-- Main High-Density DataGrid Table -->
      <div class="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full border-collapse dense-table table-fixed">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200">
                <th class="w-20 text-slate-700 px-4 py-2.5 text-xs font-bold uppercase text-left">DNI</th>
                <th class="w-44 text-slate-700 px-4 py-2.5 text-xs font-bold uppercase text-left">Paciente</th>
                <th class="w-32 text-slate-700 px-4 py-2.5 text-xs font-bold uppercase text-left">Especialidad</th>
                <th class="text-slate-700 px-4 py-2.5 text-xs font-bold uppercase text-left">Diagnóstico Principal</th>
                <th class="w-28 text-slate-700 px-4 py-2.5 text-xs font-bold uppercase text-left">Fecha Cirugía</th>
                <th class="w-40 text-slate-700 px-4 py-2.5 text-xs font-bold uppercase text-left">Médico Tratante</th>
                <th class="w-28 text-slate-700 px-4 py-2.5 text-xs font-bold uppercase text-left">N° Solicitud</th>
                <th class="w-24 text-center text-slate-700 px-4 py-2.5 text-xs font-bold uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of paginatedPatients(); trackBy: trackByDni" class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                <td class="text-xs font-medium text-slate-800 px-4 py-2.5">{{ p.dni }}</td>
                <td class="text-xs font-medium text-slate-800 px-4 py-2.5" [title]="p.nombre + ' ' + p.apellido">
                  {{ formatPatientName(p.nombre, p.apellido) }}
                </td>
                <td class="text-xs font-medium text-slate-800 px-4 py-2.5">
                  <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                    {{ p.expediente.especialidad }}
                  </span>
                </td>
                <td class="max-w-xs truncate text-xs font-medium text-slate-800 px-4 py-2.5" [title]="p.expediente.diagnosticoPaciente">
                  {{ p.expediente.diagnosticoPaciente }}
                </td>
                <td class="text-xs font-medium text-slate-800 px-4 py-2.5">
                  <span *ngIf="p.expediente.fechaCirugia; else noCirugia">
                    {{ p.expediente.fechaCirugia | date:'dd/MM/yyyy':'UTC' }}
                  </span>
                  <ng-template #noCirugia>
                    <span class="text-slate-400 italic">No programada</span>
                  </ng-template>
                </td>
                <td class="max-w-[150px] truncate text-xs font-medium text-slate-800 px-4 py-2.5" [title]="p.expediente.medicoTratante">{{ p.expediente.medicoTratante }}</td>
                <td class="text-xs font-medium text-slate-800 px-4 py-2.5">{{ p.expediente.solicitudNro }}</td>
                <td class="text-center px-4 py-2.5">
                  <div class="flex items-center justify-center gap-1.5">
                    <!-- View medical record (Word/Print layout) -->
                    <a 
                      [routerLink]="['/dashboard/paciente/view', p.dni]"
                      title="Ver expediente completo"
                      class="p-1 text-slate-600 hover:text-sky-600 hover:bg-slate-100 rounded transition-colors"
                    >
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </a>

                    <!-- Edit patient/record -->
                    <a 
                      [routerLink]="['/dashboard/paciente/edit', p.dni]"
                      title="Editar expediente"
                      class="p-1 text-slate-600 hover:text-emerald-600 hover:bg-slate-100 rounded transition-colors"
                    >
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </a>

                    <!-- Delete button -->
                    <button 
                      *ngIf="!authService.isDoctor()"
                      (click)="onDeletePaciente(p.dni, p.nombre + ' ' + p.apellido)"
                      title="Eliminar expediente"
                      class="p-1 text-slate-600 hover:text-red-600 hover:bg-slate-100 rounded transition-colors cursor-pointer border-0 bg-transparent"
                    >
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <!-- Empty state -->
              <tr *ngIf="filteredPatients().length === 0">
                <td colspan="8" class="text-center py-8 text-slate-400 italic text-xs">
                  No se encontraron expedientes que coincidan con los filtros activos.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Controls -->
        <div class="flex justify-between items-center bg-slate-50 border-t border-slate-200 px-6 py-3.5 text-xs select-none no-print">
          <div class="text-slate-500 font-medium">
            Mostrando <strong class="text-slate-700 font-bold">{{ getStartIndex() }}-{{ getEndIndex() }}</strong> de <strong class="text-slate-700 font-bold">{{ filteredPatients().length }}</strong> expedientes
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

      <!-- Delete Confirmation Modal -->
      <div *ngIf="showDeleteModal()" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 no-print">
        <div class="bg-white border border-slate-900 rounded-lg p-5 max-w-sm w-full shadow-lg space-y-4">
          <div class="flex items-center gap-2.5">
            <svg class="h-5 w-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 class="font-bold text-slate-900 text-sm">
              Confirmar Eliminación
            </h3>
          </div>
          
          <p class="text-xs text-slate-600 leading-normal">
            ¿Está seguro de que desea eliminar el expediente de <strong>{{ nameToDelete() }}</strong>? Esta acción no se puede deshacer y borrará permanentemente todos sus datos clínicos asociados.
          </p>

          <div class="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              (click)="cancelDelete()" 
              class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              (click)="confirmDelete()" 
              class="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-bold cursor-pointer border-0"
            >
              Eliminar
            </button>
          </div>
        </div>
      </div>

    </div>
  `
})
export class PacienteListComponent implements OnInit {
  protected readonly pacienteService = inject(PacienteService);
  protected readonly authService = inject(AuthService);
  protected readonly notificationService = inject(NotificationService);
  protected readonly uiService = inject(UiService);
  private readonly route = inject(ActivatedRoute);

  // Filter signals
  searchFilter = signal('');

  // Pagination signals
  currentPage = signal(1);
  pageSize = signal(10);

  // Delete modal signals
  showDeleteModal = signal(false);
  dniToDelete = signal('');
  nameToDelete = signal('');

  // Computed filter results
  readonly filteredPatients = computed(() => {
    const rawQuery = this.searchFilter();
    const query = this.normalizeString(rawQuery).trim();
    const allPatients = this.pacienteService.pacientes();

    return allPatients.filter(p => {
      // Search text match (by DNI, names/apellido, or Nro de solicitud) - Accent and Case Insensitive
      const nameNormalized = this.normalizeString(`${p.nombre} ${p.apellido}`);
      const dniMatch = p.dni.includes(query);
      const nameMatch = nameNormalized.includes(query);
      const solicitudNormalized = this.normalizeString(p.expediente?.solicitudNro || '');
      const solicitudMatch = solicitudNormalized.includes(query);
      
      return !query || nameMatch || dniMatch || solicitudMatch;
    });
  });

  readonly totalCount = computed(() => this.filteredPatients().length);

  readonly paginatedPatients = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    const end = start + this.pageSize();
    return this.filteredPatients().slice(start, end);
  });

  readonly totalPages = computed(() => {
    return Math.ceil(this.filteredPatients().length / this.pageSize()) || 1;
  });

  ngOnInit(): void {
    // Force patient list reload on init to ensure fresh data and counts
    this.pacienteService.loadPatients();
    this.pacienteService.loadSystemUsers();

    // Watch for query parameters from header global search
    this.route.queryParams.subscribe(params => {
      if (params['searchDni']) {
        this.searchFilter.set(params['searchDni']);
        this.currentPage.set(1);
      }
    });
  }

  onSearchChange(val: string): void {
    this.searchFilter.set(val);
    this.currentPage.set(1);
  }

  hasFiltersActive(): boolean {
    return !!this.searchFilter();
  }

  clearFilters(): void {
    this.searchFilter.set('');
    this.currentPage.set(1);
  }

  normalizeString(str: string): string {
    if (!str) return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  formatPatientName(nombre: string, apellido: string): string {
    const fullName = `${nombre} ${apellido}`;
    if (fullName.length <= 25) {
      return fullName;
    }
    const first = nombre.trim().split(' ')[0];
    const surnameParts = apellido.trim().split(' ');
    const last = surnameParts[surnameParts.length - 1];
    return `${first} ${last}...`;
  }

  trackByDni(index: number, patient: Paciente): string {
    return patient.dni;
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
    if (this.filteredPatients().length === 0) return 0;
    return (this.currentPage() - 1) * this.pageSize() + 1;
  }

  getEndIndex(): number {
    const end = this.currentPage() * this.pageSize();
    const total = this.filteredPatients().length;
    return end > total ? total : end;
  }

  onDeletePaciente(dni: string, fullName: string): void {
    this.dniToDelete.set(dni);
    this.nameToDelete.set(fullName);
    this.showDeleteModal.set(true);
  }

  cancelDelete(): void {
    this.showDeleteModal.set(false);
    this.dniToDelete.set('');
    this.nameToDelete.set('');
  }

  confirmDelete(): void {
    const dni = this.dniToDelete();
    const fullName = this.nameToDelete();
    
    this.uiService.showLoading();
    this.pacienteService.deletePatient(dni).subscribe({
      next: () => {
        this.uiService.hideLoading();
        this.notificationService.addNotification('eliminó el expediente médico', fullName);
        this.uiService.showToast('Expediente clínico eliminado exitosamente.', 'success');
        this.cancelDelete();
      },
      error: (err) => {
        this.uiService.hideLoading();
        console.error('Error al eliminar paciente:', err);
        this.uiService.showToast('Ocurrió un error al intentar eliminar el expediente del paciente.', 'error');
        this.cancelDelete();
      }
    });
  }

  exportToExcel(): void {
    const listToExport = this.filteredPatients();
    if (listToExport.length === 0) {
      this.uiService.showToast('No hay registros filtrados para exportar.', 'info');
      return;
    }

    // Format fields flatly for optimal Excel usability
    const rows = listToExport.map(p => ({
      'DNI': p.dni,
      'Nombre': p.nombre,
      'Apellido': p.apellido,
      'Fecha Nacimiento': p.fechaNacimiento,
      'Edad': p.edad,
      'Sexo': p.sexo,
      'Teléfono': p.telefono,
      'Correo': p.correo,
      'Dirección': p.direccion,
      'Solicitud Nro': p.expediente.solicitudNro,
      'Especialidad': p.expediente.especialidad,
      'Médico Tratante': p.expediente.medicoTratante,
      'Fecha Evaluación': p.expediente.fechaEvaluacion,
      'Diagnóstico': p.expediente.diagnosticoPaciente,
      'Otras Observaciones (Diagnóstico)': p.expediente.otrasObservacionesDiagnostico || '',
      'Procedimiento Quirúrgico': p.expediente.procedimientoQuirurgico,
      'Otras Observaciones (Procedimiento)': p.expediente.otrasObservacionesProcedimiento || '',
      'Fecha Cirugía': p.expediente.fechaCirugia || 'N/A',
      'Ubicación Física': p.expediente.ubicacionFisica,
      'Carta de Garantía Inicial': p.expediente.cartaGarantia1.nroCarta || 'N/A',
      'Monto Aprobado Inicial': p.expediente.cartaGarantia1.montoAprobado || 0,
      'Carta de Garantía Ampliación': p.expediente.cartaGarantia2.nroCarta || 'N/A',
      'Monto Aprobado Ampliación': p.expediente.cartaGarantia2.montoAprobado || 0,
      'Factura N°': p.expediente.factura.nroFactura || 'N/A',
      'Factura Fecha': p.expediente.factura.fecha || 'N/A',
      'Monto Facturado': p.expediente.factura.montoFacturado || 0
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Expedientes');
    
    // Auto-fit column widths for a clean presentation
    const maxLens = Object.keys(rows[0] || {}).map(() => 15); // default width 15
    rows.forEach(row => {
      Object.values(row).forEach((val, colIndex) => {
        const len = String(val ?? '').length;
        if (len > maxLens[colIndex]) {
          maxLens[colIndex] = Math.min(len + 2, 40); // cap column width to 40
        }
      });
    });
    worksheet['!cols'] = maxLens.map(w => ({ wch: w }));

    // Apply borders and style framing to all cells in the sheet range
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:A1');
    for (let r = range.s.r; r <= range.e.r; ++r) {
      for (let c = range.s.c; c <= range.e.c; ++c) {
        const cellAddress = XLSX.utils.encode_cell({ r, c });
        if (!worksheet[cellAddress]) {
          worksheet[cellAddress] = { t: 's', v: '' }; // create cell if empty/undefined
        }
        const cell = worksheet[cellAddress];
        const isHeader = r === 0;

        if (isHeader) {
          cell.s = {
            fill: {
              fgColor: { rgb: '0C406B' } // signature navy color
            },
            font: {
              name: 'Arial',
              sz: 10,
              bold: true,
              color: { rgb: 'FFFFFF' }
            },
            alignment: {
              vertical: 'center',
              horizontal: 'center',
              wrapText: true
            },
            border: {
              top: { style: 'thin', color: { rgb: '000000' } },
              bottom: { style: 'medium', color: { rgb: '000000' } },
              left: { style: 'thin', color: { rgb: '000000' } },
              right: { style: 'thin', color: { rgb: '000000' } }
            }
          };
        } else {
          cell.s = {
            font: {
              name: 'Arial',
              sz: 9
            },
            alignment: {
              vertical: 'center',
              horizontal: 'left'
            },
            border: {
              top: { style: 'thin', color: { rgb: '000000' } },
              bottom: { style: 'thin', color: { rgb: '000000' } },
              left: { style: 'thin', color: { rgb: '000000' } },
              right: { style: 'thin', color: { rgb: '000000' } }
            }
          };
        }
      }
    }

    XLSX.writeFile(workbook, 'expedientes_hospitalarios.xlsx');
  }
}
