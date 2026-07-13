import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

const run = async () => {
    // 1. Obtener la consulta SQL desde los argumentos de la línea de comandos
    let query = process.argv.slice(2).join(' ').trim();

    // 2. Si no hay argumentos, buscar si existe el archivo query.sql
    const sqlFilePath = path.join(__dirname, 'query.sql');
    if (!query) {
        if (fs.existsSync(sqlFilePath)) {
            console.log(`📖 Leyendo consulta desde ${sqlFilePath}...`);
            query = fs.readFileSync(sqlFilePath, 'utf8').trim();
        } else {
            console.error('❌ Error: Debes proporcionar una consulta SQL.');
            console.log('\nEjemplos de uso:');
            console.log('  1. Pasando la consulta directamente como argumento en consola:');
            console.log('     npx ts-node run-sql.ts "INSERT INTO pacientes(dni, nombre, apellido, fecha_nacimiento, sexo) VALUES (\'99887766\', \'Juan\', \'Perez\', \'1990-05-15\', \'Masculino\')"\n');
            console.log('  2. Creando un archivo "query.sql" en la carpeta backend/ con tu consulta SQL y luego ejecutando:');
            console.log('     npx ts-node run-sql.ts');
            process.exit(1);
        }
    }

    if (!query) {
        console.error('❌ La consulta SQL está vacía.');
        process.exit(1);
    }

    console.log(`🔌 Conectando a la base de datos "${process.env.DB_NAME}" en ${process.env.DB_HOST}...`);

    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT) || 3306,
            user: process.env.DB_USERNAME || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'midain_bdd',
            multipleStatements: true // Habilita la ejecución de múltiples sentencias separadas por punto y coma (;)
        });

        console.log('⚡ Conexión establecida. Ejecutando sentencia SQL...');
        console.log('\n----------------------------------------');
        console.log(query);
        console.log('----------------------------------------\n');

        const [results] = await connection.query(query);

        console.log('✅ ¡Consulta ejecutada con éxito!');
        console.log('\nResultado:');
        console.log(JSON.stringify(results, null, 2));

    } catch (err: any) {
        console.error('❌ Error ejecutando la consulta SQL:', err.message);
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Conexión con la base de datos cerrada.');
        }
    }
};

run();
