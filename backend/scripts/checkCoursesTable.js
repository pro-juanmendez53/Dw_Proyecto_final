/**
 * Script para verificar la estructura de la tabla courses
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkCoursesTable() {
  console.log('\n🔍 Verificando estructura de tabla courses...\n');

  try {
    // Intentar obtener un curso para ver la estructura
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .limit(1);

    if (error) {
      console.error('❌ Error:', error.message);
      console.log('\n💡 Posibles causas:');
      console.log('   1. La tabla "courses" no existe');
      console.log('   2. Las políticas RLS están bloqueando el acceso');
      console.log('   3. Hay un problema de conexión\n');
      return;
    }

    if (data.length === 0) {
      console.log('⚠️  La tabla existe pero está vacía');
      console.log('\n📋 Para ver las columnas disponibles, ve a:');
      console.log(`   ${supabaseUrl}/project/_/editor`);
      console.log('   Y abre la tabla "courses"\n');
    } else {
      console.log('✅ Tabla encontrada. Columnas disponibles:');
      console.log(Object.keys(data[0]));
      console.log('\nEjemplo de registro:');
      console.log(data[0]);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkCoursesTable();
