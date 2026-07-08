import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity({ name: 'notificaciones' })
export class Notificacion {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'varchar', length: 100 })
    usuario!: string;

    @Column({ type: 'varchar', length: 255 })
    accion!: string;

    @Column({ type: 'varchar', length: 150 })
    paciente!: string;

    @CreateDateColumn({ type: 'datetime', name: 'fecha' })
    fecha!: Date;

    @Column({ type: 'json', name: 'leido_por' })
    leido_por!: string[] | number[];
}
