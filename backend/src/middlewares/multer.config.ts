/*import multer from 'multer';
import path from 'path';
import fs from 'fs';

// 1. Definir la ubicación de almacenamiento
const uploadDir = path.join(__dirname, '../../../uploads');

// 2. Asegurarse de que el directorio de subida exista
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// 3. Configurar la estrategia de almacenamiento de Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir); // Directorio donde se guardarán los archivos
    },
    filename: (req, file, cb) => {
        // Generar un nombre de archivo único para evitar colisiones
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        const newFilename = file.fieldname + '-' + uniqueSuffix + extension;
        cb(null, newFilename);
    }
});

// 4. Crear y exportar la instancia de Multer configurada
export const upload = multer({ storage: storage });
*/