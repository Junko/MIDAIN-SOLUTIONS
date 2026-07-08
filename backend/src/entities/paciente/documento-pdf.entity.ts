import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ExpedienteMedico } from './expediente-medico.entity';

@Entity({ name: 'documentos_pdf' })
export class DocumentoPdf {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: 'expediente_id', type: 'int' })
    expediente_id!: number;

    @ManyToOne(() => ExpedienteMedico, (exp) => exp.documentos_pdf, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'expediente_id' })
    expediente!: ExpedienteMedico;

    @Column({ type: 'varchar', length: 255 })
    archivo_nombre!: string;

    @Column({ type: 'longtext' })
    archivo_data!: string;

    @Column({ type: 'tinyint' })
    orden!: number; // 1 o 2

    @CreateDateColumn({ type: 'datetime', name: 'fecha_subida' })
    fecha_subida!: Date;
}
