import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity({ name: 'usuarios_sistema' })
export class User {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'varchar', length: 100 })
    nombre!: string;

    @Column({ type: 'varchar', length: 100, unique: true })
    correo!: string;

    @Column({ type: 'varchar', length: 255, name: 'contrasena_hash' })
    contrasena_hash!: string;

    @Column({ type: 'enum', enum: ['superadmin', 'admin', 'doctor'] })
    rol!: 'superadmin' | 'admin' | 'doctor';

    @Column({ type: 'varchar', length: 100, nullable: true })
    especialidad?: string;

    @CreateDateColumn({ type: 'datetime', name: 'fecha_registro' })
    fecha_registro!: Date;
}