/**
 * Middleware de Autenticación
 * Valida tokens de Supabase Auth en cada request
 */

import { supabase } from '../services/supabase/client.js';

/**
 * Middleware para autenticar usuarios
 * Valida el token JWT de Supabase
 */
export async function authenticateUser(req, res, next) {
  try {
    // Obtener token del header Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'No autenticado',
        message: 'Token de autenticación no proporcionado' 
      });
    }

    // Extraer el token
    const token = authHeader.split('Bearer ')[1];

    // Verificar token con Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ 
        error: 'Token inválido',
        message: 'El token de autenticación no es válido o ha expirado' 
      });
    }

    // Agregar usuario al request para usar en controladores
    req.user = user;
    
    // Continuar al siguiente middleware o controlador
    next();

  } catch (error) {
    console.error('Error en autenticación:', error);
    return res.status(500).json({ 
      error: 'Error en autenticación',
      message: error.message 
    });
  }
}

/**
 * Middleware opcional - permite acceso sin autenticación
 * Útil para rutas públicas que pueden tener datos personalizados si hay sesión
 */
export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split('Bearer ')[1];
      const { data: { user } } = await supabase.auth.getUser(token);
      
      if (user) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Si hay error, simplemente continúa sin usuario
    next();
  }
}
