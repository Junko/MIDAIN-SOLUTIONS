import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { ExpedienteMedico } from './expediente-medico.entity';

@Entity({ name: 'facturas' })
export class Factura {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: 'expediente_id', type: 'int', unique: true })
    expediente_id!: number;

    @OneToOne(() => ExpedienteMedico, (exp) => exp.factura, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'expediente_id' })
    expediente!: ExpedienteMedico;

    @Column({ type: 'date', nullable: true })
    fecha?: Date | string | null;

    @Column({ type: 'varchar', length: 50, nullable: true })
    nro_factura?: string | null;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    monto_facturado?: number | null;
}
