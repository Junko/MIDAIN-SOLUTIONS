export interface WarrantyLetter {
  nroCarta: string;
  fechaInicio: string;
  fechaVencimiento: string;
  montoAprobado: number | null;
}

export interface PostOpEvaluation {
  fecha: string;
  hora: string;
  comentarios: string;
}

export interface Invoice {
  fecha: string;
  nroFactura: string;
  montoFacturado: number | null;
}

export interface MedicalRecord {
  // Datos Solicitud
  solicitudNro: string;

  // Datos Expediente
  especialidad: string;
  medicoTratante: string;
  fechaEvaluacion: string;
  diagnosticoPaciente: string;
  procedimientoQuirurgico: string;
  fechaCirugia: string;
  ubicacionFisica: string;
  
  // Dos espacios para otras observaciones solicitados
  otrasObservacionesDiagnostico?: string;
  otrasObservacionesProcedimiento?: string;
  
  // Archivos PDF escaneados (Max 2)
  pdf1Name?: string;
  pdf1Data?: string; // Almacenado como data URL base64
  pdf2Name?: string;
  pdf2Data?: string; // Almacenado como data URL base64
  activePdfIndex?: number; // 1 o 2

  // Cartas de Garantía (Max 2)
  cartaGarantia1: WarrantyLetter;
  cartaGarantia2: WarrantyLetter;

  // Evaluaciones Post-Operatorias
  evaluacionPostOp1: PostOpEvaluation;
  evaluacionPostOp2: PostOpEvaluation;

  // Facturas Emitidas
  factura: Invoice;
}

export interface Paciente {
  // Datos Paciente
  dni: string;
  nombre: string;
  apellido: string;
  fechaNacimiento: string;
  edad: number;
  sexo: string;
  telefono: string;
  correo: string;
  direccion: string;

  // Relación con Expediente
  expediente: MedicalRecord;
}

export interface SystemUser {
  id: string;
  nombre: string;
  correo: string;
  rol: 'superadmin' | 'admin' | 'doctor';
  especialidad?: string;
  fechaRegistro: string;
  contrasena?: string;
}

export interface PacienteNotification {
  id: string;
  usuario: string;
  accion: string;
  paciente: string;
  fecha: string;
  leidoPor: string[]; // List of user IDs who have read the notification
}
