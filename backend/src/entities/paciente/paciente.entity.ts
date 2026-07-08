import { Entity, PrimaryColumn, Column } from 'typeorm';

export enum SexoType {
    FEMENINO = 'Femenino',
    MASCULINO = 'Masculino',
    OTROS = 'Otros'
}

@Entity({ name: 'pacientes' })
export class Paciente {
    @PrimaryColumn({ type: 'varchar', length: 8 })
    dni!: string;

    @Column({ type: 'varchar', length: 80 })
    nombre!: string;

    @Column({ type: 'varchar', length: 80 })
    apellido!: string;

    @Column({ type: 'date', nullable: true })
    fecha_nacimiento?: Date | string | null;

    @Column({
        type: 'enum',
        enum: SexoType,
        nullable: true
    })
    sexo?: SexoType | null;

    @Column({ type: 'varchar', length: 20, nullable: true })
    telefono?: string | null;

    @Column({ type: 'varchar', length: 100, nullable: true })
    correo?: string | null;

    @Column({ type: 'varchar', length: 255, nullable: true })
    direccion?: string | null;
}