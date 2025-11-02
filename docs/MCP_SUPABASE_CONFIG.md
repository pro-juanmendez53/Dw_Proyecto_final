# Configuración MCP Supabase

Este proyecto está configurado con Model Context Protocol (MCP) para acceder a Supabase.

## Configuración

El archivo `mcp/mcp.json` contiene la configuración del servidor MCP.

### Variables de entorno necesarias:

1. **SUPABASE_URL**: La URL de tu proyecto Supabase
   - Formato: `https://tu-proyecto.supabase.co`
   - Encuéntrala en: Supabase Dashboard → Settings → API

2. **SUPABASE_SERVICE_ROLE_KEY**: La clave de servicio (service_role)
   - ⚠️ **NUNCA** compartas esta clave públicamente
   - Encuéntrala en: Supabase Dashboard → Settings → API → service_role key
   - Esta clave tiene permisos completos en tu base de datos

### Cómo usar:

Una vez configurado, puedes usar GitHub Copilot Chat para:

- **Consultar tablas**: "Muéstrame todos los cursos en la base de datos"
- **Inspeccionar esquema**: "¿Qué columnas tiene la tabla documents?"
- **Ejecutar queries**: "¿Cuántos documentos procesados hay?"
- **Debugging**: "¿Por qué no aparecen documentos para el curso X?"

### Seguridad:

- Nunca versiones el archivo con las claves reales
- Usa variables de entorno o secretos de GitHub
- La clave service_role da acceso completo a tu DB

## Comandos disponibles:

El servidor MCP de Supabase proporciona herramientas para:
- `query_database`: Ejecutar consultas SQL
- `list_tables`: Ver todas las tablas
- `describe_table`: Ver estructura de una tabla
- `execute_sql`: Ejecutar comandos SQL directos

