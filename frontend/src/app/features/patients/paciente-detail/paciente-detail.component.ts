import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PacienteService } from '../../../core/services/paciente.service';
import { Paciente } from '../../../core/models/paciente.model';

@Component({
  selector: 'app-paciente-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6 font-sans pb-12">
      <!-- Non-Printable Toolbar -->
      <div class="flex justify-between items-center bg-white border border-slate-200 rounded-lg p-3 shadow-xs no-print">
        <a 
          routerLink="/dashboard/paciente"
          class="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md text-xs font-bold text-slate-800 transition-colors cursor-pointer"
        >
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver al Directorio
        </a>

        <div class="flex items-center gap-3">
          <!-- Download Word -->
          <button 
            (click)="downloadWord()"
            class="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-md text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <svg class="h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Descargar Word (.doc)
          </button>

          <!-- Print Button -->
          <button 
            (click)="printRecord()"
            class="flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 rounded-md text-xs font-bold text-white transition-colors shadow-xs cursor-pointer"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Imprimir Expediente
          </button>
        </div>
      </div>

      <!-- Printable A4 Document Container -->
      <div *ngIf="patient() as p" class="printable-a4 font-sans text-black leading-relaxed border border-slate-200 bg-white max-w-4xl mx-auto">
        
        <!-- Document Title / Header -->
        <div class="text-center border-b-2 border-slate-900 pb-4 mb-6">
          <h2 class="text-lg font-extrabold tracking-wider uppercase text-[#0c406b]">CLINICA VISTA ALEGRE</h2>
          <h3 class="text-base font-bold text-black mt-1">EXPEDIENTE MÉDICO ADMINISTRATIVO</h3>
          <div class="flex justify-between items-center text-[10px] text-slate-700 font-bold mt-3">
            <span>SOLICITUD N°: <strong class="font-mono text-black text-xs">{{ p.expediente.solicitudNro }}</strong></span>
            <span>UBICACIÓN FÍSICA: <strong class="text-black text-xs">{{ p.expediente.ubicacionFisica || 'SIN UBICACIÓN' }}</strong></span>
          </div>
        </div>

        <!-- Section 1: Patient Information -->
        <div class="mb-6">
          <h4 class="text-xs font-bold uppercase bg-slate-100 text-black px-2 py-1 rounded mb-3 border-l-4 border-[#0c406b]">
            I. Datos Personales del Paciente
          </h4>
          <div class="grid grid-cols-2 gap-y-2 gap-x-6 text-xs">
            <div class="flex border-b border-slate-200 py-1">
              <span class="font-bold w-36 text-slate-600">Paciente:</span>
              <span class="font-medium text-black">{{ p.nombre }} {{ p.apellido }}</span>
            </div>
            <div class="flex border-b border-slate-200 py-1">
              <span class="font-bold w-36 text-slate-600">DNI:</span>
              <span class="font-mono font-semibold text-black">{{ p.dni }}</span>
            </div>
            <div class="flex border-b border-slate-200 py-1">
              <span class="font-bold w-36 text-slate-600">Fecha Nacimiento:</span>
              <span class="text-black">{{ p.fechaNacimiento }}</span>
            </div>
            <div class="flex border-b border-slate-200 py-1">
              <span class="font-bold w-36 text-slate-600">Edad / Sexo:</span>
              <span class="text-black">{{ p.edad }} años / {{ p.sexo }}</span>
            </div>
            <div class="flex border-b border-slate-200 py-1">
              <span class="font-bold w-36 text-slate-600">Teléfono:</span>
              <span class="text-black">{{ p.telefono || 'No registrado' }}</span>
            </div>
            <div class="flex border-b border-slate-200 py-1">
              <span class="font-bold w-36 text-slate-600">Correo Electrónico:</span>
              <span class="text-black">{{ p.correo || 'No registrado' }}</span>
            </div>
            <div class="flex border-b border-slate-200 py-1 col-span-2">
              <span class="font-bold w-36 text-slate-600">Dirección Física:</span>
              <span class="text-black">{{ p.direccion || 'No registrada' }}</span>
            </div>
          </div>
        </div>

        <!-- Section 2: Clinical Details -->
        <div class="mb-6">
          <h4 class="text-xs font-bold uppercase bg-slate-100 text-black px-2 py-1 rounded mb-3 border-l-4 border-[#0c406b]">
            II. Información Clínica del Expediente
          </h4>
          <div class="grid grid-cols-2 gap-y-2 gap-x-6 text-xs mb-3">
            <div class="flex border-b border-slate-200 py-1">
              <span class="font-bold w-36 text-slate-600">Especialidad:</span>
              <span class="font-semibold text-black">{{ p.expediente.especialidad }}</span>
            </div>
            <div class="flex border-b border-slate-200 py-1">
              <span class="font-bold w-36 text-slate-600">Doctor Tratante:</span>
              <span class="font-semibold text-black">{{ p.expediente.medicoTratante }}</span>
            </div>
            <div class="flex border-b border-slate-200 py-1">
              <span class="font-bold w-36 text-slate-600">Fecha Evaluación:</span>
              <span class="text-black">{{ p.expediente.fechaEvaluacion | date:'dd/MM/yyyy':'UTC' }}</span>
            </div>
            <div class="flex border-b border-slate-200 py-1">
              <span class="font-bold w-36 text-slate-600">Fecha Cirugía:</span>
              <span class="text-black font-semibold">
                {{ p.expediente.fechaCirugia ? (p.expediente.fechaCirugia | date:'dd/MM/yyyy':'UTC') : 'No programada' }}
              </span>
            </div>
          </div>

          <!-- Diagnosis, Surgical Notes & Observations -->
          <div class="space-y-4 text-xs mt-4">
            <div>
              <span class="block font-bold text-slate-700 mb-1">DIAGNÓSTICO DEL PACIENTE:</span>
              <div class="bg-slate-50 border border-slate-300 rounded p-3 text-black whitespace-pre-wrap leading-relaxed font-sans font-medium">
                {{ p.expediente.diagnosticoPaciente }}
              </div>
            </div>

            <div>
              <span class="block font-bold text-slate-700 mb-1">PROCEDIMIENTO QUIRÚRGICO:</span>
              <div class="bg-slate-50 border border-slate-300 rounded p-3 text-black whitespace-pre-wrap leading-relaxed font-sans font-medium">
                {{ p.expediente.procedimientoQuirurgico }}
              </div>
            </div>
          </div>
        </div>

        <!-- Section 3: Warranty Letters -->
        <div class="mb-6">
          <h4 class="text-xs font-bold uppercase bg-slate-100 text-black px-2 py-1 rounded mb-3 border-l-4 border-[#0c406b]">
            III. Cartas de Garantía Aprobadas
          </h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <!-- Card 1 (Inicial) -->
            <div class="border border-slate-200 rounded-md p-3 bg-white space-y-1">
              <span class="block font-bold text-slate-800 border-b border-slate-200 pb-1">Carta de Garantía Inicial</span>
              <div *ngIf="p.expediente.cartaGarantia1.nroCarta; else emptyCarta1" class="space-y-1 pt-1.5 font-medium">
                <div class="flex justify-between">
                  <span class="text-slate-600">N° Carta:</span>
                  <span class="font-mono font-semibold text-black">{{ p.expediente.cartaGarantia1.nroCarta }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-600">Monto Aprobado:</span>
                  <span class="font-bold text-[#0c406b]">{{ (p.expediente.cartaGarantia1.montoAprobado !== null && p.expediente.cartaGarantia1.montoAprobado !== undefined) ? 'S/. ' + (p.expediente.cartaGarantia1.montoAprobado | number:'1.2-2':'en-US') : 'S/. 0.00' }}</span>
                </div>
                <div class="flex justify-between text-[11px]">
                  <span class="text-slate-600">Vigencia:</span>
                  <span>{{ p.expediente.cartaGarantia1.fechaInicio | date:'dd/MM/yyyy':'UTC' }} al {{ p.expediente.cartaGarantia1.fechaVencimiento | date:'dd/MM/yyyy':'UTC' }}</span>
                </div>
              </div>
              <ng-template #emptyCarta1>
                <p class="text-slate-500 italic py-2 text-center">No registrada</p>
              </ng-template>
            </div>

            <!-- Card 2 (Ampliación) -->
            <div class="border border-slate-200 rounded-md p-3 bg-white space-y-1">
              <span class="block font-bold text-slate-800 border-b border-slate-200 pb-1">Carta de Garantía Ampliación</span>
              <div *ngIf="p.expediente.cartaGarantia2.nroCarta; else emptyCarta2" class="space-y-1 pt-1.5 font-medium">
                <div class="flex justify-between">
                  <span class="text-slate-600">N° Carta:</span>
                  <span class="font-mono font-semibold text-black">{{ p.expediente.cartaGarantia2.nroCarta }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-600">Monto Aprobado:</span>
                  <span class="font-bold text-[#0c406b]">{{ (p.expediente.cartaGarantia2.montoAprobado !== null && p.expediente.cartaGarantia2.montoAprobado !== undefined) ? 'S/. ' + (p.expediente.cartaGarantia2.montoAprobado | number:'1.2-2':'en-US') : 'S/. 0.00' }}</span>
                </div>
                <div class="flex justify-between text-[11px]">
                  <span class="text-slate-600">Vigencia:</span>
                  <span>{{ p.expediente.cartaGarantia2.fechaInicio | date:'dd/MM/yyyy':'UTC' }} al {{ p.expediente.cartaGarantia2.fechaVencimiento | date:'dd/MM/yyyy':'UTC' }}</span>
                </div>
              </div>
              <ng-template #emptyCarta2>
                <p class="text-slate-500 italic py-2 text-center">No registrada</p>
              </ng-template>
            </div>
          </div>
        </div>

        <!-- Section 4: Post-Op Evaluations -->
        <div class="mb-6">
          <h4 class="text-xs font-bold uppercase bg-slate-100 text-black px-2 py-1 rounded mb-3 border-l-4 border-[#0c406b]">
            IV. Evaluaciones Post-Operatorias
          </h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <!-- Eval 1 -->
            <div class="border border-slate-200 rounded-md p-3 bg-white space-y-1">
              <div class="flex justify-between items-center border-b border-slate-200 pb-1">
                <span class="font-bold text-slate-800">Primera Evaluación</span>
                <span class="text-[10px] text-slate-600 font-mono font-bold" *ngIf="p.expediente.evaluacionPostOp1.fecha">
                  {{ p.expediente.evaluacionPostOp1.fecha | date:'dd/MM/yyyy':'UTC' }} - {{ formatTime12(p.expediente.evaluacionPostOp1.hora) }}
                </span>
              </div>
              <p class="text-black pt-1 text-[11px] leading-relaxed italic whitespace-pre-wrap font-medium">
                {{ p.expediente.evaluacionPostOp1.comentarios || 'Sin observaciones registradas.' }}
              </p>
            </div>

            <!-- Eval 2 -->
            <div class="border border-slate-200 rounded-md p-3 bg-white space-y-1">
              <div class="flex justify-between items-center border-b border-slate-200 pb-1">
                <span class="font-bold text-slate-800">Segunda Evaluación</span>
                <span class="text-[10px] text-slate-600 font-mono font-bold" *ngIf="p.expediente.evaluacionPostOp2.fecha">
                  {{ p.expediente.evaluacionPostOp2.fecha | date:'dd/MM/yyyy':'UTC' }} - {{ formatTime12(p.expediente.evaluacionPostOp2.hora) }}
                </span>
              </div>
              <p class="text-black pt-1 text-[11px] leading-relaxed italic whitespace-pre-wrap font-medium">
                {{ p.expediente.evaluacionPostOp2.comentarios || 'Sin observaciones registradas.' }}
              </p>
            </div>
          </div>
        </div>

        <!-- Section 5: Invoices -->
        <div class="mb-6">
          <h4 class="text-xs font-bold uppercase bg-slate-100 text-black px-2 py-1 rounded mb-3 border-l-4 border-[#0c406b]">
            V. Facturación Emitida
          </h4>
          <div class="border border-slate-200 rounded-md overflow-hidden text-xs bg-white">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-slate-50 text-left text-black font-bold border-b border-slate-200">
                  <th class="p-2 border-r border-slate-200">Fecha Emisión</th>
                  <th class="p-2 border-r border-slate-200">N° Factura</th>
                  <th class="p-2">Monto Facturado</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngIf="p.expediente.factura.nroFactura || p.expediente.factura.fecha || p.expediente.factura.montoFacturado !== null; else noFacturas">
                  <td class="p-2 border-r border-slate-100 font-mono font-medium">{{ p.expediente.factura.fecha | date:'dd/MM/yyyy':'UTC' }}</td>
                  <td class="p-2 border-r border-slate-100 font-mono font-bold">{{ p.expediente.factura.nroFactura }}</td>
                  <td class="p-2 font-bold text-slate-900">{{ (p.expediente.factura.montoFacturado !== null && p.expediente.factura.montoFacturado !== undefined) ? 'S/. ' + (p.expediente.factura.montoFacturado | number:'1.2-2':'en-US') : 'S/. 0.00' }}</td>
                </tr>
                <ng-template #noFacturas>
                  <tr>
                    <td colspan="3" class="p-3 text-center text-slate-500 italic font-medium">No se registran facturas emitidas.</td>
                  </tr>
                </ng-template>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  `
})
export class PacienteDetailComponent implements OnInit {
  private readonly pacienteService = inject(PacienteService);
  private readonly activeRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);

  patient = signal<Paciente | null>(null);

  ngOnInit(): void {
    const dni = this.activeRoute.snapshot.paramMap.get('dni');
    if (dni) {
      const p = this.pacienteService.getPatientByDni(dni);
      if (p) {
        this.patient.set(p);
      } else {
        alert('Expediente no encontrado.');
        this.router.navigate(['/dashboard/paciente']);
      }
    }
  }

  printRecord(): void {
    window.print();
  }

  downloadWord(): void {
    const p = this.patient();
    if (!p) return;

    const formatPrice = (val: any) => {
      if (val === null || val === undefined) return '0.00';
      return Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    // Word HTML generation: Excludes both Otras Observaciones, and deletes all signatures blocks
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>Expediente Médico - ${p.nombre} ${p.apellido}</title>
        <style>
          @page {
            size: A4;
            margin: 0.5in 0.5in 0.5in 0.5in;
          }
          body {
            font-family: 'Arial', sans-serif;
            font-size: 10pt;
            line-height: 1.3;
            color: #000000;
          }
          .title-area {
            text-align: center;
            border-bottom: 2px solid #000000;
            padding-bottom: 6px;
            margin-bottom: 12px;
          }
          .title-hospital {
            font-size: 14pt;
            font-weight: bold;
            text-transform: uppercase;
            color: #0c406b;
          }
          .title-doc {
            font-size: 12pt;
            font-weight: bold;
            color: #000000;
          }
          .meta-info {
            width: 100%;
            font-size: 8pt;
            color: #334155;
            margin-top: 6px;
          }
          .section-header {
            font-size: 11pt;
            font-weight: bold;
            background-color: #f1f5f9;
            color: #0c406b;
            padding: 4px 8px;
            margin-top: 14px;
            margin-bottom: 8px;
            border-left: 4px solid #0c406b;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
            page-break-inside: avoid;
          }
          th, td {
            border: 1px solid #000000;
            padding: 4px 6px;
            font-size: 9pt;
            page-break-inside: avoid;
          }
          th {
            background-color: #e2e8f0;
            font-weight: bold;
            color: #000000;
          }
          .label {
            font-weight: bold;
            color: #334155;
            background-color: #f8fafc;
          }
          .textbox {
            background-color: #f8fafc;
            border: 1px solid #000000;
            padding: 6px 8px;
            font-size: 9pt;
            margin-top: 3px;
            margin-bottom: 8px;
            white-space: pre-wrap;
            page-break-inside: avoid;
          }
        </style>
      </head>
      <body>
        <div class="title-area">
          <div class="title-hospital">CLINICA VISTA ALEGRE</div>
          <div class="title-doc">EXPEDIENTE MÉDICO ADMINISTRATIVO</div>
          <table class="meta-info" style="border:none; margin-bottom: 0;">
            <tr style="border:none;">
              <td style="border:none; text-align: left; padding: 0; width: 50%;">SOLICITUD N°: <b>${p.expediente.solicitudNro}</b></td>
              <td style="border:none; text-align: right; padding: 0; width: 50%;">UBICACIÓN FÍSICA: <b>${p.expediente.ubicacionFisica || 'SIN UBICACIÓN'}</b></td>
            </tr>
          </table>
        </div>

        <div class="section-header">I. Datos Personales del Paciente</div>
        <table>
          <tr>
            <td class="label" style="width: 25%;">Paciente:</td>
            <td style="width: 25%;">${p.nombre} ${p.apellido}</td>
            <td class="label" style="width: 25%;">DNI:</td>
            <td style="width: 25%;"><b>${p.dni}</b></td>
          </tr>
          <tr>
            <td class="label" style="width: 25%;">Fecha Nacimiento:</td>
            <td style="width: 25%;">${p.fechaNacimiento}</td>
            <td class="label" style="width: 25%;">Edad / Sexo:</td>
            <td style="width: 25%;">${p.edad} años / ${p.sexo}</td>
          </tr>
          <tr>
            <td class="label" style="width: 25%;">Teléfono:</td>
            <td style="width: 25%;">${p.telefono || 'No registrado'}</td>
            <td class="label" style="width: 25%;">Correo Electrónico:</td>
            <td style="width: 25%;">${p.correo || 'No registrado'}</td>
          </tr>
          <tr>
            <td class="label" style="width: 25%;">Dirección Física:</td>
            <td colspan="3" style="width: 75%;">${p.direccion || 'No registrada'}</td>
          </tr>
        </table>

        <div class="section-header">II. Información Clínica del Expediente</div>
        <table>
          <tr>
            <td class="label" style="width: 25%;">Especialidad:</td>
            <td style="width: 25%;"><b>${p.expediente.especialidad}</b></td>
            <td class="label" style="width: 25%;">Doctor Tratante:</td>
            <td style="width: 25%;"><b>${p.expediente.medicoTratante}</b></td>
          </tr>
          <tr>
            <td class="label" style="width: 25%;">Fecha Evaluación:</td>
            <td style="width: 25%;">${p.expediente.fechaEvaluacion}</td>
            <td class="label" style="width: 25%;">Fecha Cirugía:</td>
            <td style="width: 25%;">${p.expediente.fechaCirugia || 'No programada'}</td>
          </tr>
        </table>

        <div style="font-weight: bold; margin-top: 8px; font-size: 9pt; color: #334155;">DIAGNÓSTICO DEL PACIENTE:</div>
        <div class="textbox">${p.expediente.diagnosticoPaciente}</div>

        <div style="font-weight: bold; margin-top: 8px; font-size: 9pt; color: #334155;">PROCEDIMIENTO QUIRÚRGICO:</div>
        <div class="textbox">${p.expediente.procedimientoQuirurgico}</div>

        <div class="section-header">III. Cartas de Garantía Aprobadas</div>
        <table>
          <tr>
            <th style="width: 50%;">Carta de Garantía Inicial</th>
            <th style="width: 50%;">Carta de Garantía Ampliación</th>
          </tr>
          <tr>
            <td valign="top" style="width: 50%;">
              ${p.expediente.cartaGarantia1.nroCarta ? `
                <b>N° Carta:</b> ${p.expediente.cartaGarantia1.nroCarta}<br/>
                <b>Monto Aprobado:</b> S/. ${formatPrice(p.expediente.cartaGarantia1.montoAprobado)}<br/>
                <b>Vigencia:</b> ${p.expediente.cartaGarantia1.fechaInicio} al ${p.expediente.cartaGarantia1.fechaVencimiento}
              ` : '<span style="color:#64748b; font-style:italic;">No registrada</span>'}
            </td>
            <td valign="top" style="width: 50%;">
              ${p.expediente.cartaGarantia2.nroCarta ? `
                <b>N° Carta:</b> ${p.expediente.cartaGarantia2.nroCarta}<br/>
                <b>Monto Aprobado:</b> S/. ${formatPrice(p.expediente.cartaGarantia2.montoAprobado)}<br/>
                <b>Vigencia:</b> ${p.expediente.cartaGarantia2.fechaInicio} al ${p.expediente.cartaGarantia2.fechaVencimiento}
              ` : '<span style="color:#64748b; font-style:italic;">No registrada</span>'}
            </td>
          </tr>
        </table>

        <div class="section-header">IV. Evaluaciones Post-Operatorias</div>
        <table>
          <tr>
            <th style="width: 50%;">Primera Evaluación</th>
            <th style="width: 50%;">Segunda Evaluación</th>
          </tr>
          <tr>
            <td valign="top" style="width: 50%;">
              ${p.expediente.evaluacionPostOp1.fecha ? `
                <b>Fecha/Hora:</b> ${p.expediente.evaluacionPostOp1.fecha} ${this.formatTime12(p.expediente.evaluacionPostOp1.hora)}<br/>
                <b>Observaciones:</b><br/>
                <i style="color:#334155;">${p.expediente.evaluacionPostOp1.comentarios || 'Sin observaciones.'}</i>
              ` : '<span style="color:#64748b; font-style:italic;">Sin registro</span>'}
            </td>
            <td valign="top" style="width: 50%;">
              ${p.expediente.evaluacionPostOp2.fecha ? `
                <b>Fecha/Hora:</b> ${p.expediente.evaluacionPostOp2.fecha} ${this.formatTime12(p.expediente.evaluacionPostOp2.hora)}<br/>
                <b>Observaciones:</b><br/>
                <i style="color:#334155;">${p.expediente.evaluacionPostOp2.comentarios || 'Sin observaciones.'}</i>
              ` : '<span style="color:#64748b; font-style:italic;">Sin registro</span>'}
            </td>
          </tr>
        </table>

        <div class="section-header">V. Registro de Facturación</div>
        <table>
          <tr style="background-color: #e2e8f0;">
            <th style="width: 30%;">Fecha Emisión</th>
            <th style="width: 40%;">N° Factura</th>
            <th style="width: 30%;">Monto Facturado</th>
          </tr>
          ${(p.expediente.factura.nroFactura || p.expediente.factura.fecha || p.expediente.factura.montoFacturado !== null) ? `
          <tr>
            <td align="center" style="width: 30%;">${p.expediente.factura.fecha}</td>
            <td align="center" style="width: 40%;"><b>${p.expediente.factura.nroFactura}</b></td>
            <td align="right" style="width: 30%;"><b>S/. ${formatPrice(p.expediente.factura.montoFacturado)}</b></td>
          </tr>
          ` : `
          <tr>
            <td colspan="3" align="center" style="color:#64748b; font-style:italic;">No se registran facturas emitidas.</td>
          </tr>
          `}
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], {
      type: 'application/msword'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expediente_${p.dni}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  formatTime12(time24: string | null | undefined): string {
    if (!time24) return '';
    const parts = time24.split(':');
    if (parts.length < 2) return time24;
    let h = parseInt(parts[0], 10);
    const m = parts[1];
    if (isNaN(h)) return time24;
    
    const period = h >= 12 ? 'PM' : 'AM';
    let h12 = h % 12;
    if (h12 === 0) h12 = 12;
    return `${String(h12).padStart(2, '0')}:${m} ${period}`;
  }
}
