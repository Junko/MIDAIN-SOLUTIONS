import { AppDataSource } from "../../config/database";
import { Paciente } from "../../entities/paciente/paciente.entity";
import { ExpedienteMedico } from "../../entities/paciente/expediente-medico.entity";
import { CartaGarantia, CartaTipo } from "../../entities/paciente/carta-garantia.entity";
import { EvaluacionPostoperatoria } from "../../entities/paciente/evaluacion-postoperatoria.entity";
import { Factura } from "../../entities/paciente/factura.entity";
import { DocumentoPdf } from "../../entities/paciente/documento-pdf.entity";
import { CreatePacienteDto, UpdatePacienteDto } from "../../dtos/paciente/paciente.dto";
import { Repository } from "typeorm";

export class PacienteService {
    private pacienteRepo: Repository<Paciente>;

    constructor() {
        this.pacienteRepo = AppDataSource.getRepository(Paciente);
    }

    async registerPaciente(data: CreatePacienteDto): Promise<any> {
        const { dni, nombre, apellido, fechaNacimiento, sexo, telefono, correo, direccion, expediente } = data;

        // Check if DNI already exists
        const existing = await this.pacienteRepo.findOneBy({ dni });
        if (existing) {
            throw new Error('El paciente con este DNI ya está registrado');
        }

        // Run transaction
        return AppDataSource.manager.transaction(async transactionalEntityManager => {
            // 1. Create Paciente
            const paciente = new Paciente();
            paciente.dni = dni;
            paciente.nombre = nombre;
            paciente.apellido = apellido;
            paciente.fecha_nacimiento = fechaNacimiento || null;
            paciente.sexo = sexo;
            paciente.telefono = telefono || null;
            paciente.correo = correo || null;
            paciente.direccion = direccion || null;
            await transactionalEntityManager.save(paciente);

            // 2. Create ExpedienteMedico
            const exp = new ExpedienteMedico();
            exp.paciente_dni = dni;
            exp.solicitud_nro = expediente.solicitudNro;
            exp.especialidad = expediente.especialidad || null;
            exp.medico_tratante = expediente.medicoTratante || null;
            exp.fecha_evaluacion = expediente.fechaEvaluacion || null;
            exp.diagnostico_paciente = expediente.diagnosticoPaciente || null;
            exp.procedimiento_quirurgico = expediente.procedimientoQuirurgico || null;
            exp.fecha_cirugia = expediente.fechaCirugia || null;
            exp.ubicacion_fisica = expediente.ubicacionFisica || null;
            exp.otras_obs_diagnostico = expediente.otrasObservacionesDiagnostico || null;
            exp.otras_obs_procedimiento = expediente.otrasObservacionesProcedimiento || null;
            exp.indice_pdf_activo = expediente.activePdfIndex || 0;
            await transactionalEntityManager.save(exp);

            // 3. Create Cartas de Garantía
            if (expediente.cartaGarantia1 && expediente.cartaGarantia1.nroCarta) {
                const cg1 = new CartaGarantia();
                cg1.expediente_id = exp.id;
                cg1.nro_carta = expediente.cartaGarantia1.nroCarta;
                cg1.fecha_inicio = expediente.cartaGarantia1.fechaInicio || null;
                cg1.fecha_vencimiento = expediente.cartaGarantia1.fechaVencimiento || null;
                cg1.monto_aprobado = expediente.cartaGarantia1.montoAprobado || null;
                cg1.tipo = CartaTipo.INICIAL;
                await transactionalEntityManager.save(cg1);
            }
            if (expediente.cartaGarantia2 && expediente.cartaGarantia2.nroCarta) {
                const cg2 = new CartaGarantia();
                cg2.expediente_id = exp.id;
                cg2.nro_carta = expediente.cartaGarantia2.nroCarta;
                cg2.fecha_inicio = expediente.cartaGarantia2.fechaInicio || null;
                cg2.fecha_vencimiento = expediente.cartaGarantia2.fechaVencimiento || null;
                cg2.monto_aprobado = expediente.cartaGarantia2.montoAprobado || null;
                cg2.tipo = CartaTipo.AMPLIACION;
                await transactionalEntityManager.save(cg2);
            }

            // 4. Create Evaluaciones Postoperatorias
            if (expediente.evaluacionPostOp1 && (expediente.evaluacionPostOp1.fecha || expediente.evaluacionPostOp1.comentarios)) {
                const ev1 = new EvaluacionPostoperatoria();
                ev1.expediente_id = exp.id;
                ev1.fecha = expediente.evaluacionPostOp1.fecha || null;
                ev1.hora = expediente.evaluacionPostOp1.hora || null;
                ev1.comentarios = expediente.evaluacionPostOp1.comentarios || null;
                ev1.orden = 1;
                await transactionalEntityManager.save(ev1);
            }
            if (expediente.evaluacionPostOp2 && (expediente.evaluacionPostOp2.fecha || expediente.evaluacionPostOp2.comentarios)) {
                const ev2 = new EvaluacionPostoperatoria();
                ev2.expediente_id = exp.id;
                ev2.fecha = expediente.evaluacionPostOp2.fecha || null;
                ev2.hora = expediente.evaluacionPostOp2.hora || null;
                ev2.comentarios = expediente.evaluacionPostOp2.comentarios || null;
                ev2.orden = 2;
                await transactionalEntityManager.save(ev2);
            }

            // 5. Create Factura
            const factura = expediente.factura;
            const hasFacturaData = factura && (
                factura.nroFactura || 
                factura.fecha || 
                (factura.montoFacturado !== undefined && factura.montoFacturado !== null)
            );
            if (hasFacturaData) {
                const fact = new Factura();
                fact.expediente_id = exp.id;
                fact.fecha = factura.fecha || null;
                fact.nro_factura = factura.nroFactura || null;
                fact.monto_facturado = (factura.montoFacturado !== undefined && factura.montoFacturado !== null) ? factura.montoFacturado : null;
                await transactionalEntityManager.save(fact);
            }

            // 6. Create Documentos PDF
            if (expediente.pdf1Name && expediente.pdf1Data) {
                const pdf1 = new DocumentoPdf();
                pdf1.expediente_id = exp.id;
                pdf1.archivo_nombre = expediente.pdf1Name;
                pdf1.archivo_data = expediente.pdf1Data;
                pdf1.orden = 1;
                await transactionalEntityManager.save(pdf1);
            }
            if (expediente.pdf2Name && expediente.pdf2Data) {
                const pdf2 = new DocumentoPdf();
                pdf2.expediente_id = exp.id;
                pdf2.archivo_nombre = expediente.pdf2Name;
                pdf2.archivo_data = expediente.pdf2Data;
                pdf2.orden = 2;
                await transactionalEntityManager.save(pdf2);
            }

            return { dni };
        });
    }

