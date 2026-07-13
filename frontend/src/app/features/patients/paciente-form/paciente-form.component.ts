import { Component, inject, signal, computed, effect, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const dateChronologyValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const expediente = control as FormGroup;
  if (!expediente) return null;

  const fechaEvaluacion = expediente.get('fechaEvaluacion')?.value;
  const fechaCirugia = expediente.get('fechaCirugia')?.value;

  const cg1Inicio = expediente.get('cartaGarantia1.fechaInicio')?.value;
  const cg1Vence = expediente.get('cartaGarantia1.fechaVencimiento')?.value;
  const cg2Inicio = expediente.get('cartaGarantia2.fechaInicio')?.value;
  const cg2Vence = expediente.get('cartaGarantia2.fechaVencimiento')?.value;

  const ev1Fecha = expediente.get('evaluacionPostOp1.fecha')?.value;
  const ev2Fecha = expediente.get('evaluacionPostOp2.fecha')?.value;

  const errors: ValidationErrors = {};

  const toDate = (dateStr: string) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return null;
    return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  };

  const dEval = toDate(fechaEvaluacion);
  const dCirugia = toDate(fechaCirugia);
  const dCg1Inicio = toDate(cg1Inicio);
  const dCg1Vence = toDate(cg1Vence);
  const dCg2Inicio = toDate(cg2Inicio);
  const dCg2Vence = toDate(cg2Vence);
  const dEv1 = toDate(ev1Fecha);
  const dEv2 = toDate(ev2Fecha);

  if (dEval && dCirugia && dEval > dCirugia) {
    errors['fechaEvaluacionPosteriorCirugia'] = true;
  }

  if (dCg1Inicio && dCg1Vence && dCg1Inicio > dCg1Vence) {
    errors['cg1InicioPosteriorVence'] = true;
  }
  if (dCg1Inicio && dCg2Inicio && dCg1Inicio > dCg2Inicio) {
    errors['cg1InicioPosteriorCg2Inicio'] = true;
  }
  if (dCg1Vence && dCg2Vence && dCg1Vence > dCg2Vence) {
    errors['cg1VencePosteriorCg2Vence'] = true;
  }
  if (dCg2Inicio && dCg2Vence && dCg2Inicio > dCg2Vence) {
    errors['cg2InicioPosteriorVence'] = true;
  }

  if (dEv1 && dEv2 && dEv1 > dEv2) {
    errors['ev1FechaPosteriorEv2Fecha'] = true;
  }
  if (dCirugia) {
    if (dEv1 && dCirugia > dEv1) {
      errors['cirugiaPosteriorEv1'] = true;
    }
    if (dEv2 && dCirugia > dEv2) {
      errors['cirugiaPosteriorEv2'] = true;
    }
  }

  return Object.keys(errors).length > 0 ? errors : null;
};
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PacienteService } from '../../../core/services/paciente.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { UiService } from '../../../core/services/ui.service';
import { Paciente } from '../../../core/models/paciente.model';

