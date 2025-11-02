/**
 * Cliente de Supabase para el backend
 * Usa Service Role Key para operaciones privilegiadas
 */

import { createClient } from '@supabase/supabase-js';
import { config } from '../../config/config.js';

// Crear cliente con Service Role Key (acceso completo)
export const supabase = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

console.log('✅ Cliente Supabase inicializado');

export default supabase;
