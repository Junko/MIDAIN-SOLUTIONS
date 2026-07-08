import 'reflect-metadata';
import app from './app';
import { AppDataSource } from './config/database';
import { env } from './config/env';

const startServer = async () => {
    try {
        // ===============================
        // Conexión a la base de datos
        // ===============================
        await AppDataSource.initialize();
        console.log('📦 Base de datos conectada');

        // ===============================
        // Levantar servidor
        // ===============================
        app.listen(env.PORT, () => {
            console.log(`🚀 Servidor corriendo en http://localhost:${env.PORT}`);
        });

    } catch (error) {
        console.error('❌ Error al iniciar el servidor:', error);
        process.exit(1);
    }
};

startServer();
