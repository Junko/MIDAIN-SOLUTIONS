import dotenv from 'dotenv';

dotenv.config();

const required = [
    'PORT',
    'NODE_ENV',
    'DB_HOST',
    'DB_PORT',
    'DB_USERNAME',
    'DB_NAME',
    'JWT_SECRET',
];

for (const key of required) {
    if (!process.env[key]) {
        throw new Error(`❌ Falta la variable de entorno: ${key}`);
    }
}

export const env = {
    PORT: Number(process.env.PORT),
    NODE_ENV: process.env.NODE_ENV as 'development' | 'production' | 'test',

    DB_HOST: process.env.DB_HOST!,
    DB_PORT: Number(process.env.DB_PORT),
    DB_USERNAME: process.env.DB_USERNAME!,
    DB_PASSWORD: process.env.DB_PASSWORD || '',
    DB_NAME: process.env.DB_NAME!,

    JWT_SECRET: process.env.JWT_SECRET!,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',

    CORS_ORIGIN: process.env.CORS_ORIGIN || '*',

    LOG_LEVEL: process.env.LOG_LEVEL || 'dev',
};