    async updatePaciente(dni: string, data: UpdatePacienteDto): Promise<any> {
        const { nombre, apellido, fechaNacimiento, sexo, telefono, correo, direccion, expediente } = data;

        const paciente = await this.pacienteRepo.findOneBy({ dni });
        if (!paciente) {
            throw new Error('Paciente no encontrado');
        }

        return AppDataSource.manager.transaction(async transactionalEntityManager => {
            // 1. Update Paciente Basic Info
            if (nombre !== undefined) paciente.nombre = nombre;
            if (apellido !== undefined) paciente.apellido = apellido;
            if (fechaNacimiento !== undefined) paciente.fecha_nacimiento = fechaNacimiento || null;
            if (sexo !== undefined) paciente.sexo = sexo;
            if (telefono !== undefined) paciente.telefono = telefono || null;
            if (correo !== undefined) paciente.correo = correo || null;
            if (direccion !== undefined) paciente.direccion = direccion || null;
            await transactionalEntityManager.save(paciente);

            // 2. Fetch and Update ExpedienteMedico
            if (expediente) {
                const expRepo = transactionalEntityManager.getRepository(ExpedienteMedico);
                const exp = await expRepo.findOneBy({ paciente_dni: dni });
                if (!exp) {
                    throw new Error('Expediente médico no encontrado');
                }

                if (expediente.solicitudNro !== undefined) exp.solicitud_nro = expediente.solicitudNro;
                if (expediente.especialidad !== undefined) exp.especialidad = expediente.especialidad || null;
                if (expediente.medicoTratante !== undefined) exp.medico_tratante = expediente.medicoTratante || null;
                if (expediente.fechaEvaluacion !== undefined) exp.fecha_evaluacion = expediente.fechaEvaluacion || null;
                if (expediente.diagnosticoPaciente !== undefined) exp.diagnostico_paciente = expediente.diagnosticoPaciente || null;
                if (expediente.procedimientoQuirurgico !== undefined) exp.procedimiento_quirurgico = expediente.procedimientoQuirurgico || null;
                if (expediente.fechaCirugia !== undefined) exp.fecha_cirugia = expediente.fechaCirugia || null;
                if (expediente.ubicacionFisica !== undefined) exp.ubicacion_fisica = expediente.ubicacionFisica || null;
                if (expediente.otrasObservacionesDiagnostico !== undefined) exp.otras_obs_diagnostico = expediente.otrasObservacionesDiagnostico || null;
                if (expediente.otrasObservacionesProcedimiento !== undefined) exp.otras_obs_procedimiento = expediente.otrasObservacionesProcedimiento || null;
                if (expediente.activePdfIndex !== undefined) exp.indice_pdf_activo = expediente.activePdfIndex;
                await transactionalEntityManager.save(exp);

                // 3. Update Cartas de Garantía: delete old and recreate
                const cgRepo = transactionalEntityManager.getRepository(CartaGarantia);
                await cgRepo.delete({ expediente_id: exp.id });

                if (expediente.cartaGarantia1 && expediente.cartaGarantia1.nroCarta) {
                    const cg1 = new CartaGarantia();
                    cg1.expediente_id = exp.id;
                    cg1.nro_carta = expediente.cartaGarantia1.nroCarta;
                    cg1.fecha_inicio = expediente.cartaGarantia1.fechaInicio || null;
                    cg1.fecha_vencimiento = expediente.cartaGarantia1.fechaVencimiento || null;
                    cg1.monto_aprobado = expediente.cartaGarantia1.montoAprobado || null;
                    cg1.tipo = CartaTipo.INICIAL;
                    await transactionalEntityManager.save(cg1);
                }
                if (expediente.cartaGarantia2 && expediente.cartaGarantia2.nroCarta) {
                    const cg2 = new CartaGarantia();
                    cg2.expediente_id = exp.id;
                    cg2.nro_carta = expediente.cartaGarantia2.nroCarta;
                    cg2.fecha_inicio = expediente.cartaGarantia2.fechaInicio || null;
                    cg2.fecha_vencimiento = expediente.cartaGarantia2.fechaVencimiento || null;
                    cg2.monto_aprobado = expediente.cartaGarantia2.montoAprobado || null;
                    cg2.tipo = CartaTipo.AMPLIACION;
                    await transactionalEntityManager.save(cg2);
                }

                // 4. Update Evaluaciones Postoperatorias: delete old and recreate
                const evRepo = transactionalEntityManager.getRepository(EvaluacionPostoperatoria);
                await evRepo.delete({ expediente_id: exp.id });

                if (expediente.evaluacionPostOp1 && (expediente.evaluacionPostOp1.fecha || expediente.evaluacionPostOp1.comentarios)) {
                    const ev1 = new EvaluacionPostoperatoria();
                    ev1.expediente_id = exp.id;
                    ev1.fecha = expediente.evaluacionPostOp1.fecha || null;
                    ev1.hora = expediente.evaluacionPostOp1.hora || null;
                    ev1.comentarios = expediente.evaluacionPostOp1.comentarios || null;
                    ev1.orden = 1;
                    await transactionalEntityManager.save(ev1);
                }
                if (expediente.evaluacionPostOp2 && (expediente.evaluacionPostOp2.fecha || expediente.evaluacionPostOp2.comentarios)) {
                    const ev2 = new EvaluacionPostoperatoria();
                    ev2.expediente_id = exp.id;
                    ev2.fecha = expediente.evaluacionPostOp2.fecha || null;
                    ev2.hora = expediente.evaluacionPostOp2.hora || null;
                    ev2.comentarios = expediente.evaluacionPostOp2.comentarios || null;
                    ev2.orden = 2;
                    await transactionalEntityManager.save(ev2);
                }

                // 5. Update Factura: delete old and recreate
                const factRepo = transactionalEntityManager.getRepository(Factura);
                await factRepo.delete({ expediente_id: exp.id });

                const factura = expediente.factura;
                const hasFacturaData = factura && (
                    factura.nroFactura || 
                    factura.fecha || 
                    (factura.montoFacturado !== undefined && factura.montoFacturado !== null)
                );
                if (hasFacturaData) {
                    const fact = new Factura();
                    fact.expediente_id = exp.id;
                    fact.fecha = factura.fecha || null;
                    fact.nro_factura = factura.nroFactura || null;
                    fact.monto_facturado = (factura.montoFacturado !== undefined && factura.montoFacturado !== null) ? factura.montoFacturado : null;
                    await transactionalEntityManager.save(fact);
                }

                // 6. Update Documentos PDF: delete old and recreate
                const docRepo = transactionalEntityManager.getRepository(DocumentoPdf);
                await docRepo.delete({ expediente_id: exp.id });

                if (expediente.pdf1Name && expediente.pdf1Data) {
                    const pdf1 = new DocumentoPdf();
                    pdf1.expediente_id = exp.id;
                    pdf1.archivo_nombre = expediente.pdf1Name;
                    pdf1.archivo_data = expediente.pdf1Data;
                    pdf1.orden = 1;
                    await transactionalEntityManager.save(pdf1);
                }
                if (expediente.pdf2Name && expediente.pdf2Data) {
                    const pdf2 = new DocumentoPdf();
                    pdf2.expediente_id = exp.id;
                    pdf2.archivo_nombre = expediente.pdf2Name;
                    pdf2.archivo_data = expediente.pdf2Data;
                    pdf2.orden = 2;
                    await transactionalEntityManager.save(pdf2);
                }
            }

            return { dni };
        });
    }

