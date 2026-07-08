import { IsNotEmpty, IsString, IsOptional, IsEnum, IsEmail, Length, ValidateNested, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { SexoType } from '../../entities/paciente/paciente.entity';

export class WarrantyLetterDto {
    @IsOptional()
    @IsString()
    nroCarta?: string;

    @IsOptional()
    fechaInicio?: string;

    @IsOptional()
    fechaVencimiento?: string;

    @IsOptional()
    montoAprobado?: number | null;
}

export class PostOpEvaluationDto {
    @IsOptional()
    fecha?: string;

    @IsOptional()
    @IsString()
    hora?: string;

    @IsOptional()
    @IsString()
    comentarios?: string;
}

export class InvoiceDto {
    @IsOptional()
    fecha?: string;

    @IsOptional()
    @IsString()
    nroFactura?: string;

    @IsOptional()
    montoFacturado?: number | null;
}

export class MedicalRecordDto {
    @IsNotEmpty()
    @IsString()
    solicitudNro!: string;

    @IsOptional()
    @IsString()
    especialidad?: string;

    @IsOptional()
    @IsString()
    medicoTratante?: string;

    @IsOptional()
    fechaEvaluacion?: string;

    @IsOptional()
    @IsString()
    diagnosticoPaciente?: string;

    @IsOptional()
    @IsString()
    procedimientoQuirurgico?: string;

    @IsOptional()
    fechaCirugia?: string | null;

    @IsOptional()
    @IsString()
    ubicacionFisica?: string;

    @IsOptional()
    @IsString()
    otrasObservacionesDiagnostico?: string;

    @IsOptional()
    @IsString()
    otrasObservacionesProcedimiento?: string;

    @IsOptional()
    @IsNumber()
    activePdfIndex?: number;

    @IsOptional()
    @IsString()
    pdf1Name?: string;

    @IsOptional()
    @IsString()
    pdf1Data?: string;

    @IsOptional()
    @IsString()
    pdf2Name?: string;

    @IsOptional()
    @IsString()
    pdf2Data?: string;

    @IsOptional()
    @ValidateNested()
    @Type(() => WarrantyLetterDto)
    cartaGarantia1?: WarrantyLetterDto;

    @IsOptional()
    @ValidateNested()
    @Type(() => WarrantyLetterDto)
    cartaGarantia2?: WarrantyLetterDto;

    @IsOptional()
    @ValidateNested()
    @Type(() => PostOpEvaluationDto)
    evaluacionPostOp1?: PostOpEvaluationDto;

    @IsOptional()
    @ValidateNested()
    @Type(() => PostOpEvaluationDto)
    evaluacionPostOp2?: PostOpEvaluationDto;

    @IsOptional()
    @ValidateNested()
    @Type(() => InvoiceDto)
    factura?: InvoiceDto;
}

export class CreatePacienteDto {
    @IsNotEmpty()
    @IsString()
    @Length(8, 8, { message: 'El DNI debe tener exactamente 8 caracteres' })
    dni!: string;

    @IsNotEmpty()
    @IsString()
    @Length(1, 80)
    nombre!: string;

    @IsNotEmpty()
    @IsString()
    @Length(1, 80)
    apellido!: string;

    @IsNotEmpty()
    fechaNacimiento!: string;

    @IsNotEmpty()
    @IsEnum(SexoType)
    sexo!: SexoType;

    @IsOptional()
    @IsString()
    @Length(0, 20)
    telefono?: string;

    @IsOptional()
    @IsEmail()
    @Length(0, 100)
    correo?: string | null;

    @IsOptional()
    @IsString()
    @Length(0, 255)
    direccion?: string | null;

    @IsNotEmpty()
    @ValidateNested()
    @Type(() => MedicalRecordDto)
    expediente!: MedicalRecordDto;
}

export class UpdatePacienteDto {
    @IsOptional()
    @IsString()
    @Length(1, 80)
    nombre?: string;

    @IsOptional()
    @IsString()
    @Length(1, 80)
    apellido?: string;

    @IsOptional()
    fechaNacimiento?: string;

    @IsOptional()
    @IsEnum(SexoType)
    sexo?: SexoType;

    @IsOptional()
    @IsString()
    @Length(0, 20)
    telefono?: string;

    @IsOptional()
    @IsEmail()
    @Length(0, 100)
    correo?: string | null;

    @IsOptional()
    @IsString()
    @Length(0, 255)
    direccion?: string | null;

    @IsOptional()
    @ValidateNested()
    @Type(() => MedicalRecordDto)
    expediente?: MedicalRecordDto;
}