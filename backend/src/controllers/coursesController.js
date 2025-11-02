/**
 * Controlador de Cursos
 * CRUD completo para la tabla courses
 */

import { supabase } from '../services/supabase/client.js';

/**
 * GET /api/courses
 * Listar todos los cursos del usuario autenticado
 */
export async function listCourses(req, res) {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.status(200).json({
      success: true,
      data: data,
      count: data.length
    });

  } catch (error) {
    console.error('Error al listar cursos:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener cursos',
      message: error.message
    });
  }
}

/**
 * POST /api/courses
 * Crear un nuevo curso
 */
export async function createCourse(req, res) {
  try {
    const userId = req.user.id;
    const { name, description } = req.body;

    // Validación de campos requeridos
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        message: 'El nombre del curso es obligatorio'
      });
    }

    // Insertar curso en la base de datos
    const { data, error } = await supabase
      .from('courses')
      .insert({
        user_id: userId,
        course_name: name.trim(), // Cambio: name -> course_name
        description: description?.trim() || null
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      data: data,
      message: 'Curso creado exitosamente'
    });

  } catch (error) {
    console.error('Error al crear curso:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear curso',
      message: error.message
    });
  }
}

/**
 * GET /api/courses/:id
 * Obtener un curso por ID
 */
export async function getCourseById(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Curso no encontrado',
          message: 'El curso no existe o no tienes permiso para acceder'
        });
      }
      throw error;
    }

    res.status(200).json({
      success: true,
      data: data
    });

  } catch (error) {
    console.error('Error al obtener curso:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener curso',
      message: error.message
    });
  }
}

/**
 * PUT /api/courses/:id
 * Actualizar un curso existente
 */
export async function updateCourse(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { name, description } = req.body;

    // Validación
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        message: 'El nombre del curso es obligatorio'
      });
    }

    // Actualizar curso
    const { data, error } = await supabase
      .from('courses')
      .update({
        course_name: name.trim(), // Cambio: name -> course_name
        description: description?.trim() || null
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Curso no encontrado',
          message: 'El curso no existe o no tienes permiso para modificarlo'
        });
      }
      throw error;
    }

    res.status(200).json({
      success: true,
      data: data,
      message: 'Curso actualizado exitosamente'
    });

  } catch (error) {
    console.error('Error al actualizar curso:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar curso',
      message: error.message
    });
  }
}

/**
 * DELETE /api/courses/:id
 * Eliminar un curso (soft delete o hard delete según configuración)
 */
export async function deleteCourse(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Eliminar curso (RLS asegura que solo se elimine si pertenece al usuario)
    const { data, error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Curso no encontrado',
          message: 'El curso no existe o no tienes permiso para eliminarlo'
        });
      }
      throw error;
    }

    res.status(200).json({
      success: true,
      data: data,
      message: 'Curso eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar curso:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar curso',
      message: error.message
    });
  }
}
