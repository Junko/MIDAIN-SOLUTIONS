import { DataSource } from 'typeorm';
import { env } from './env';
import { User } from '../entities/user/user.entity';
import { Paciente } from '../entities/paciente/paciente.entity';
import { ExpedienteMedico } from '../entities/paciente/expediente-medico.entity';
import { CartaGarantia } from '../entities/paciente/carta-garantia.entity';
import { EvaluacionPostoperatoria } from '../entities/paciente/evaluacion-postoperatoria.entity';
import { Factura } from '../entities/paciente/factura.entity';
import { DocumentoPdf } from '../entities/paciente/documento-pdf.entity';
import { Notificacion } from '../entities/notificacion/notificacion.entity';

export const AppDataSource = new DataSource({
    type: 'mysql',
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,

    entities: [
        User,
        Paciente,
        ExpedienteMedico,
        CartaGarantia,
        EvaluacionPostoperatoria,
        Factura,
        DocumentoPdf,
        Notificacion
    ],
    migrations: [
        env.NODE_ENV === 'development'
            ? 'src/migrations/*.ts'
            : 'dist/migrations/*.js'
    ],

    synchronize: false,
    logging: env.NODE_ENV === 'development',
});
