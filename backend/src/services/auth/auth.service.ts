import { AppDataSource } from '../../config/database';
import { User } from "../../entities/user/user.entity";
import { ExpedienteMedico } from '../../entities/paciente/expediente-medico.entity';
import bcrypt from 'bcryptjs';
import { sign, Secret } from 'jsonwebtoken';
import { env } from '../../config/env';

export class AuthService {
    async login(correo: string, contrasena: string): Promise<{ token: string; user: any }> {
        const userRepo = AppDataSource.getRepository(User);
        
        // Buscar por correo
        const user = await userRepo.findOneBy({ correo: correo.toLowerCase() });
        if (!user) throw new Error('Usuario no encontrado');
        
        // Comparar contraseña con contrasena_hash
        const valid = await bcrypt.compare(contrasena, user.contrasena_hash);
        if (!valid) throw new Error('Contraseña incorrecta');
        
        // Crear payload para el token
        const payload = {
            id: user.id,
            nombre: user.nombre,
            correo: user.correo,
            rol: user.rol,
            especialidad: user.especialidad
        };
        
        const token = sign(
            payload,
            env.JWT_SECRET as Secret,
            { expiresIn: env.JWT_EXPIRES_IN as any }
        );
        
        // Retornar token y el objeto mapeado al formato que el frontend espera
        return {
            token,
            user: {
                id: user.id.toString(),
                nombre: user.nombre,
                correo: user.correo,
                rol: user.rol,
                especialidad: user.especialidad,
                fechaRegistro: user.fecha_registro.toISOString().split('T')[0]
            }
        };
    }

    async getAllUsers(): Promise<any[]> {
        const userRepo = AppDataSource.getRepository(User);
        const users = await userRepo.find({
            order: { fecha_registro: 'DESC' }
        });
        return users.map(u => ({
            id: u.id.toString(),
            nombre: u.nombre,
            correo: u.correo,
            rol: u.rol,
            especialidad: u.especialidad,
            fechaRegistro: u.fecha_registro.toISOString().split('T')[0]
        }));
    }

    async createUser(data: any): Promise<any> {
        const userRepo = AppDataSource.getRepository(User);
        const existing = await userRepo.findOneBy({ correo: data.correo.toLowerCase() });
        if (existing) {
            throw new Error('El correo electrónico ya se encuentra registrado');
        }

        const user = new User();
        user.nombre = data.nombre;
        user.correo = data.correo.toLowerCase();
        user.rol = data.rol;
        user.especialidad = data.especialidad;
        // Default password to '123' if not provided
        const plainPass = data.contrasena || '123';
        user.contrasena_hash = await bcrypt.hash(plainPass, 10);

        await userRepo.save(user);

        return {
            id: user.id.toString(),
            nombre: user.nombre,
            correo: user.correo,
            rol: user.rol,
            especialidad: user.especialidad,
            fechaRegistro: new Date().toISOString().split('T')[0]
        };
    }

    async updateUser(id: string, data: any): Promise<any> {
        const userRepo = AppDataSource.getRepository(User);
        const user = await userRepo.findOneBy({ id: parseInt(id, 10) });
        if (!user) throw new Error('Usuario no encontrado');

        if (data.correo) {
            const existing = await userRepo.findOneBy({ correo: data.correo.toLowerCase() });
            if (existing && existing.id !== user.id) {
                throw new Error('El correo electrónico ya se encuentra registrado por otro usuario');
            }
            user.correo = data.correo.toLowerCase();
        }

        if (data.nombre) user.nombre = data.nombre;
        if (data.rol) user.rol = data.rol;
        if (data.especialidad !== undefined) user.especialidad = data.especialidad;

        if (data.contrasena) {
            user.contrasena_hash = await bcrypt.hash(data.contrasena, 10);
        }

        await userRepo.save(user);

        return {
            id: user.id.toString(),
            nombre: user.nombre,
            correo: user.correo,
            rol: user.rol,
            especialidad: user.especialidad,
            fechaRegistro: user.fecha_registro.toISOString().split('T')[0]
        };
    }

    async deleteUser(id: string): Promise<void> {
        const userRepo = AppDataSource.getRepository(User);
        const user = await userRepo.findOneBy({ id: parseInt(id, 10) });
        if (!user) throw new Error('Usuario no encontrado');

        await userRepo.remove(user);
    }
}
