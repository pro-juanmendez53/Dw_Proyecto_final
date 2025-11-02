/**
 * Rutas de Cursos
 * Define todos los endpoints CRUD para cursos
 */

import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import {
  listCourses,
  createCourse,
  getCourseById,
  updateCourse,
  deleteCourse
} from '../controllers/coursesController.js';

const router = express.Router();

// Aplicar middleware de autenticación a todas las rutas
router.use(authenticateUser);

/**
 * @route   GET /api/courses
 * @desc    Listar todos los cursos del usuario
 * @access  Privado (requiere autenticación)
 */
router.get('/', listCourses);

/**
 * @route   POST /api/courses
 * @desc    Crear un nuevo curso
 * @access  Privado (requiere autenticación)
 * @body    { name: string, description?: string }
 */
router.post('/', createCourse);

/**
 * @route   GET /api/courses/:id
 * @desc    Obtener un curso específico por ID
 * @access  Privado (requiere autenticación)
 */
router.get('/:id', getCourseById);

/**
 * @route   PUT /api/courses/:id
 * @desc    Actualizar un curso existente
 * @access  Privado (requiere autenticación)
 * @body    { name?: string, description?: string }
 */
router.put('/:id', updateCourse);

/**
 * @route   DELETE /api/courses/:id
 * @desc    Eliminar un curso
 * @access  Privado (requiere autenticación)
 */
router.delete('/:id', deleteCourse);

export default router;
