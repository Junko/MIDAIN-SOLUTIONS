import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { PacienteService } from '../../core/services/paciente.service';
import { UiService } from '../../core/services/ui.service';

@Component({
  selector: 'app-system-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="max-w-4xl mx-auto space-y-6 font-sans">
      <!-- Header -->
      <div>
        <h1 class="text-xl font-bold text-slate-800 tracking-tight">Configuración del Sistema</h1>
        <p class="text-xs text-slate-500 mt-1">
          Ajustes globales de la plataforma y utilidades de mantenimiento de base de datos.
        </p>
      </div>

      <!-- Settings Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <!-- Hospital Metadata Card (Left: 2 cols) -->
        <div class="md:col-span-2 bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
          <div class="border-b border-slate-100 pb-2 flex justify-between items-center">
            <h2 class="text-xs font-bold uppercase tracking-wider text-[#0c406b]">Datos de la Institución</h2>
            <span class="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-bold border border-emerald-200" *ngIf="savedAlert()">
              Cambios guardados
            </span>
          </div>

          <form [formGroup]="hospitalForm" (submit)="onSaveHospital()" class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="col-span-2">
                <label class="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Nombre Hospital</label>
                <input type="text" formControlName="nombre" class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-slate-800" />
              </div>
              <div>
                <label class="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">RUC / Identificador Fiscal</label>
                <input type="text" formControlName="ruc" class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-slate-800" />
              </div>
              <div>
                <label class="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Teléfono Central</label>
                <input type="text" formControlName="telefono" class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-slate-800" />
              </div>
              <div class="col-span-2">
                <label class="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Dirección Principal</label>
                <input type="text" formControlName="direccion" class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-slate-800" />
              </div>
            </div>
            
            <div class="flex justify-end pt-2">
              <button 
                type="submit"
                [disabled]="hospitalForm.invalid"
                class="px-4 py-1.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 rounded-md text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Guardar Ajustes
              </button>
            </div>
          </form>
        </div>

        <!-- Database Management Card (Right: 1 col) -->
        <div class="bg-white border border-slate-200 rounded-lg p-5 shadow-xs h-fit space-y-4">
          <div class="border-b border-slate-100 pb-2">
            <h2 class="text-xs font-bold uppercase tracking-wider text-rose-600">Zona de Mantenimiento</h2>
          </div>
          
          <p class="text-[11px] text-slate-500 leading-normal">
            Herramientas para reiniciar los datos de evaluación local o depurar la caché.
          </p>

          <div class="space-y-3 pt-2">
            <!-- Reset default mock patients -->
            <button 
              type="button"
              (click)="onRestoreMockData()"
              class="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-md text-xs font-semibold transition-colors cursor-pointer"
            >
              Cargar Datos Mock (8 Pacientes)
            </button>

            <!-- Wipe database -->
            <button 
              type="button"
              (click)="onPurgeAllData()"
              class="w-full py-2 bg-rose-50 hover:bg-rose-100/70 text-rose-700 border border-rose-200 rounded-md text-xs font-semibold transition-colors cursor-pointer"
            >
              Vaciar Base de Datos
            </button>
          </div>
        </div>

      </div>
    </div>
  `
})
export class SystemSettingsComponent implements OnInit {
  private readonly patientService = inject(PacienteService);
  private readonly fb = inject(FormBuilder);
  private readonly uiService = inject(UiService);

  hospitalForm!: FormGroup;
  savedAlert = signal(false);

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    // Load config from LocalStorage if exists, else load defaults
    const savedConfig = localStorage.getItem('hosp_settings_metadata');
    const defaults = savedConfig ? JSON.parse(savedConfig) : {
      nombre: 'CLINICA VISTA ALEGRE',
      ruc: '20109988771',
      telefono: '(01) 445-9988',
      direccion: 'Av. Javier Prado Este 2500, San Borja'
    };

    this.hospitalForm = this.fb.group({
      nombre: [defaults.nombre, Validators.required],
      ruc: [defaults.ruc, Validators.required],
      telefono: [defaults.telefono, Validators.required],
      direccion: [defaults.direccion, Validators.required]
    });
  }

  onSaveHospital(): void {
    if (this.hospitalForm.invalid) return;
    localStorage.setItem('hosp_settings_metadata', JSON.stringify(this.hospitalForm.value));
    
    this.uiService.showToast('Configuración guardada exitosamente', 'success');
    
    this.savedAlert.set(true);
    setTimeout(() => {
      this.savedAlert.set(false);
    }, 3000);
  }

  onRestoreMockData(): void {
    alert('El sistema ahora está conectado a la base de datos MySQL real (midain_bdd). La carga de datos mock locales está deshabilitada.');
  }

  onPurgeAllData(): void {
    alert('El sistema ahora está conectado a la base de datos MySQL real (midain_bdd). El vaciado completo local está deshabilitado por seguridad.');
  }
}
