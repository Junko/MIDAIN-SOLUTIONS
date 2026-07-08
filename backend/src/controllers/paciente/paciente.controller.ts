import { Request, Response } from 'express';
import { PacienteService } from '../../services/paciente/paciente.service';
import { CreatePacienteDto, UpdatePacienteDto } from '../../dtos/paciente/paciente.dto';
import { validate, ValidationError } from 'class-validator';
import { plainToInstance } from 'class-transformer';

const pacienteService = new PacienteService();

function formatValidationErrors(errors: ValidationError[]): string[] {
    const messages: string[] = [];
    const extract = (err: ValidationError) => {
        if (err.constraints) {
            messages.push(...Object.values(err.constraints));
        }
        if (err.children && err.children.length > 0) {
            err.children.forEach(extract);
        }
    };
    errors.forEach(extract);
    return messages;
}

function cleanEmptyStrings(obj: any): any {
    if (obj === null || typeof obj !== 'object') {
        return obj;
    }
    for (const key of Object.keys(obj)) {
        if (obj[key] === '') {
            obj[key] = null;
        } else if (typeof obj[key] === 'object') {
            cleanEmptyStrings(obj[key]);
        }
    }
    return obj;
}

export class PacienteController {

    static async update(req: Request, res: Response) {
        try {
            const dni = req.params.dni as string;
            if (!dni || dni.length !== 8) return res.status(400).json({ message: 'DNI inválido' });
            
            const cleanedBody = cleanEmptyStrings(req.body);
            const dto = plainToInstance(UpdatePacienteDto, cleanedBody);
            console.log('DTO being validated (update):', JSON.stringify(dto, null, 2));

            const errors = await validate(dto);
            if (errors.length > 0) {
                const errorMessages = formatValidationErrors(errors);
                console.log('Validation errors:', errorMessages);
                return res.status(400).json({
                    message: 'Error en la validación de datos',
                    errors: errorMessages
                });
            }

            const paciente = await pacienteService.updatePaciente(dni, dto);
            res.json({ message: 'Expediente actualizado exitosamente', paciente });
        } catch (error: any) {
            res.status(400).json({ message: error.message || 'Error al actualizar el expediente' });
        }
    }

    static async delete(req: Request, res: Response) {
        try {
            const dni = req.params.dni as string;
            if (!dni || dni.length !== 8) return res.status(400).json({ message: 'DNI inválido' });
            await pacienteService.deletePaciente(dni);
            res.json({ message: 'Expediente eliminado exitosamente' });
        } catch (error: any) {
            res.status(400).json({ message: error.message || 'Error al eliminar el expediente' });
        }
    }

    static async getAll(req: Request, res: Response) {
        try {
            const patients = await pacienteService.getAllPacientes();
            res.status(200).json(patients);
        } catch (error: any) {
            res.status(500).json({ message: error.message || 'Error al obtener los expedientes' });
        }
    }

    static async getByDni(req: Request, res: Response) {
        try {
            const dni = req.params.dni as string;
            if (!dni || dni.length !== 8) return res.status(400).json({ message: 'DNI inválido' });
            const patient = await pacienteService.getPacienteByDni(dni);
            if (!patient) {
                return res.status(404).json({ message: 'Expediente no encontrado' });
            }
            res.status(200).json(patient);
        } catch (error: any) {
            res.status(500).json({ message: error.message || 'Error al obtener el expediente' });
        }
    }

    static async getTotal(req: Request, res: Response) {
        try {
            const total = await pacienteService.getTotalPacientes();
            res.status(200).json({ total });
        } catch (error: any) {
            res.status(500).json({ message: error.message || 'Error al obtener el total de expedientes' });
        }
    }

    static async register(req: Request, res: Response) {
        try {
            const cleanedBody = cleanEmptyStrings(req.body);
            const dto = plainToInstance(CreatePacienteDto, cleanedBody);
            console.log('DTO being validated (register):', JSON.stringify(dto, null, 2));

            const errors = await validate(dto);
            if (errors.length > 0) {
                const errorMessages = formatValidationErrors(errors);
                console.log('Validation errors:', errorMessages);
                return res.status(400).json({
                    message: 'Error en la validación de datos',
                    errors: errorMessages
                });
            }

            const paciente = await pacienteService.registerPaciente(dto);
            res.status(201).json({ message: 'Expediente registrado exitosamente', paciente });
        } catch (error: any) {
            res.status(400).json({ message: error.message || 'Error al registrar el expediente' });
        }
    }
}