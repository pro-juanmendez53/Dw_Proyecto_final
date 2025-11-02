/**
 * Cliente HTTP para comunicarse con el backend
 */

import axios from 'axios';
import { supabase } from './supabase';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Crear instancia de axios
export const api = axios.create({
  baseURL: apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token de autenticación
api.interceptors.request.use(
  async (config) => {
    // Obtener token de Supabase
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
    
    return config;
    const token = null; // TODO: Obtener de Supabase auth
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
