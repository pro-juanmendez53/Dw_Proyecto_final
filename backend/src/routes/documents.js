/**
 * Rutas de Documentos
 * Define endpoints para gestionar PDFs
 */

import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import { upload, handleUploadError } from '../middleware/upload.js';
import {
  listDocuments,
  uploadDocument,
  getDocumentById,
  updateDocument,
  deleteDocument,
  getDocumentChunks,
  processDocument
} from '../controllers/documentsController.js';

const router = express.Router();

// Aplicar middleware de autenticación a todas las rutas
router.use(authenticateUser);

/**
 * @route   GET /api/documents
 * @desc    Listar todos los documentos del usuario
 * @query   course_id (opcional) - Filtrar por curso
 * @access  Privado
 */
router.get('/', listDocuments);

/**
 * @route   POST /api/documents/upload
 * @desc    Subir un nuevo documento PDF
 * @access  Privado
 * @body    FormData con:
 *          - file: archivo PDF (required)
 *          - course_id: UUID del curso (required)
 *          - title: título del documento (required)
 */
router.post(
  '/upload',
  upload.single('file'),
  handleUploadError,
  uploadDocument
);

/**
 * @route   GET /api/documents/:id
 * @desc    Obtener un documento específico por ID
 * @access  Privado
 */
router.get('/:id', getDocumentById);

/**
 * @route   GET /api/documents/:id/chunks
 * @desc    Obtener todos los chunks procesados de un documento
 * @access  Privado
 */
router.get('/:id/chunks', getDocumentChunks);

/**
 * @route   POST /api/documents/:id/process
 * @desc    Procesar documento: extraer texto, generar chunks y embeddings
 * @access  Privado
 */
router.post('/:id/process', processDocument);

/**
 * @route   PUT /api/documents/:id
 * @desc    Actualizar título de un documento
 * @access  Privado
 * @body    { title: string }
 */
router.put('/:id', updateDocument);

/**
 * @route   DELETE /api/documents/:id
 * @desc    Eliminar un documento y su archivo
 * @access  Privado
 */
router.delete('/:id', deleteDocument);

export default router;
