import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ExpedienteMedico } from './expediente-medico.entity';

export enum CartaTipo {
    INICIAL = 'inicial',
    AMPLIACION = 'ampliacion'
}

@Entity({ name: 'cartas_garantia' })
export class CartaGarantia {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: 'expediente_id', type: 'int' })
    expediente_id!: number;

    @ManyToOne(() => ExpedienteMedico, (exp) => exp.cartas_garantia, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'expediente_id' })
    expediente!: ExpedienteMedico;

    @Column({ type: 'varchar', length: 50, nullable: true })
    nro_carta?: string | null;

    @Column({ type: 'date', nullable: true })
    fecha_inicio?: Date | string | null;

    @Column({ type: 'date', nullable: true })
    fecha_vencimiento?: Date | string | null;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    monto_aprobado?: number | null;

    @Column({
        type: 'enum',
        enum: CartaTipo
    })
    tipo!: CartaTipo;
}
