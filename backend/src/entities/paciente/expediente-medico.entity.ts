import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, OneToMany } from 'typeorm';
import { Paciente } from './paciente.entity';
import { CartaGarantia } from './carta-garantia.entity';
import { EvaluacionPostoperatoria } from './evaluacion-postoperatoria.entity';
import { Factura } from './factura.entity';
import { DocumentoPdf } from './documento-pdf.entity';

@Entity({ name: 'expedientes_medicos' })
export class ExpedienteMedico {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: 'paciente_dni', type: 'varchar', length: 8 })
    paciente_dni!: string;

    @OneToOne(() => Paciente, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'paciente_dni' })
    paciente!: Paciente;

    @Column({ type: 'varchar', length: 30, unique: true })
    solicitud_nro!: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    especialidad?: string | null;

    @Column({ type: 'varchar', length: 100, nullable: true })
    medico_tratante?: string | null;

    @Column({ type: 'date', nullable: true })
    fecha_evaluacion?: Date | string | null;

    @Column({ type: 'text', nullable: true })
    diagnostico_paciente?: string | null;

    @Column({ type: 'text', nullable: true })
    procedimiento_quirurgico?: string | null;

    @Column({ type: 'date', nullable: true })
    fecha_cirugia?: Date | string | null;

    @Column({ type: 'varchar', length: 100, nullable: true })
    ubicacion_fisica?: string | null;

    @Column({ type: 'text', nullable: true })
    otras_obs_diagnostico?: string | null;

    @Column({ type: 'text', nullable: true })
    otras_obs_procedimiento?: string | null;

    @Column({ type: 'tinyint', default: 0 })
    indice_pdf_activo!: number;

    @OneToMany(() => CartaGarantia, (carta) => carta.expediente, { cascade: true })
    cartas_garantia!: CartaGarantia[];

    @OneToMany(() => EvaluacionPostoperatoria, (evaluacion) => evaluacion.expediente, { cascade: true })
    evaluaciones_postoperatorias!: EvaluacionPostoperatoria[];

    @OneToOne(() => Factura, (factura) => factura.expediente, { cascade: true })
    factura?: Factura | null;

    @OneToMany(() => DocumentoPdf, (doc) => doc.expediente, { cascade: true })
    documentos_pdf!: DocumentoPdf[];
}
