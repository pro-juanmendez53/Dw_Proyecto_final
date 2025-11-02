/**
 * Script para crear curso de ejemplo para usuario DEMO
 * Útil para probar el chat rápidamente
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

// Cliente con Service Role Key
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const DEMO_EMAIL = 'demo@studyai.com';

async function createDemoCourse() {
  console.log('\n🚀 Creando curso de ejemplo para usuario DEMO...\n');

  try {
    // 1. Buscar usuario DEMO
    const { data: users } = await supabase.auth.admin.listUsers();
    const demoUser = users.users.find(u => u.email === DEMO_EMAIL);

    if (!demoUser) {
      console.error('❌ Usuario DEMO no encontrado');
      console.log('   Ejecuta primero: node scripts/createDemoUser.js');
      process.exit(1);
    }

    console.log(`✅ Usuario DEMO encontrado (ID: ${demoUser.id})`);

    // 2. Crear curso de ejemplo
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .insert({
        user_id: demoUser.id,
        name: 'Curso de Prueba - Chat IA',
        description: 'Curso creado para probar la funcionalidad de chat con inteligencia artificial'
      })
      .select()
      .single();

    if (courseError) throw courseError;

    console.log('\n✅ Curso creado exitosamente!');
    console.log(`   ID: ${course.id}`);
    console.log(`   Nombre: ${course.name}`);

    // Resumen
    console.log('\n' + '='.repeat(60));
    console.log('✅ Curso de ejemplo creado!');
    console.log('='.repeat(60));
    console.log('\n🎯 Próximos pasos:');
    console.log('   1. Ve al dashboard: http://localhost:3000/dashboard');
    console.log('   2. Verás el curso "Curso de Prueba - Chat IA"');
    console.log('   3. Click en "💬 Chat" para probarlo');
    console.log(`   4. O ve directo a: http://localhost:3000/courses/${course.id}/chat`);
    console.log('\n💡 Tips:');
    console.log('   • Puedes hacer preguntas aunque no haya documentos');
    console.log('   • La IA responderá en modo "sin contexto"');
    console.log('   • Más tarde puedes subir PDFs para RAG completo\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

// Ejecutar
createDemoCourse();