@Component({
  selector: 'app-paciente-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="max-w-7xl mx-auto space-y-6 font-sans pb-16 relative">
      
      <!-- Top Header Bar -->
      <div class="flex justify-between items-center border-b border-slate-200 pb-4 no-print">
        <div>
          <h1 class="text-xl font-bold text-slate-900 tracking-tight">
            {{ isEditMode ? 'Edición de Expediente Clínico' : 'Registrar Nuevo Paciente y Expediente' }}
          </h1>
        </div>
        <div class="flex gap-3">
          <a 
            routerLink="/dashboard/paciente"
            class="px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Volver al Directorio
          </a>
        </div>
      </div>

      <!-- General Errors/Success Alert Banners -->
      <div *ngIf="dniError()" class="bg-red-50 border border-red-500 p-3 rounded-md flex items-center gap-2">
        <svg class="h-5 w-5 text-red-600 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
        </svg>
        <span class="text-xs text-red-900 font-bold">{{ dniError() }}</span>
      </div>

      <div *ngIf="registerSuccess()" class="bg-emerald-50 border border-emerald-500 p-4 rounded-md flex items-center gap-2 shadow-sm">
        <svg class="h-6 w-6 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <h4 class="text-xs font-bold text-emerald-900">¡Expediente registrado con éxito!</h4>
          <p class="text-[11px] text-emerald-700 mt-0.5">El paciente y su historial clínico han sido añadidos al directorio.</p>
        </div>
      </div>

      <!-- Form Shell -->
      <form [formGroup]="form" class="space-y-6">
        
        <!-- SECTION 1: DATOS PACIENTE -->
        <div class="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
          <div class="border-b border-slate-200 pb-2">
            <h2 class="text-xs font-bold uppercase tracking-wider text-[#0c406b]">I. Datos Personales del Paciente</h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <!-- Solicitud N° -->
            <div class="md:col-span-4" formGroupName="expediente">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Solicitud N° *
              </label>
              <input 
                type="text" 
                formControlName="solicitudNro"
                [readonly]="isEditMode"
                [class.bg-slate-100]="isEditMode"
                [class.cursor-not-allowed]="isEditMode"
                class="w-48 px-3 py-1.5 rounded-md text-xs font-mono font-semibold text-slate-900"
              />
            </div>

            <!-- Nombre y Apellido -->
            <div class="md:col-span-2">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Nombre *
              </label>
              <input 
                type="text" 
                formControlName="nombre"
                (input)="formatNameInput('nombre', $event)"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900"
              />
            </div>
            <div class="md:col-span-2">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Apellido *
              </label>
              <input 
                type="text" 
                formControlName="apellido"
                (input)="formatNameInput('apellido', $event)"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900"
              />
            </div>

            <!-- DNI, F. Nacimiento, Edad, Sexo -->
            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                DNI *
              </label>
              <input 
                type="text" 
                formControlName="dni"
                placeholder="8 dígitos"
                [readonly]="isEditMode"
                [class.bg-slate-100]="isEditMode"
                [class.cursor-not-allowed]="isEditMode"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 font-mono"
              />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Fecha Nacimiento *
              </label>
              <input 
                type="date" 
                formControlName="fechaNacimiento"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900"
              />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Edad (Auto)
              </label>
              <input 
                type="number" 
                formControlName="edad"
                class="w-full px-3 py-1.5 bg-slate-100 border border-slate-300 rounded-md text-xs font-bold text-slate-800 cursor-not-allowed focus:outline-none"
              />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Sexo *
              </label>
              <select 
                formControlName="sexo"
                class="w-full px-2 py-1.5 rounded-md text-xs text-slate-900 font-medium"
              >
                <option value="Femenino">Femenino</option>
                <option value="Masculino">Masculino</option>
                <option value="Otros">Otros</option>
              </select>
            </div>

            <!-- Teléfono y Correo -->
            <div class="md:col-span-2">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Teléfono
              </label>
              <input 
                type="text" 
                formControlName="telefono"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900"
              />
            </div>
            <div class="md:col-span-2">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Correo Electrónico
              </label>
              <input 
                type="email" 
                formControlName="correo"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900"
              />
            </div>

            <!-- Dirección -->
            <div class="md:col-span-4">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Dirección Física
              </label>
              <input 
                type="text" 
                formControlName="direccion"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900"
              />
            </div>
          </div>

          <!-- Save Button (Bottom of Patient Data card) -->
          <div class="border-t border-slate-100 pt-3.5 flex justify-end items-center gap-3" *ngIf="isEditMode">
            <span *ngIf="savedSections()['paciente']" class="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded font-bold">
              ¡Cambios guardados con éxito!
            </span>
            <button 
              *ngIf="!authService.isDoctor()"
              type="button" 
              (click)="triggerSaveSection('paciente')"
              class="px-3.5 py-1.5 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold uppercase cursor-pointer transition-colors"
            >
              Guardar Datos Paciente
            </button>
          </div>
        </div>

        <!-- SECTION 2: EXPEDIENTE CLÍNICO -->
        <div class="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4" formGroupName="expediente">
          <div class="border-b border-slate-200 pb-2">
            <h2 class="text-xs font-bold uppercase tracking-wider text-[#0c406b]">
              II. Datos del Expediente - {{ getPacienteFullName() }}
            </h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <!-- Especialidad y Médico -->
            <div class="md:col-span-2">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Especialidad Médica *
              </label>
              <select 
                formControlName="especialidad"
                class="w-full px-2 py-1.5 rounded-md text-xs text-slate-900 font-medium"
              >
                <option value="">Seleccione especialidad...</option>
                <option *ngFor="let spec of patientService.specialties" [value]="spec">
                  {{ spec }}
                </option>
              </select>
            </div>
            <div class="md:col-span-2">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Médico Tratante *
              </label>
              <select 
                formControlName="medicoTratante"
                class="w-full px-2 py-1.5 rounded-md text-xs text-slate-900 font-medium"
              >
                <option value="">Seleccione médico...</option>
                <option *ngFor="let doc of filteredDoctors()" [value]="doc">
                  {{ doc }}
                </option>
              </select>
            </div>

            <!-- Fecha evaluación -->
            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Fecha Evaluación *
              </label>
              <input 
                type="date" 
                formControlName="fechaEvaluacion"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900"
              />
              <div *ngIf="form.get('expediente')?.hasError('fechaEvaluacionPosteriorCirugia')" class="text-rose-600 text-[10px] font-semibold mt-1">
                No puede ser posterior a la fecha de cirugía.
              </div>
            </div>
            <div class="hidden md:block md:col-span-3"></div>

            <!-- Diagnóstico Paciente -->
            <div class="md:col-span-4">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Diagnóstico del Paciente *
              </label>
              <textarea 
                formControlName="diagnosticoPaciente"
                rows="3"
                class="w-full px-3 py-2 rounded-md text-xs text-slate-900 leading-normal"
              ></textarea>
            </div>

            <!-- OTRAS OBSERVACIONES DIAGNÓSTICO -->
            <div class="md:col-span-4">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Otras Observaciones (Diagnóstico)
              </label>
              <textarea 
                formControlName="otrasObservacionesDiagnostico"
                rows="3"
                placeholder="Anotaciones adicionales sobre el diagnóstico médico..."
                class="w-full px-3 py-2 rounded-md text-xs text-slate-900 leading-normal"
              ></textarea>
            </div>

            <!-- Procedimiento quirúrgico -->
            <div class="md:col-span-4">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Procedimiento Quirúrgico *
              </label>
              <textarea 
                formControlName="procedimientoQuirurgico"
                rows="3"
                class="w-full px-3 py-2 rounded-md text-xs text-slate-900 leading-normal"
              ></textarea>
            </div>

            <!-- OTRAS OBSERVACIONES PROCEDIMIENTO -->
            <div class="md:col-span-4">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Otras Observaciones (Procedimiento)
              </label>
              <textarea 
                formControlName="otrasObservacionesProcedimiento"
                rows="3"
                placeholder="Anotaciones adicionales sobre la cirugía o procedimiento..."
                class="w-full px-3 py-2 rounded-md text-xs text-slate-900 leading-normal"
              ></textarea>
            </div>

            <!-- Fecha cirugía & Ubicación Física -->
            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Fecha Cirugía
              </label>
              <input 
                type="date" 
                formControlName="fechaCirugia"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900"
              />
              <div *ngIf="form.get('expediente')?.hasError('fechaEvaluacionPosteriorCirugia')" class="text-rose-600 text-[10px] font-semibold mt-1">
                No puede ser anterior a la fecha de evaluación.
              </div>
            </div>
            <div class="md:col-span-3">
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Ubicación Física del Expediente
              </label>
              <input 
                type="text" 
                formControlName="ubicacionFisica"
                placeholder="Ej. Estante C-04 / Fila 2"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900"
              />
            </div>
          </div>

          <!-- Save Button (Bottom of Expediente card) -->
          <div class="border-t border-slate-100 pt-3.5 flex justify-end items-center gap-3" *ngIf="isEditMode">
            <span *ngIf="savedSections()['expediente']" class="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded font-bold">
              ¡Cambios guardados con éxito!
            </span>
            <button 
              type="button" 
              [disabled]="form.get('expediente')?.hasError('fechaEvaluacionPosteriorCirugia')"
              (click)="triggerSaveSection('expediente')"
              class="px-3.5 py-1.5 bg-[#0c406b] hover:bg-[#082849] disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded text-xs font-bold uppercase cursor-pointer transition-colors"
            >
              Guardar Datos Expediente
            </button>
          </div>
        </div>

        <!-- SECTION 3: DOCUMENTOS ESCANEADOS (PDF Visor Split-Screen) -->
        <div class="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4" formGroupName="expediente">
          <div class="border-b border-slate-200 pb-2">
            <h2 class="text-xs font-bold uppercase tracking-wider text-[#0c406b]">III. Documentos Escaneados (Archivos PDF)</h2>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Left Side: File Uploaders & Status List -->
            <div class="space-y-4 flex flex-col justify-between">
              <div class="space-y-4">
                <p class="text-xs text-slate-600 leading-normal">
                  Suba documentos digitalizados del paciente. Podrá **previsualizarlos y verificar el contenido** en el panel de la derecha antes de proceder a guardarlos.
                </p>

                <!-- PDF 1 Card -->
                <div class="border border-slate-300 rounded-md p-3.5 space-y-2 bg-slate-50">
                  <div class="flex justify-between items-center">
                    <span class="text-xs font-bold text-slate-800">Documento PDF N° 1</span>
                    <!-- Dirty indicator for unsaved uploads -->
                    <span *ngIf="isPdf1Dirty" class="text-[9px] bg-orange-100 text-orange-800 border border-orange-300 font-bold px-1.5 py-0.5 rounded">
                      Cargado (Sin Guardar)
                    </span>
                    <span *ngIf="form.get('expediente.pdf1Name')?.value && !isPdf1Dirty" class="text-[9px] bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-1.5 py-0.5 rounded">
                      Guardado
                    </span>
                  </div>
                  
                  <div class="flex items-center gap-2" *ngIf="form.get('expediente.pdf1Name')?.value; else uploadPdf1">
                    <span class="text-xs font-mono font-bold text-slate-900 truncate max-w-[150px] bg-slate-200 border border-slate-300 px-2 py-1 rounded" [title]="form.get('expediente.pdf1Name')?.value">
                      📄 {{ form.get('expediente.pdf1Name')?.value }}
                    </span>
                    <button 
                      type="button"
                      (click)="previewUploadedPdf(1)"
                      class="px-2 py-1 bg-white hover:bg-slate-100 text-[10px] font-bold border border-slate-300 rounded cursor-pointer text-slate-800"
                    >
                      Visualizar
                    </button>
                    <button 
                      type="button"
                      (click)="fileInput1.click()"
                      class="px-2 py-1 bg-white hover:bg-slate-100 text-[10px] font-bold border border-slate-300 rounded cursor-pointer text-[#0c406b]"
                    >
                      Reemplazar
                    </button>
                    <button 
                      type="button" 
                      (click)="triggerDeletePdf(1)"
                      class="p-1 hover:bg-red-100 hover:text-red-700 rounded transition-colors text-red-600 cursor-pointer"
                      title="Eliminar PDF"
                    >
                      <svg class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                    <input 
                      #fileInput1
                      type="file" 
                      accept="application/pdf"
                      (change)="onFileSelected($event, 1)"
                      class="hidden"
                    />
                  </div>
                  <ng-template #uploadPdf1>
                    <input 
                      type="file" 
                      accept="application/pdf"
                      (change)="onFileSelected($event, 1)"
                      class="text-xs w-full block bg-white file:mr-4 file:py-1 file:px-3 file:rounded-md file:border file:border-slate-800 file:text-[11px] file:font-semibold file:bg-slate-100 file:text-slate-800 hover:file:bg-slate-200 file:cursor-pointer"
                    />
                  </ng-template>
                </div>

                <!-- PDF 2 Card -->
                <div class="border border-slate-300 rounded-md p-3.5 space-y-2 bg-slate-50">
                  <div class="flex justify-between items-center">
                    <span class="text-xs font-bold text-slate-800">Documento PDF N° 2</span>
                    <!-- Dirty indicator for unsaved uploads -->
                    <span *ngIf="isPdf2Dirty" class="text-[9px] bg-orange-100 text-orange-800 border border-orange-300 font-bold px-1.5 py-0.5 rounded">
                      Cargado (Sin Guardar)
                    </span>
                    <span *ngIf="form.get('expediente.pdf2Name')?.value && !isPdf2Dirty" class="text-[9px] bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-1.5 py-0.5 rounded">
                      Guardado
                    </span>
                  </div>
                  
                  <div class="flex items-center gap-2" *ngIf="form.get('expediente.pdf2Name')?.value; else uploadPdf2">
                    <span class="text-xs font-mono font-bold text-slate-900 truncate max-w-[150px] bg-slate-200 border border-slate-300 px-2 py-1 rounded" [title]="form.get('expediente.pdf2Name')?.value">
                      📄 {{ form.get('expediente.pdf2Name')?.value }}
                    </span>
                    <button 
                      type="button"
                      (click)="previewUploadedPdf(2)"
                      class="px-2 py-1 bg-white hover:bg-slate-100 text-[10px] font-bold border border-slate-300 rounded cursor-pointer text-slate-800"
                    >
                      Visualizar
                    </button>
                    <button 
                      type="button"
                      (click)="fileInput2.click()"
                      class="px-2 py-1 bg-white hover:bg-slate-100 text-[10px] font-bold border border-slate-300 rounded cursor-pointer text-[#0c406b]"
                    >
                      Reemplazar
                    </button>
                    <button 
                      type="button" 
                      (click)="triggerDeletePdf(2)"
                      class="p-1 hover:bg-red-100 hover:text-red-700 rounded transition-colors text-red-600 cursor-pointer"
                      title="Eliminar PDF"
                    >
                      <svg class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                    <input 
                      #fileInput2
                      type="file" 
                      accept="application/pdf"
                      (change)="onFileSelected($event, 2)"
                      class="hidden"
                    />
                  </div>
                  <ng-template #uploadPdf2>
                    <input 
                      type="file" 
                      accept="application/pdf"
                      (change)="onFileSelected($event, 2)"
                      class="text-xs w-full block bg-white file:mr-4 file:py-1 file:px-3 file:rounded-md file:border file:border-slate-800 file:text-[11px] file:font-semibold file:bg-slate-100 file:text-slate-800 hover:file:bg-slate-200 file:cursor-pointer"
                    />
                  </ng-template>
                </div>

                <!-- Selector of Active Document for Visualization (Persistently Visible Tabs) -->
                <div class="space-y-1.5 pt-2">
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                    Documento Activo en Visor:
                  </label>
                  <div class="flex gap-2">
                    <button 
                      type="button"
                      (click)="setActivePdfIndex(1)"
                      [class]="activePdfButtonClass(1)"
                      class="flex-1 py-2 px-3 border rounded text-xs font-bold transition-all text-center cursor-pointer min-h-[46px] flex flex-col items-center justify-center"
                    >
                      <span>PDF 1</span>
                      <span *ngIf="form.get('expediente.pdf1Name')?.value" class="block text-[9px] font-normal truncate max-w-[130px] mt-0.5 opacity-90">
                        {{ form.get('expediente.pdf1Name')?.value }}
                      </span>
                      <span *ngIf="!form.get('expediente.pdf1Name')?.value" class="block text-[9px] font-normal text-slate-400 italic mt-0.5">
                        (Vacío)
                      </span>
                    </button>
                    <button 
                      type="button"
                      (click)="setActivePdfIndex(2)"
                      [class]="activePdfButtonClass(2)"
                      class="flex-1 py-2 px-3 border rounded text-xs font-bold transition-all text-center cursor-pointer min-h-[46px] flex flex-col items-center justify-center"
                    >
                      <span>PDF 2</span>
                      <span *ngIf="form.get('expediente.pdf2Name')?.value" class="block text-[9px] font-normal truncate max-w-[130px] mt-0.5 opacity-90">
                        {{ form.get('expediente.pdf2Name')?.value }}
                      </span>
                      <span *ngIf="!form.get('expediente.pdf2Name')?.value" class="block text-[9px] font-normal text-slate-400 italic mt-0.5">
                        (Vacío)
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Side: PDF Viewer Frame (Enlarged Height) -->
            <div class="border border-slate-300 rounded-lg p-3 bg-slate-100 flex flex-col justify-center items-center min-h-[580px] w-full">
              <!-- If PDF active -->
              <iframe 
                *ngIf="safePdfUrl"
                [src]="safePdfUrl"
                class="w-full h-[580px] border border-slate-400 rounded-md bg-white shadow-xs"
              ></iframe>

              <!-- Fallback Empty State -->
              <div *ngIf="!safePdfUrl" class="text-center p-6 space-y-3">
                <svg class="h-14 w-14 text-slate-400 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <div>
                  <h4 class="text-xs font-bold text-slate-800">Previsualizador de Documentos</h4>
                  <p class="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">
                    Presione el botón **"Visualizar"** en cualquiera de las cartas cargadas para verificar el archivo PDF en este panel.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Save Button (Bottom of PDFs card) -->
          <div class="border-t border-slate-100 pt-3.5 flex justify-end items-center gap-3" *ngIf="isEditMode">
            <span *ngIf="savedSections()['pdf']" class="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded font-bold">
              ¡Cambios guardados con éxito!
            </span>
            <button 
              type="button" 
              (click)="triggerSaveSection('pdf')"
              class="px-3.5 py-1.5 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold uppercase cursor-pointer transition-colors"
            >
              Guardar PDFs
            </button>
          </div>
        </div>

        <!-- SECTION 4: CARTAS DE GARANTÍA (Inicial / Ampliación) -->
        <div class="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4" formGroupName="expediente">
          <div class="border-b border-slate-200 pb-2">
            <h2 class="text-xs font-bold uppercase tracking-wider text-[#0c406b]">IV. Cartas de Garantía</h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Card 1 (Inicial) -->
            <div class="border border-slate-300 rounded-md p-3.5 space-y-3 bg-slate-50" formGroupName="cartaGarantia1">
              <h3 class="text-xs font-bold text-slate-800 border-b border-slate-200 pb-1.5">Carta de Garantía Inicial</h3>
              <div class="grid grid-cols-2 gap-3">
                <div class="col-span-2">
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">N° Carta Garantía</label>
                  <input type="text" formControlName="nroCarta" class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300" />
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Fecha Inicio</label>
                  <input type="date" formControlName="fechaInicio" class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300" />
                  <div *ngIf="form.get('expediente')?.hasError('cg1InicioPosteriorVence')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser posterior a la fecha de vencimiento.
                  </div>
                  <div *ngIf="form.get('expediente')?.hasError('cg1InicioPosteriorCg2Inicio')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser posterior a la fecha de inicio de la ampliación.
                  </div>
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Fecha Vencimiento</label>
                  <input type="date" formControlName="fechaVencimiento" class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300" />
                  <div *ngIf="form.get('expediente')?.hasError('cg1InicioPosteriorVence')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser anterior a la fecha de inicio.
                  </div>
                  <div *ngIf="form.get('expediente')?.hasError('cg1VencePosteriorCg2Vence')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser posterior al vencimiento de la ampliación.
                  </div>
                </div>
                <div class="col-span-2">
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Monto Aprobado (Soles.Céntimos - usar ".")</label>
                  <div class="relative rounded-md shadow-xs">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span class="text-slate-500 text-xs font-bold">S/.</span>
                    </div>
                    <input type="text" formControlName="montoAprobado" placeholder="0.00" (input)="formatOnInput($event, 'expediente.cartaGarantia1.montoAprobado')" (blur)="formatOnBlur('expediente.cartaGarantia1.montoAprobado')" class="w-full pl-8 pr-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300" />
                  </div>
                  <div *ngIf="form.get('expediente.cartaGarantia1.montoAprobado')?.touched && form.get('expediente.cartaGarantia1.montoAprobado')?.invalid" class="text-rose-600 text-[10px] font-semibold mt-1">
                    Formato incorrecto. Use solo números y el punto (.) como separador de céntimos (ej: 120.50).
                  </div>
                </div>
              </div>
            </div>

            <!-- Card 2 (Ampliación) -->
            <div class="border border-slate-300 rounded-md p-3.5 space-y-3 bg-slate-50" formGroupName="cartaGarantia2">
              <h3 class="text-xs font-bold text-slate-800 border-b border-slate-200 pb-1.5">Carta de Garantía Ampliación</h3>
              <div class="grid grid-cols-2 gap-3">
                <div class="col-span-2">
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">N° Carta Garantía</label>
                  <input type="text" formControlName="nroCarta" class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300" />
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Fecha Inicio</label>
                  <input type="date" formControlName="fechaInicio" class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300" />
                  <div *ngIf="form.get('expediente')?.hasError('cg2InicioPosteriorVence')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser posterior a la fecha de vencimiento.
                  </div>
                  <div *ngIf="form.get('expediente')?.hasError('cg1InicioPosteriorCg2Inicio')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser anterior a la fecha de inicio de la carta inicial.
                  </div>
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Fecha Vencimiento</label>
                  <input type="date" formControlName="fechaVencimiento" class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300" />
                  <div *ngIf="form.get('expediente')?.hasError('cg2InicioPosteriorVence')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser anterior a la fecha de inicio.
                  </div>
                  <div *ngIf="form.get('expediente')?.hasError('cg1VencePosteriorCg2Vence')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser anterior al vencimiento de la carta inicial.
                  </div>
                </div>
                <div class="col-span-2">
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Monto Aprobado (Soles.Céntimos - usar ".")</label>
                  <div class="relative rounded-md shadow-xs">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span class="text-slate-500 text-xs font-bold">S/.</span>
                    </div>
                    <input type="text" formControlName="montoAprobado" placeholder="0.00" (input)="formatOnInput($event, 'expediente.cartaGarantia2.montoAprobado')" (blur)="formatOnBlur('expediente.cartaGarantia2.montoAprobado')" class="w-full pl-8 pr-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300" />
                  </div>
                  <div *ngIf="form.get('expediente.cartaGarantia2.montoAprobado')?.touched && form.get('expediente.cartaGarantia2.montoAprobado')?.invalid" class="text-rose-600 text-[10px] font-semibold mt-1">
                    Formato incorrecto. Use solo números y el punto (.) como separador de céntimos (ej: 120.50).
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Save Button (Bottom of Garantias card) -->
          <div class="border-t border-slate-100 pt-3.5 flex justify-end items-center gap-3" *ngIf="isEditMode">
            <span *ngIf="savedSections()['garantias']" class="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded font-bold">
              ¡Cambios guardados con éxito!
            </span>
            <button 
              *ngIf="!authService.isDoctor()"
              type="button" 
              [disabled]="form.get('expediente')?.hasError('cg1InicioPosteriorVence') || form.get('expediente')?.hasError('cg1InicioPosteriorCg2Inicio') || form.get('expediente')?.hasError('cg1VencePosteriorCg2Vence') || form.get('expediente')?.hasError('cg2InicioPosteriorVence')"
              (click)="triggerSaveSection('garantias')"
              class="px-3.5 py-1.5 bg-[#0c406b] hover:bg-[#082849] disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded text-xs font-bold uppercase cursor-pointer transition-colors"
            >
              Guardar Garantías
            </button>
          </div>
        </div>

        <!-- SECTION 5: EVALUACIONES POST-OPERATORIAS -->
        <div class="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4" formGroupName="expediente">
          <div class="border-b border-slate-200 pb-2">
            <h2 class="text-xs font-bold uppercase tracking-wider text-[#0c406b]">V. Evaluaciones Post-Operatorias</h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Card 1 -->
            <div class="border border-slate-300 rounded-md p-3.5 space-y-3 bg-slate-50" formGroupName="evaluacionPostOp1">
              <h3 class="text-xs font-bold text-slate-800 border-b border-slate-200 pb-1.5">Primera Evaluación</h3>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Fecha</label>
                  <input type="date" formControlName="fecha" class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300" />
                  <div *ngIf="form.get('expediente')?.hasError('ev1FechaPosteriorEv2Fecha')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser posterior a la segunda evaluación.
                  </div>
                  <div *ngIf="form.get('expediente')?.hasError('cirugiaPosteriorEv1')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser anterior a la cirugía.
                  </div>
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Hora</label>
                  <div class="flex gap-2">
                    <select formControlName="hora12" class="flex-1 px-1.5 py-1.5 rounded-md text-[11px] text-slate-900 font-medium border border-slate-300">
                      <option value="">Hora...</option>
                      <option *ngFor="let h of getTimeSlots12ForControl('expediente.evaluacionPostOp1.hora12')" [value]="h">
                        {{ h }}
                      </option>
                    </select>
                    <select formControlName="periodo" class="w-16 px-1.5 py-1.5 rounded-md text-[11px] text-slate-900 font-medium border border-slate-300">
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>
                <div class="col-span-2">
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Detalles / Evolución</label>
                  <textarea formControlName="comentarios" rows="3" placeholder="Comentarios posoperatorios..." class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 leading-normal border border-slate-300"></textarea>
                </div>
              </div>
            </div>

            <!-- Card 2 -->
            <div class="border border-slate-300 rounded-md p-3.5 space-y-3 bg-slate-50" formGroupName="evaluacionPostOp2">
              <h3 class="text-xs font-bold text-slate-800 border-b border-slate-200 pb-1.5">Segunda Evaluación</h3>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Fecha</label>
                  <input type="date" formControlName="fecha" class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300" />
                  <div *ngIf="form.get('expediente')?.hasError('ev1FechaPosteriorEv2Fecha')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser anterior a la primera evaluación.
                  </div>
                  <div *ngIf="form.get('expediente')?.hasError('cirugiaPosteriorEv2')" class="text-rose-600 text-[10px] font-semibold mt-1">
                    No puede ser anterior a la cirugía.
                  </div>
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Hora</label>
                  <div class="flex gap-2">
                    <select formControlName="hora12" class="flex-1 px-1.5 py-1.5 rounded-md text-[11px] text-slate-900 font-medium border border-slate-300">
                      <option value="">Hora...</option>
                      <option *ngFor="let h of getTimeSlots12ForControl('expediente.evaluacionPostOp2.hora12')" [value]="h">
                        {{ h }}
                      </option>
                    </select>
                    <select formControlName="periodo" class="w-16 px-1.5 py-1.5 rounded-md text-[11px] text-slate-900 font-medium border border-slate-300">
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>
                <div class="col-span-2">
                  <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">Detalles / Evolución</label>
                  <textarea formControlName="comentarios" rows="3" placeholder="Comentarios posoperatorios..." class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 leading-normal border border-slate-300"></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- Save Button (Bottom of Evaluaciones card) -->
          <div class="border-t border-slate-100 pt-3.5 flex justify-end items-center gap-3" *ngIf="isEditMode">
            <span *ngIf="savedSections()['evaluaciones']" class="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded font-bold">
              ¡Cambios guardados con éxito!
            </span>
            <button 
              type="button" 
              [disabled]="form.get('expediente')?.hasError('ev1FechaPosteriorEv2Fecha') || form.get('expediente')?.hasError('cirugiaPosteriorEv1') || form.get('expediente')?.hasError('cirugiaPosteriorEv2')"
              (click)="triggerSaveSection('evaluaciones')"
              class="px-3.5 py-1.5 bg-[#0c406b] hover:bg-[#082849] disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded text-xs font-bold uppercase cursor-pointer transition-colors"
            >
              Guardar Evaluaciones
            </button>
          </div>
        </div>

        <!-- SECTION 6: FACTURACIÓN EMITIDA -->
        <div class="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4" formGroupName="expediente">
          <div class="border-b border-slate-200 pb-2">
            <h2 class="text-xs font-bold uppercase tracking-wider text-[#0c406b]">VI. Facturas Emitidas</h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4" formGroupName="factura">
            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Fecha Emisión Factura
              </label>
              <input 
                type="date" 
                formControlName="fecha"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300"
              />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                N° Factura
              </label>
              <input 
                type="text" 
                formControlName="nroFactura"
                placeholder="FAC-2026-XXXX"
                class="w-full px-3 py-1.5 rounded-md text-xs text-slate-900 font-mono border border-slate-300"
              />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Monto Facturado (Soles.Céntimos - usar ".")
              </label>
              <div class="relative rounded-md shadow-xs">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span class="text-slate-500 text-xs font-bold">S/.</span>
                </div>
                <input 
                  type="text" 
                  formControlName="montoFacturado"
                  placeholder="0.00"
                  (input)="formatOnInput($event, 'expediente.factura.montoFacturado')"
                  (blur)="formatOnBlur('expediente.factura.montoFacturado')"
                  class="w-full pl-8 pr-3 py-1.5 rounded-md text-xs text-slate-900 border border-slate-300"
                />
              </div>
              <div *ngIf="form.get('expediente.factura.montoFacturado')?.touched && form.get('expediente.factura.montoFacturado')?.invalid" class="text-rose-600 text-[10px] font-semibold mt-1">
                Formato incorrecto. Use solo números y el punto (.) como separador de céntimos (ej: 120.50).
              </div>
            </div>
          </div>

          <!-- Save Button (Bottom of Factura card) -->
          <div class="border-t border-slate-100 pt-3.5 flex justify-end items-center gap-3" *ngIf="isEditMode">
            <span *ngIf="savedSections()['factura']" class="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded font-bold">
              ¡Cambios guardados con éxito!
            </span>
            <button 
              *ngIf="!authService.isDoctor()"
              type="button" 
              (click)="triggerSaveSection('factura')"
              class="px-3.5 py-1.5 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold uppercase cursor-pointer transition-colors"
            >
              Guardar Facturación
            </button>
          </div>
        </div>

        <!-- GLOBAL REGISTRATION AREA (Only shown in creation mode) -->
        <div class="flex justify-end items-center gap-3 border-t border-slate-200 pt-5 no-print" *ngIf="!isEditMode">
          <a 
            routerLink="/dashboard/paciente"
            class="px-4 py-2 bg-white border border-slate-300 rounded-md text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancelar
          </a>
          <button 
            type="button"
            (click)="triggerRegisterNew()"
            [disabled]="form.invalid"
            class="px-5 py-2 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-md text-xs font-bold text-white transition-colors shadow-xs cursor-pointer"
          >
            Registrar Nuevo Expediente
          </button>
        </div>

        <!-- GLOBAL ACTIONS FOR EDIT MODE -->
        <div class="flex justify-end items-center gap-4 border-t border-slate-200 pt-5 no-print" *ngIf="isEditMode">
          <a 
            routerLink="/dashboard/paciente"
            class="px-4 py-2 bg-white border border-slate-300 rounded-md text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Volver al Directorio
          </a>
        </div>

      </form>

      <!-- ================= CONFIRMATION MODALS DIALOGS ================= -->

      <!-- 1. PDF Upload Verification Modal (With Iframe preview) -->
      <div *ngIf="showPdfConfirmModal()" class="fixed inset-0 bg-black/55 flex items-center justify-center z-50 p-4 no-print">
        <div class="bg-white border border-slate-900 rounded-lg p-5 max-w-2xl w-full shadow-lg space-y-4">
          <div class="flex justify-between items-center border-b border-slate-200 pb-2">
            <h3 class="font-bold text-slate-900 text-sm">Confirmar Documento Cargado</h3>
            <span class="text-[10px] font-mono text-slate-600 font-bold bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">
              PDF N° {{ tempPdfNum() }}
            </span>
          </div>
          
          <p class="text-xs text-slate-600 leading-tight">
            Verifique la previsualización del archivo <strong class="text-slate-800">{{ tempPdfName() }}</strong>. Confirme si es el correcto o seleccione otro.
          </p>

          <!-- Iframe for pre-confirm validation -->
          <div class="border border-slate-300 rounded-md overflow-hidden bg-slate-100 flex items-center justify-center h-[380px] w-full">
            <iframe *ngIf="tempPdfUrl()" [src]="tempPdfUrl()" class="w-full h-full bg-white"></iframe>
            <div *ngIf="!tempPdfUrl()" class="text-slate-400 italic text-xs">Generando previsualización...</div>
          </div>

          <!-- Actions -->
          <div class="flex justify-between items-center pt-2">
            <input type="file" id="reselectFileInput" accept="application/pdf" (change)="onFileReselected($event)" class="hidden" />
            <button 
              type="button" 
              (click)="triggerReselect()"
              class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
            >
              Cargar otro archivo
            </button>

            <div class="flex gap-3">
              <button 
                type="button" 
                (click)="cancelPdfConfirm()" 
                class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
              >
                Cancelar
              </button>
              <button 
                type="button" 
                (click)="confirmPdfUpload()" 
                class="px-4 py-1.5 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold cursor-pointer"
              >
                Confirmar documento
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. PDF Deletion Confirmation Modal -->
      <div *ngIf="showDeletePdfConfirmModal()" class="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4 no-print">
        <div class="bg-white border border-slate-900 rounded-lg p-5 max-w-sm w-full shadow-lg space-y-4">
          <div class="flex items-center gap-2">
            <svg class="h-5 w-5 text-red-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 class="font-bold text-slate-900 text-sm">Eliminar Documento</h3>
          </div>
          <p class="text-xs text-slate-600 leading-normal">
            Este documento será eliminado. ¿Desea continuar?
          </p>
          <div class="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              (click)="cancelDeletePdf()" 
              class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              (click)="confirmDeletePdf()" 
              class="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold cursor-pointer"
            >
              Eliminar
            </button>
          </div>
        </div>
      </div>

      <!-- 3. Modular Save Confirmation Modal -->
      <div *ngIf="showSaveConfirmModal()" class="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4 no-print">
        <div class="bg-white border border-slate-900 rounded-lg p-5 max-w-sm w-full shadow-lg space-y-4">
          <div class="flex items-center gap-2">
            <svg class="h-5 w-5 text-[#0c406b] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 class="font-bold text-slate-900 text-sm">Guardar Cambios</h3>
          </div>
          <p class="text-xs text-slate-600 leading-normal">
            ¿Desea guardar los cambios realizados?
          </p>
          <div class="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              (click)="cancelSaveSection()" 
              class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              (click)="confirmSaveSection()" 
              class="px-4 py-1.5 bg-[#0c406b] hover:bg-[#082849] text-white rounded text-xs font-bold cursor-pointer"
            >
              Confirmar
            </button>
          </div>
        </div>
      </div>

      <!-- 4. Global Registration Confirmation Modal -->
      <div *ngIf="showRegisterConfirmModal()" class="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4 no-print">
        <div class="bg-white border border-slate-900 rounded-lg p-5 max-w-sm w-full shadow-lg space-y-4">
          <div class="flex items-center gap-2">
            <svg class="h-5 w-5 text-[#0c406b] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 class="font-bold text-slate-900 text-sm">Registrar Expediente</h3>
          </div>
          <p class="text-xs text-slate-600 leading-normal">
            ¿Desea guardar los cambios realizados?
          </p>
          <div class="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              (click)="cancelRegisterConfirm()" 
              class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-bold text-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              (click)="confirmRegisterNew()" 
              class="px-4 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded text-xs font-bold cursor-pointer"
            >
              Confirmar
            </button>
          </div>
        </div>
      </div>

    </div>
  `
})
export class PacienteFormComponent implements OnInit {
  protected readonly patientService = inject(PacienteService);
  protected readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly uiService = inject(UiService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly activeRoute = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);

  form!: FormGroup;
  isEditMode = false;
  originalDni = '';

  // Reactive state signals
  selectedSpecialty = signal('');
  readonly filteredDoctors = computed(() => {
    return this.patientService.getDoctorsBySpecialty(this.selectedSpecialty());
  });
  dniError = signal<string | null>(null);
  registerSuccess = signal(false);
  
  // Section saving feedback state
  savedSections = signal<Record<string, boolean>>({});

  readonly timeSlots12 = this.generateTimeSlots12();

  private generateTimeSlots12(): string[] {
    const slots: string[] = [];
    for (let h = 1; h <= 12; h++) {
      const hStr = String(h).padStart(2, '0');
      slots.push(`${hStr}:00`);
      slots.push(`${hStr}:30`);
    }
    return slots;
  }

  getTimeSlots12ForControl(controlPath: string): string[] {
    const currentVal = this.form?.get(controlPath)?.value;
    const slots = [...this.timeSlots12];
    if (currentVal && !slots.includes(currentVal)) {
      slots.push(currentVal);
      slots.sort();
    }
    return slots;
  }

  private parse24To12(time24: string | null | undefined): { hora12: string; periodo: string } {
    if (!time24) return { hora12: '', periodo: 'AM' };
    const parts = time24.split(':');
    if (parts.length < 2) return { hora12: '', periodo: 'AM' };
    let h = parseInt(parts[0], 10);
    const m = parts[1];
    if (isNaN(h)) return { hora12: '', periodo: 'AM' };
    
    const periodo = h >= 12 ? 'PM' : 'AM';
    let h12 = h % 12;
    if (h12 === 0) h12 = 12;
    const hora12 = `${String(h12).padStart(2, '0')}:${m}`;
    return { hora12, periodo };
  }

  private combineTo24(hora12: string | null | undefined, periodo: string | null | undefined): string {
    if (!hora12) return '';
    const parts = hora12.split(':');
    if (parts.length < 2) return '';
    let h = parseInt(parts[0], 10);
    const m = parts[1];
    if (isNaN(h)) return '';

    const isPm = periodo === 'PM';
    if (isPm) {
      if (h < 12) h += 12;
    } else {
      if (h === 12) h = 0;
    }
    return `${String(h).padStart(2, '0')}:${m}:00`;
  }

  private setupTimeSplitSync(groupPath: string): void {
    const group = this.form.get(groupPath) as FormGroup;
    if (!group) return;

    const hora12Ctrl = group.get('hora12');
    const periodoCtrl = group.get('periodo');
    const horaCtrl = group.get('hora');

    const updateHora = () => {
      const h12 = hora12Ctrl?.value;
      const per = periodoCtrl?.value;
      if (h12) {
        const h24 = this.combineTo24(h12, per);
        horaCtrl?.setValue(h24, { emitEvent: false });
      } else {
        horaCtrl?.setValue('', { emitEvent: false });
      }
    };

    hora12Ctrl?.valueChanges.subscribe(() => updateHora());
    periodoCtrl?.valueChanges.subscribe(() => updateHora());
  }

  // IFrame visualization data URL
  safePdfUrl: SafeResourceUrl | null = null;

  // Track if uploaded documents are pending save
  isPdf1Dirty = false;
  isPdf2Dirty = false;

  // ================= MODALS SIGNALS STATE =================
  // 1. PDF Upload Confirmation Modal
  showPdfConfirmModal = signal(false);
  tempPdfNum = signal<1 | 2 | null>(null);
  tempPdfName = signal<string>('');
  tempPdfData = signal<string>('');
  tempPdfUrl = signal<SafeResourceUrl | null>(null);

  // 2. PDF Delete Confirmation Modal
  showDeletePdfConfirmModal = signal(false);
  pdfIndexToDelete = signal<1 | 2 | null>(null);

  // 3. Section Save Confirmation Modal
  showSaveConfirmModal = signal(false);
  sectionToSave = signal<string>('');

  // 4. Global Registration Confirmation Modal
  showRegisterConfirmModal = signal(false);

  private updatingSpecialtyDoctor = false;

  constructor() {
    effect(() => {
      const users = this.patientService.systemUsers();
      if (users.length > 0 && this.form) {
        const spec = this.form.get('expediente.especialidad')?.value;
        const doc = this.form.get('expediente.medicoTratante')?.value;
        
        // Re-apply values to make sure select options bind correctly
        if (spec) {
          this.form.get('expediente.especialidad')?.setValue(spec, { emitEvent: false });
        }
        if (doc) {
          this.form.get('expediente.medicoTratante')?.setValue(doc, { emitEvent: false });
        }
      }
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.setupAgeCalculation();
    this.setupSpecialtyDoctorLogic();
    this.setupTimeSplitSync('expediente.evaluacionPostOp1');
    this.setupTimeSplitSync('expediente.evaluacionPostOp2');

    const dniParam = this.activeRoute.snapshot.paramMap.get('dni');
    if (dniParam) {
      this.isEditMode = true;
      this.originalDni = dniParam;
      const patient = this.patientService.getPatientByDni(dniParam);
      if (patient) {
        this.loadPacienteData(patient);
      } else {
        alert('Expediente no encontrado.');
        this.router.navigate(['/dashboard/paciente']);
      }
    }

    this.applyRoleRestrictions();
  }

  private initForm(): void {
    this.form = this.fb.group({
      dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      fechaNacimiento: ['', Validators.required],
      edad: [{ value: 0, disabled: true }],
      sexo: ['Femenino', Validators.required],
      telefono: [''],
      correo: ['', [Validators.email]],
      direccion: [''],
      
      expediente: this.fb.group({
        solicitudNro: ['', Validators.required],
        especialidad: [''],
        medicoTratante: [''],
        fechaEvaluacion: [''],
        diagnosticoPaciente: [''],
        
        // Two separate Otras Observaciones fields
        otrasObservacionesDiagnostico: [''],
        otrasObservacionesProcedimiento: [''],
        
        procedimientoQuirurgico: [''],
        fechaCirugia: [''],
        ubicacionFisica: [''],
        
        pdf1Name: [''],
        pdf1Data: [''],
        pdf2Name: [''],
        pdf2Data: [''],
        activePdfIndex: [0],

        cartaGarantia1: this.fb.group({
          nroCarta: [''],
          fechaInicio: [''],
          fechaVencimiento: [''],
          montoAprobado: [null, [Validators.pattern(/^[0-9,]+(\.[0-9]{1,2})?$/)]]
        }),
        cartaGarantia2: this.fb.group({
          nroCarta: [''],
          fechaInicio: [''],
          fechaVencimiento: [''],
          montoAprobado: [null, [Validators.pattern(/^[0-9,]+(\.[0-9]{1,2})?$/)]]
        }),
        
        evaluacionPostOp1: this.fb.group({
          fecha: [''],
          hora: [''],
          hora12: [''],
          periodo: ['AM'],
          comentarios: ['']
        }),
        evaluacionPostOp2: this.fb.group({
          fecha: [''],
          hora: [''],
          hora12: [''],
          periodo: ['AM'],
          comentarios: ['']
        }),
        
        factura: this.fb.group({
          fecha: [''],
          nroFactura: [''],
          montoFacturado: [null, [Validators.pattern(/^[0-9,]+(\.[0-9]{1,2})?$/)]]
        })
      }, { validators: [dateChronologyValidator] })
    });
  }

  formatOnBlur(controlPath: string): void {
    const control = this.form.get(controlPath);
    if (control && control.value) {
      const formatted = this.formatNumberWithCommas(control.value);
      if (formatted) {
        control.setValue(formatted, { emitEvent: false });
      }
    }
  }

  formatOnInput(event: Event, controlPath: string): void {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    if (!value) return;

    const selectionStart = input.selectionStart ?? 0;
    const valueBeforeCursor = value.substring(0, selectionStart);
    const digitsBeforeCursor = valueBeforeCursor.replace(/[^0-9.]/g, '').length;

    let cleaned = value.replace(/[^0-9.]/g, '');
    const dotIndex = cleaned.indexOf('.');
    let integerPart = cleaned;
    let decimalPart = '';
    if (dotIndex !== -1) {
      integerPart = cleaned.substring(0, dotIndex);
      decimalPart = '.' + cleaned.substring(dotIndex + 1).substring(0, 2);
    }

    const num = parseInt(integerPart, 10);
    let formatted = '';
    if (!isNaN(num)) {
      formatted = num.toLocaleString('en-US') + decimalPart;
    } else {
      formatted = cleaned.startsWith('.') ? '0' + decimalPart : '';
    }

    const control = this.form.get(controlPath);
    if (control) {
      control.setValue(formatted, { emitEvent: false });
      
      let newSelectionStart = 0;
      let digitsSeen = 0;
      for (let i = 0; i < formatted.length; i++) {
        if (/[0-9.]/.test(formatted[i])) {
          digitsSeen++;
        }
        newSelectionStart = i + 1;
        if (digitsSeen === digitsBeforeCursor) {
          break;
        }
      }

      setTimeout(() => {
        input.setSelectionRange(newSelectionStart, newSelectionStart);
      }, 0);
    }
  }

  formatNumberWithCommas(value: any): string {
    if (value === null || value === undefined || value === '') return '';
    const clean = String(value).replace(/,/g, '').trim();
    const num = parseFloat(clean);
    if (isNaN(num)) return '';
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  cleanCommaPrice(val: any): number | null {
    if (val === null || val === undefined || String(val).trim() === '') return null;
    const cleanStr = String(val).replace(/,/g, '').trim();
    const num = Number(cleanStr);
    return isNaN(num) ? null : num;
  }

  private parsePricesToNumbers(data: any): void {
    if (data.expediente) {
      if (data.expediente.cartaGarantia1) {
        data.expediente.cartaGarantia1.montoAprobado = this.cleanCommaPrice(data.expediente.cartaGarantia1.montoAprobado);
      }
      if (data.expediente.cartaGarantia2) {
        data.expediente.cartaGarantia2.montoAprobado = this.cleanCommaPrice(data.expediente.cartaGarantia2.montoAprobado);
      }
      if (data.expediente.factura) {
        data.expediente.factura.montoFacturado = this.cleanCommaPrice(data.expediente.factura.montoFacturado);
      }
      if (data.expediente.evaluacionPostOp1) {
        delete data.expediente.evaluacionPostOp1.hora12;
        delete data.expediente.evaluacionPostOp1.periodo;
      }
      if (data.expediente.evaluacionPostOp2) {
        delete data.expediente.evaluacionPostOp2.hora12;
        delete data.expediente.evaluacionPostOp2.periodo;
      }
    }
  }

  private loadPacienteData(p: Paciente): void {
    const patched = JSON.parse(JSON.stringify(p));
    if (patched.expediente) {
      if (patched.expediente.cartaGarantia1 && patched.expediente.cartaGarantia1.montoAprobado !== null && patched.expediente.cartaGarantia1.montoAprobado !== undefined) {
        patched.expediente.cartaGarantia1.montoAprobado = this.formatNumberWithCommas(patched.expediente.cartaGarantia1.montoAprobado);
      }
      if (patched.expediente.cartaGarantia2 && patched.expediente.cartaGarantia2.montoAprobado !== null && patched.expediente.cartaGarantia2.montoAprobado !== undefined) {
        patched.expediente.cartaGarantia2.montoAprobado = this.formatNumberWithCommas(patched.expediente.cartaGarantia2.montoAprobado);
      }
      if (patched.expediente.factura && patched.expediente.factura.montoFacturado !== null && patched.expediente.factura.montoFacturado !== undefined) {
        patched.expediente.factura.montoFacturado = this.formatNumberWithCommas(patched.expediente.factura.montoFacturado);
      }
    }

    this.form.patchValue(patched);

    // Initialise auxiliary split time controls
    const ev1Hora = patched.expediente?.evaluacionPostOp1?.hora;
    const ev1Split = this.parse24To12(ev1Hora);
    this.form.get('expediente.evaluacionPostOp1.hora12')?.setValue(ev1Split.hora12, { emitEvent: false });
    this.form.get('expediente.evaluacionPostOp1.periodo')?.setValue(ev1Split.periodo, { emitEvent: false });

    const ev2Hora = patched.expediente?.evaluacionPostOp2?.hora;
    const ev2Split = this.parse24To12(ev2Hora);
    this.form.get('expediente.evaluacionPostOp2.hora12')?.setValue(ev2Split.hora12, { emitEvent: false });
    this.form.get('expediente.evaluacionPostOp2.periodo')?.setValue(ev2Split.periodo, { emitEvent: false });
    
    const spec = p.expediente.especialidad;
    if (spec) {
      this.selectedSpecialty.set(spec);
    }

    this.updatePdfPreview();
  }

  formatNameInput(controlName: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const formatted = this.capitalizeWords(input.value);
    this.form.get(controlName)?.setValue(formatted, { emitEvent: false });
    input.setSelectionRange(start, end);
  }

  capitalizeWords(val: string): string {
    if (!val) return '';
    return val.replace(/(^|\s)\p{L}/gu, (match) => match.toUpperCase());
  }

  isDateInPast(dateString: string): boolean {
    if (!dateString) return false;
    const parts = dateString.split('-');
    if (parts.length !== 3) return false;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const dateVal = new Date(year, month, day);
    
    const today = new Date();
    const todayNoTime = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    return dateVal.getTime() < todayNoTime.getTime();
  }

  private applyRoleRestrictions(): void {
    if (this.authService.isDoctor()) {
      this.form.get('nombre')?.disable();
      this.form.get('apellido')?.disable();
      this.form.get('dni')?.disable();
      this.form.get('fechaNacimiento')?.disable();
      this.form.get('sexo')?.disable();
      this.form.get('telefono')?.disable();
      this.form.get('correo')?.disable();
      this.form.get('direccion')?.disable();

      this.form.get('expediente.cartaGarantia1')?.disable();
      this.form.get('expediente.cartaGarantia2')?.disable();
      this.form.get('expediente.factura')?.disable();

      // Lock treating physician if it is already set (not empty) and user is a doctor
      const medico = this.form.get('expediente.medicoTratante')?.value;
      if (medico && medico.trim() !== '') {
        this.form.get('expediente.medicoTratante')?.disable();
        this.form.get('expediente.especialidad')?.disable();
      } else {
        this.form.get('expediente.medicoTratante')?.enable();
        this.form.get('expediente.especialidad')?.enable();
      }

      // Lock first evaluation date if in the past and user is doctor
      const fechaEval = this.form.get('expediente.fechaEvaluacion')?.value;
      if (fechaEval && this.isDateInPast(fechaEval)) {
        this.form.get('expediente.fechaEvaluacion')?.disable();
      } else {
        this.form.get('expediente.fechaEvaluacion')?.enable();
      }

      // Lock post-op 1 date and fields if date is in the past and user is doctor
      const fechaPost1 = this.form.get('expediente.evaluacionPostOp1.fecha')?.value;
      if (fechaPost1 && this.isDateInPast(fechaPost1)) {
        this.form.get('expediente.evaluacionPostOp1.fecha')?.disable();
        this.form.get('expediente.evaluacionPostOp1.hora')?.disable();
        this.form.get('expediente.evaluacionPostOp1.hora12')?.disable();
        this.form.get('expediente.evaluacionPostOp1.periodo')?.disable();
        this.form.get('expediente.evaluacionPostOp1.comentarios')?.disable();
      } else {
        this.form.get('expediente.evaluacionPostOp1.fecha')?.enable();
        this.form.get('expediente.evaluacionPostOp1.hora')?.enable();
        this.form.get('expediente.evaluacionPostOp1.hora12')?.enable();
        this.form.get('expediente.evaluacionPostOp1.periodo')?.enable();
        this.form.get('expediente.evaluacionPostOp1.comentarios')?.enable();
      }

      // Lock post-op 2 date and fields if date is in the past and user is doctor
      const fechaPost2 = this.form.get('expediente.evaluacionPostOp2.fecha')?.value;
      if (fechaPost2 && this.isDateInPast(fechaPost2)) {
        this.form.get('expediente.evaluacionPostOp2.fecha')?.disable();
        this.form.get('expediente.evaluacionPostOp2.hora')?.disable();
        this.form.get('expediente.evaluacionPostOp2.hora12')?.disable();
        this.form.get('expediente.evaluacionPostOp2.periodo')?.disable();
        this.form.get('expediente.evaluacionPostOp2.comentarios')?.disable();
      } else {
        this.form.get('expediente.evaluacionPostOp2.fecha')?.enable();
        this.form.get('expediente.evaluacionPostOp2.hora')?.enable();
        this.form.get('expediente.evaluacionPostOp2.hora12')?.enable();
        this.form.get('expediente.evaluacionPostOp2.periodo')?.enable();
        this.form.get('expediente.evaluacionPostOp2.comentarios')?.enable();
      }
    } else {
      // Admin / superadmin can edit everything
      this.form.get('expediente.medicoTratante')?.enable();
      this.form.get('expediente.especialidad')?.enable();
      this.form.get('expediente.fechaEvaluacion')?.enable();
      this.form.get('expediente.evaluacionPostOp1.fecha')?.enable();
      this.form.get('expediente.evaluacionPostOp1.hora')?.enable();
      this.form.get('expediente.evaluacionPostOp1.hora12')?.enable();
      this.form.get('expediente.evaluacionPostOp1.periodo')?.enable();
      this.form.get('expediente.evaluacionPostOp1.comentarios')?.enable();
      this.form.get('expediente.evaluacionPostOp2.fecha')?.enable();
      this.form.get('expediente.evaluacionPostOp2.hora')?.enable();
      this.form.get('expediente.evaluacionPostOp2.hora12')?.enable();
      this.form.get('expediente.evaluacionPostOp2.periodo')?.enable();
      this.form.get('expediente.evaluacionPostOp2.comentarios')?.enable();
    }
  }

  private setupAgeCalculation(): void {
    this.form.get('fechaNacimiento')?.valueChanges.subscribe(val => {
      if (val) {
        const calculatedAge = this.patientService.calculateAge(val);
        this.form.get('edad')?.setValue(calculatedAge, { emitEvent: false });
      }
    });
  }

  private setupSpecialtyDoctorLogic(): void {
    const specialtyControl = this.form.get('expediente.especialidad');
    const doctorControl = this.form.get('expediente.medicoTratante');

    specialtyControl?.valueChanges.subscribe(spec => {
      if (this.updatingSpecialtyDoctor) return;
      this.updatingSpecialtyDoctor = true;
      try {
        this.selectedSpecialty.set(spec || '');

        const doctorsForSpec = this.patientService.getDoctorsBySpecialty(spec);
        if (spec && doctorsForSpec.length === 1) {
          doctorControl?.setValue(doctorsForSpec[0]);
        } else {
          const currentDoc = doctorControl?.value;
          if (currentDoc && !doctorsForSpec.includes(currentDoc)) {
            doctorControl?.setValue('');
          }
        }
      } finally {
        this.updatingSpecialtyDoctor = false;
      }
    });

    doctorControl?.valueChanges.subscribe(doc => {
      if (this.updatingSpecialtyDoctor) return;
      this.updatingSpecialtyDoctor = true;
      try {
        if (doc) {
          const spec = this.patientService.getSpecialtyByDoctor(doc);
          if (spec) {
            specialtyControl?.setValue(spec);
            this.selectedSpecialty.set(spec);
          }
        }
      } finally {
        this.updatingSpecialtyDoctor = false;
      }
    });
  }

  getPacienteFullName(): string {
    const nombre = this.form.get('nombre')?.value || '';
    const apellido = this.form.get('apellido')?.value || '';
    const fullName = `${nombre} ${apellido}`.trim().toUpperCase();
    return fullName || 'NUEVO PACIENTE';
  }

  // --- PDF Carga, Modal Confirm y Visor ---
  onFileSelected(event: Event, pdfNum: 1 | 2): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.processSelectedPdf(input.files[0], pdfNum);
    }
  }

  private processSelectedPdf(file: File, pdfNum: 1 | 2): void {
    if (file.type !== 'application/pdf') {
      alert('Formato no válido. Debe seleccionar un archivo PDF.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      
      // Store in temp signals and trigger the confirmation modal
      this.tempPdfNum.set(pdfNum);
      this.tempPdfName.set(file.name);
      this.tempPdfData.set(dataUrl);
      this.tempPdfUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(dataUrl));
      
      this.showPdfConfirmModal.set(true); // Open the verification modal
    };
    reader.readAsDataURL(file);
  }

  // Double trigger upload dialog inside modal
  triggerReselect(): void {
    document.getElementById('reselectFileInput')?.click();
  }

  // Handling "Cargar otro archivo" file selection
  onFileReselected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const num = this.tempPdfNum();
    if (input.files && input.files[0] && num) {
      this.processSelectedPdf(input.files[0], num);
    }
  }

  confirmPdfUpload(): void {
    const num = this.tempPdfNum();
    const name = this.tempPdfName();
    const data = this.tempPdfData();

    if (num && name && data) {
      const expedienteGroup = this.form.get('expediente') as FormGroup;
      if (num === 1) {
        expedienteGroup.get('pdf1Name')?.setValue(name);
        expedienteGroup.get('pdf1Data')?.setValue(data);
        this.isPdf1Dirty = true;
      } else {
        expedienteGroup.get('pdf2Name')?.setValue(name);
        expedienteGroup.get('pdf2Data')?.setValue(data);
        this.isPdf2Dirty = true;
      }

      expedienteGroup.get('activePdfIndex')?.setValue(num);
      this.updatePdfPreview();
    }

    this.cancelPdfConfirm();
  }

  cancelPdfConfirm(): void {
    this.showPdfConfirmModal.set(false);
    this.tempPdfNum.set(null);
    this.tempPdfName.set('');
    this.tempPdfData.set('');
    this.tempPdfUrl.set(null);
  }

  previewUploadedPdf(pdfNum: 1 | 2): void {
    this.form.get('expediente.activePdfIndex')?.setValue(pdfNum);
    this.updatePdfPreview();
  }

  setActivePdfIndex(idx: number): void {
    this.form.get('expediente.activePdfIndex')?.setValue(idx);
    this.updatePdfPreview();
  }

  activePdfButtonClass(idx: number): string {
    const active = this.form.get('expediente.activePdfIndex')?.value;
    if (active === idx) {
      return 'bg-[#0c406b] border-[#0c406b] text-white shadow-xs';
    }
    return 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-800';
  }

  // Delete PDF dialog trigger
  triggerDeletePdf(pdfNum: 1 | 2): void {
    this.pdfIndexToDelete.set(pdfNum);
    this.showDeletePdfConfirmModal.set(true);
  }

  confirmDeletePdf(): void {
    const pdfNum = this.pdfIndexToDelete();
    if (pdfNum) {
      const expedienteGroup = this.form.get('expediente') as FormGroup;
      if (pdfNum === 1) {
        expedienteGroup.get('pdf1Name')?.setValue('');
        expedienteGroup.get('pdf1Data')?.setValue('');
        this.isPdf1Dirty = false;
      } else {
        expedienteGroup.get('pdf2Name')?.setValue('');
        expedienteGroup.get('pdf2Data')?.setValue('');
        this.isPdf2Dirty = false;
      }

      const activeIndex = expedienteGroup.get('activePdfIndex')?.value;
      if (activeIndex === pdfNum) {
        const otherNum = pdfNum === 1 ? 2 : 1;
        const otherData = expedienteGroup.get(otherNum === 1 ? 'pdf1Data' : 'pdf2Data')?.value;
        if (otherData) {
          expedienteGroup.get('activePdfIndex')?.setValue(otherNum);
        } else {
          expedienteGroup.get('activePdfIndex')?.setValue(0);
        }
      }
      this.updatePdfPreview();
    }
    this.cancelDeletePdf();
  }

  cancelDeletePdf(): void {
    this.showDeletePdfConfirmModal.set(false);
    this.pdfIndexToDelete.set(null);
  }

  updatePdfPreview(): void {
    const expedienteGroup = this.form.get('expediente') as FormGroup;
    const activeIndex = expedienteGroup.get('activePdfIndex')?.value;
    let dataUrl = '';
    
    if (activeIndex === 1) {
      dataUrl = expedienteGroup.get('pdf1Data')?.value || '';
    } else if (activeIndex === 2) {
      dataUrl = expedienteGroup.get('pdf2Data')?.value || '';
    }

    if (dataUrl) {
      this.safePdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(dataUrl);
    } else {
      this.safePdfUrl = null;
    }
  }

  // --- Modular Save triggers ---
  triggerSaveSection(sectionKey: string): void {
    this.sectionToSave.set(sectionKey);
    this.showSaveConfirmModal.set(true);
  }

  confirmSaveSection(): void {
    const key = this.sectionToSave();
    if (key) {
      this.executeSaveSection(key);
    }
    this.cancelSaveSection();
  }

  cancelSaveSection(): void {
    this.showSaveConfirmModal.set(false);
    this.sectionToSave.set('');
  }

  private executeSaveSection(sectionKey: string): void {
    this.dniError.set(null);
    const dni = this.form.get('dni')?.value;
    const nombre = this.form.get('nombre')?.value;
    const apellido = this.form.get('apellido')?.value;

    if (!dni || dni.length !== 8) {
      this.dniError.set('Ingrese un DNI válido de 8 dígitos para guardar.');
      return;
    }

    if (!nombre || !apellido) {
      this.dniError.set('Ingrese el Nombre y Apellido del paciente.');
      return;
    }

    if (!this.patientService.isDniUnique(dni, this.originalDni)) {
      this.dniError.set(`El DNI '${dni}' ya pertenece a otro expediente.`);
      return;
    }

    const rawData: Paciente = this.form.getRawValue();
    this.parsePricesToNumbers(rawData);
    this.uiService.showLoading();
    this.patientService.savePatient(rawData, this.isEditMode).subscribe({
      next: () => {
        this.uiService.hideLoading();
        if (!this.isEditMode) {
          this.isEditMode = true;
          this.originalDni = dni;
        }

        let actionLog = '';
        const originalPatient = this.patientService.getPatientByDni(this.originalDni);
        const modifiedFields = this.getModifiedFields(sectionKey, rawData, originalPatient);
        const fieldsStr = modifiedFields.length > 0 ? ` (campos: ${modifiedFields.join(', ')})` : '';

        if (sectionKey === 'paciente') {
          actionLog = `actualizó la información personal del paciente${fieldsStr}`;
        } else if (sectionKey === 'expediente') {
          actionLog = `actualizó los datos clínicos del expediente${fieldsStr}`;
        } else if (sectionKey === 'pdf') {
          actionLog = `modificó los documentos PDF escaneados${fieldsStr}`;
          this.isPdf1Dirty = false;
          this.isPdf2Dirty = false;
        } else if (sectionKey === 'garantias') {
          actionLog = `modificó las cartas de garantía${fieldsStr}`;
        } else if (sectionKey === 'evaluaciones') {
          actionLog = `actualizó las evaluaciones postoperatorias${fieldsStr}`;
        } else if (sectionKey === 'factura') {
          actionLog = `actualizó el registro de facturación${fieldsStr}`;
        }

        this.notificationService.addNotification(actionLog, `${rawData.nombre} ${rawData.apellido}`);
        this.applyRoleRestrictions();
        this.uiService.showToast('Cambios guardados con éxito', 'success');

        const sectionStates = { ...this.savedSections() };
        sectionStates[sectionKey] = true;
        this.savedSections.set(sectionStates);

        setTimeout(() => {
          const resetStates = { ...this.savedSections() };
          resetStates[sectionKey] = false;
          this.savedSections.set(resetStates);
        }, 3000);
      },
      error: (err) => {
        this.uiService.hideLoading();
        console.error('Error al guardar sección:', err);
        const detail = err.error?.errors ? ': ' + err.error.errors.join(', ') : '';
        this.dniError.set((err.error?.message || 'Error al intentar guardar los cambios.') + detail);
        this.uiService.showToast('Error al guardar los cambios', 'error');
      }
    });
  }

  // --- Creation Mode Register triggers ---
  triggerRegisterNew(): void {
    this.dniError.set(null);
    if (this.form.invalid) {
      this.dniError.set('Por favor, complete todos los campos obligatorios del formulario antes de registrar.');
      return;
    }

    const dni = this.form.get('dni')?.value;
    if (!this.patientService.isDniUnique(dni)) {
      this.dniError.set(`El DNI '${dni}' ya se encuentra registrado en el sistema.`);
      return;
    }

    this.showRegisterConfirmModal.set(true);
  }

  confirmRegisterNew(): void {
    this.showRegisterConfirmModal.set(false);
    this.executeRegisterNew();
  }

  cancelRegisterConfirm(): void {
    this.showRegisterConfirmModal.set(false);
  }

  private executeRegisterNew(): void {
    const rawData: Paciente = this.form.getRawValue();
    this.parsePricesToNumbers(rawData);

    this.uiService.showLoading();
    this.patientService.savePatient(rawData, false).subscribe({
      next: () => {
        this.uiService.hideLoading();
        // Save and reset file dirty status
        this.isPdf1Dirty = false;
        this.isPdf2Dirty = false;

        // Log notification
        this.notificationService.addNotification('registró un nuevo expediente médico', `${rawData.nombre} ${rawData.apellido}`);
        this.uiService.showToast('Expediente registrado con éxito', 'success');

        // Show feedback
        this.registerSuccess.set(true);

        setTimeout(() => {
          this.router.navigate(['/dashboard/paciente']);
        }, 2000);
      },
      error: (err) => {
        this.uiService.hideLoading();
        console.error('Error al registrar paciente:', err);
        const detail = err.error?.errors ? ': ' + err.error.errors.join(', ') : '';
        this.dniError.set((err.error?.message || 'Error al intentar registrar al paciente en el sistema.') + detail);
        this.uiService.showToast('Error al registrar el expediente', 'error');
      }
    });
  }

  private readonly FIELD_LABELS: Record<string, string> = {
    nombre: 'Nombre',
    apellido: 'Apellido',
    dni: 'DNI',
    fechaNacimiento: 'Fecha de Nacimiento',
    sexo: 'Sexo',
    telefono: 'Teléfono',
    correo: 'Correo Electrónico',
    direccion: 'Dirección Física',
    solicitudNro: 'Solicitud N°',
    especialidad: 'Especialidad',
    medicoTratante: 'Médico Tratante',
    fechaEvaluacion: 'Fecha de Evaluación',
    diagnosticoPaciente: 'Diagnóstico',
    procedimientoQuirurgico: 'Procedimiento Quirúrgico',
    fechaCirugia: 'Fecha de Cirugía',
    ubicacionFisica: 'Ubicación Física',
    otrasObservacionesDiagnostico: 'Otras Observaciones (Diagnóstico)',
    otrasObservacionesProcedimiento: 'Otras Observaciones (Procedimiento)',
    pdf1Name: 'Documento PDF N° 1',
    pdf2Name: 'Documento PDF N° 2',
    activePdfIndex: 'PDF Activo',
    'cartaGarantia1.nroCarta': 'N° Carta de Garantía Inicial',
    'cartaGarantia1.fechaInicio': 'Fecha Inicio (Garantía Inicial)',
    'cartaGarantia1.fechaVencimiento': 'Fecha Vence (Garantía Inicial)',
    'cartaGarantia1.montoAprobado': 'Monto Aprobado (Garantía Inicial)',
    'cartaGarantia2.nroCarta': 'N° Carta de Garantía Ampliación',
    'cartaGarantia2.fechaInicio': 'Fecha Inicio (Garantía Ampliación)',
    'cartaGarantia2.fechaVencimiento': 'Fecha Vence (Garantía Ampliación)',
    'cartaGarantia2.montoAprobado': 'Monto Aprobado (Garantía Ampliación)',
    'evaluacionPostOp1.fecha': 'Fecha (Primera Evaluación)',
    'evaluacionPostOp1.hora': 'Hora (Primera Evaluación)',
    'evaluacionPostOp1.comentarios': 'Detalles / Evolución (Primera Evaluación)',
    'evaluacionPostOp2.fecha': 'Fecha (Segunda Evaluación)',
    'evaluacionPostOp2.hora': 'Hora (Segunda Evaluación)',
    'evaluacionPostOp2.comentarios': 'Detalles / Evolución (Segunda Evaluación)',
    'factura.fecha': 'Fecha Factura',
    'factura.nroFactura': 'N° Factura',
    'factura.montoFacturado': 'Monto Facturado'
  };

  private getModifiedFields(sectionKey: string, rawData: any, original: any): string[] {
    if (!original) return [];
    const modified: string[] = [];

    const compareValues = (path: string, newVal: any, oldVal: any) => {
      const normNew = (newVal === null || newVal === undefined) ? '' : String(newVal).trim();
      const normOld = (oldVal === null || oldVal === undefined) ? '' : String(oldVal).trim();
      if (normNew !== normOld) {
        const label = this.FIELD_LABELS[path] || path;
        modified.push(label);
      }
    };

    if (sectionKey === 'paciente') {
      const keys = ['nombre', 'apellido', 'dni', 'fechaNacimiento', 'sexo', 'telefono', 'correo', 'direccion'];
      for (const k of keys) {
        compareValues(k, rawData[k], original[k]);
      }
    } else if (sectionKey === 'expediente') {
      const keys = [
        'solicitudNro', 'especialidad', 'medicoTratante', 'fechaEvaluacion',
        'diagnosticoPaciente', 'procedimientoQuirurgico', 'fechaCirugia',
        'ubicacionFisica', 'otrasObservacionesDiagnostico', 'otrasObservacionesProcedimiento'
      ];
      const rawExp = rawData.expediente || {};
      const origExp = original.expediente || {};
      for (const k of keys) {
        compareValues(k, rawExp[k], origExp[k]);
      }
    } else if (sectionKey === 'pdf') {
      const keys = ['pdf1Name', 'pdf2Name', 'activePdfIndex'];
      const rawExp = rawData.expediente || {};
      const origExp = original.expediente || {};
      for (const k of keys) {
        compareValues(k, rawExp[k], origExp[k]);
      }
    } else if (sectionKey === 'garantias') {
      const rawExp = rawData.expediente || {};
      const origExp = original.expediente || {};
      const cg1 = rawExp.cartaGarantia1 || {};
      const ocg1 = origExp.cartaGarantia1 || {};
      const cg2 = rawExp.cartaGarantia2 || {};
      const ocg2 = origExp.cartaGarantia2 || {};
      
      const subkeys = ['nroCarta', 'fechaInicio', 'fechaVencimiento', 'montoAprobado'];
      for (const sk of subkeys) {
        compareValues(`cartaGarantia1.${sk}`, cg1[sk], ocg1[sk]);
        compareValues(`cartaGarantia2.${sk}`, cg2[sk], ocg2[sk]);
      }
    } else if (sectionKey === 'evaluaciones') {
      const rawExp = rawData.expediente || {};
      const origExp = original.expediente || {};
      const ev1 = rawExp.evaluacionPostOp1 || {};
      const oev1 = origExp.evaluacionPostOp1 || {};
      const ev2 = rawExp.evaluacionPostOp2 || {};
      const oev2 = origExp.evaluacionPostOp2 || {};

      const subkeys = ['fecha', 'hora', 'comentarios'];
      for (const sk of subkeys) {
        compareValues(`evaluacionPostOp1.${sk}`, ev1[sk], oev1[sk]);
        compareValues(`evaluacionPostOp2.${sk}`, ev2[sk], oev2[sk]);
      }
    } else if (sectionKey === 'factura') {
      const rawExp = rawData.expediente || {};
      const origExp = original.expediente || {};
      const f = rawExp.factura || {};
      const of = origExp.factura || {};

      const subkeys = ['fecha', 'nroFactura', 'montoFacturado'];
      for (const sk of subkeys) {
        compareValues(`factura.${sk}`, f[sk], of[sk]);
      }
    }

    return modified;
  }
}
