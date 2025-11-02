/**
 * Script para crear Usuario DEMO
 * Crea solo el usuario para poder hacer login
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Cargar variables de entorno
dotenv.config({ path: join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Faltan variables de entorno');
  process.exit(1);
}

// Cliente con Service Role Key (acceso completo)
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Credenciales del usuario DEMO
const DEMO_USER = {
  email: 'demo@studyai.com',
  password: 'demo123456'
};

async function createDemoUser() {
  console.log('\n🚀 Creando usuario DEMO...\n');

  try {
    // 1. Verificar si el usuario ya existe
    const { data: existingUser } = await supabase.auth.admin.listUsers();
    const userExists = existingUser.users.find(u => u.email === DEMO_USER.email);

    if (userExists) {
      console.log('⚠️  Usuario DEMO ya existe');
      console.log(`   Email: ${DEMO_USER.email}`);
      console.log(`   ID: ${userExists.id}`);
      
      // Mostrar credenciales existentes
      console.log('\n📧 Credenciales del usuario DEMO:');
      console.log('   Email: demo@studyai.com');
      console.log('   Contraseña: demo123456');
      console.log('\n✅ Puede usar estas credenciales para iniciar sesión\n');
      return;
    }

    // 2. Crear usuario DEMO
    console.log('👤 Creando usuario DEMO...');
    const { data: newUser, error: userError } = await supabase.auth.admin.createUser({
      email: DEMO_USER.email,
      password: DEMO_USER.password,
      email_confirm: true // Auto-confirmar email
    });

    if (userError) throw userError;
    
    console.log('✅ Usuario creado exitosamente');
    console.log(`   ID: ${newUser.user.id}`);

    // Resumen final
    console.log('\n' + '='.repeat(60));
    console.log('✅ Usuario DEMO creado exitosamente!');
    console.log('='.repeat(60));
    console.log('\n📧 Credenciales:');
    console.log(`   Email: ${DEMO_USER.email}`);
    console.log(`   Contraseña: ${DEMO_USER.password}`);
    console.log('\n🎯 Próximos pasos:');
    console.log('   1. Ve a: http://localhost:3000/login');
    console.log('   2. Inicia sesión con las credenciales de arriba');
    console.log('   3. Explora el dashboard y funcionalidades\n');

  } catch (error) {
    console.error('\n❌ Error al crear usuario DEMO:', error.message);
    process.exit(1);
  }
}

// Ejecutar
createDemoUser();