    async deletePaciente(dni: string): Promise<void> {
        const paciente = await this.pacienteRepo.findOneBy({ dni });
        if (!paciente) {
            throw new Error('Paciente no encontrado');
        }
        await this.pacienteRepo.delete({ dni });
    }

    async getPacienteByDni(dni: string): Promise<any> {
        const p = await this.pacienteRepo.findOne({
            where: { dni },
        });
        if (!p) return null;
        
        const expRepo = AppDataSource.getRepository(ExpedienteMedico);
        const exp = await expRepo.findOne({
            where: { paciente_dni: dni },
            relations: {
                cartas_garantia: true,
                evaluaciones_postoperatorias: true,
                factura: true,
                documentos_pdf: true
            }
        });

        if (!exp) return null;

        return this.mapToFrontendFormat(p, exp);
    }

    async getAllPacientes(): Promise<any[]> {
        const pacientes = await this.pacienteRepo.find();
        const expRepo = AppDataSource.getRepository(ExpedienteMedico);
        const expedientes = await expRepo.find({
            relations: {
                cartas_garantia: true,
                evaluaciones_postoperatorias: true,
                factura: true,
                documentos_pdf: true
            }
        });

        const list: any[] = [];
        for (const p of pacientes) {
            const exp = expedientes.find(e => e.paciente_dni === p.dni);
            if (exp) {
                list.push(this.mapToFrontendFormat(p, exp));
            }
        }
        return list;
    }

