/**
 * Rutas de Chat
 * Define endpoints para conversaciones con IA usando RAG
 */

import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import {
  sendMessage,
  getChatHistory,
  getChatHistoryByCourse,
  clearChatHistory,
  deleteMessage
} from '../controllers/chatController.js';

const router = express.Router();

// Aplicar middleware de autenticación a todas las rutas
router.use(authenticateUser);

/**
 * @route   POST /api/chat
 * @desc    Enviar mensaje y recibir respuesta con RAG
 * @access  Privado
 * @body    { message: string, course_id?: uuid }
 */
router.post('/', sendMessage);

/**
 * @route   GET /api/chat/history
 * @desc    Obtener historial de chat del usuario
 * @access  Privado
 * @query   course_id (opcional), limit (default: 50)
 */
router.get('/history', getChatHistory);

/**
 * @route   GET /api/chat/history/:courseId
 * @desc    Obtener historial de chat de un curso específico
 * @access  Privado
 * @query   limit (default: 50)
 */
router.get('/history/:courseId', getChatHistoryByCourse);

/**
 * @route   DELETE /api/chat/history
 * @desc    Eliminar todo el historial de chat
 * @access  Privado
 * @query   course_id (opcional) - Si se especifica, elimina solo de ese curso
 */
router.delete('/history', clearChatHistory);

/**
 * @route   DELETE /api/chat/history/:id
 * @desc    Eliminar un mensaje específico del historial
 * @access  Privado
 */
router.delete('/history/:id', deleteMessage);

export default router;
