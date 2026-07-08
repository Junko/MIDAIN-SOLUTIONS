import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ExpedienteMedico } from './expediente-medico.entity';

@Entity({ name: 'evaluaciones_postoperatorias' })
export class EvaluacionPostoperatoria {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: 'expediente_id', type: 'int' })
    expediente_id!: number;

    @ManyToOne(() => ExpedienteMedico, (exp) => exp.evaluaciones_postoperatorias, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'expediente_id' })
    expediente!: ExpedienteMedico;

    @Column({ type: 'date', nullable: true })
    fecha?: Date | string | null;

    @Column({ type: 'time', nullable: true })
    hora?: string | null;

    @Column({ type: 'text', nullable: true })
    comentarios?: string | null;

    @Column({ type: 'tinyint' })
    orden!: number; // 1 o 2
}
