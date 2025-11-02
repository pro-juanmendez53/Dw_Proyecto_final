/**
 * Middleware de Upload con Multer
 * Maneja la subida de archivos PDF
 */

import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

// Obtener __dirname en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración de almacenamiento
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Carpeta temporal para archivos subidos
    const uploadPath = path.join(__dirname, '../../uploads');
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Nombre único: timestamp + nombre original
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext);
    cb(null, `${basename}-${uniqueSuffix}${ext}`);
  }
});

// Filtro para validar tipo de archivo
const fileFilter = (req, file, cb) => {
  // Solo permitir PDFs
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos PDF'), false);
  }
};

// Configuración de multer
export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB máximo
  }
});

/**
 * Middleware para manejar errores de multer
 */
export function handleUploadError(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    // Errores de multer
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'Archivo demasiado grande',
        message: 'El archivo no debe superar los 10 MB'
      });
    }
    return res.status(400).json({
      success: false,
      error: 'Error al subir archivo',
      message: err.message
    });
  } else if (err) {
    // Otros errores (ej: tipo de archivo no válido)
    return res.status(400).json({
      success: false,
      error: 'Archivo no válido',
      message: err.message
    });
  }
  next();
}