    async getTotalPacientes(): Promise<number> {
        return this.pacienteRepo.count();
    }

    private mapToFrontendFormat(p: Paciente, exp: ExpedienteMedico): any {
        const cg1 = exp.cartas_garantia.find(c => c.tipo === CartaTipo.INICIAL);
        const cg2 = exp.cartas_garantia.find(c => c.tipo === CartaTipo.AMPLIACION);
        const ev1 = exp.evaluaciones_postoperatorias.find(e => e.orden === 1);
        const ev2 = exp.evaluaciones_postoperatorias.find(e => e.orden === 2);
        const pdf1 = exp.documentos_pdf.find(d => d.orden === 1);
        const pdf2 = exp.documentos_pdf.find(d => d.orden === 2);

        const formatDate = (d: any) => {
            if (!d) return '';
            if (typeof d === 'string') return d.split('T')[0];
            return d.toISOString().split('T')[0];
        };

        return {
            dni: p.dni,
            nombre: p.nombre,
            apellido: p.apellido,
            fechaNacimiento: formatDate(p.fecha_nacimiento),
            edad: this.calculateAge(p.fecha_nacimiento),
            sexo: p.sexo || '',
            telefono: p.telefono || '',
            correo: p.correo || '',
            direccion: p.direccion || '',
            expediente: {
                solicitudNro: exp.solicitud_nro,
                especialidad: exp.especialidad || '',
                medicoTratante: exp.medico_tratante || '',
                fechaEvaluacion: formatDate(exp.fecha_evaluacion),
                diagnosticoPaciente: exp.diagnostico_paciente || '',
                procedimientoQuirurgico: exp.procedimiento_quirurgico || '',
                fechaCirugia: formatDate(exp.fecha_cirugia),
                ubicacionFisica: exp.ubicacion_fisica || '',
                otrasObservacionesDiagnostico: exp.otras_obs_diagnostico || '',
                otrasObservacionesProcedimiento: exp.otras_obs_procedimiento || '',
                activePdfIndex: exp.indice_pdf_activo || 1,
                pdf1Name: pdf1?.archivo_nombre || '',
                pdf1Data: pdf1?.archivo_data || '',
                pdf2Name: pdf2?.archivo_nombre || '',
                pdf2Data: pdf2?.archivo_data || '',
                cartaGarantia1: {
                    nroCarta: cg1?.nro_carta || '',
                    fechaInicio: formatDate(cg1?.fecha_inicio),
                    fechaVencimiento: formatDate(cg1?.fecha_vencimiento),
                    montoAprobado: (cg1 && cg1.monto_aprobado !== null && cg1.monto_aprobado !== undefined) ? Number(cg1.monto_aprobado) : null
                },
                cartaGarantia2: {
                    nroCarta: cg2?.nro_carta || '',
                    fechaInicio: formatDate(cg2?.fecha_inicio),
                    fechaVencimiento: formatDate(cg2?.fecha_vencimiento),
                    montoAprobado: (cg2 && cg2.monto_aprobado !== null && cg2.monto_aprobado !== undefined) ? Number(cg2.monto_aprobado) : null
                },
                evaluacionPostOp1: {
                    fecha: formatDate(ev1?.fecha),
                    hora: ev1?.hora ? ev1.hora.substring(0, 5) : '',
                    comentarios: ev1?.comentarios || ''
                },
                evaluacionPostOp2: {
                    fecha: formatDate(ev2?.fecha),
                    hora: ev2?.hora ? ev2.hora.substring(0, 5) : '',
                    comentarios: ev2?.comentarios || ''
                },
                factura: {
                    fecha: formatDate(exp.factura?.fecha),
                    nroFactura: exp.factura?.nro_factura || '',
                    montoFacturado: (exp.factura && exp.factura.monto_facturado !== null && exp.factura.monto_facturado !== undefined) ? Number(exp.factura.monto_facturado) : null
                }
            }
        };
    }

    private calculateAge(birthdateString: any): number {
        if (!birthdateString) return 0;
        const birthdate = new Date(birthdateString);
        const today = new Date();
        if (isNaN(birthdate.getTime())) return 0;

        let age = today.getFullYear() - birthdate.getFullYear();
        const m = today.getMonth() - birthdate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthdate.getDate())) {
            age--;
        }
        return age >= 0 ? age : 0;
    }
}