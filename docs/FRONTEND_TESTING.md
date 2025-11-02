# Guía: Probar el Frontend

## ✅ Archivos Creados

### Autenticación:
- ✅ `contexts/AuthContext.jsx` - Context global de autenticación
- ✅ `app/login/page.jsx` - Página de inicio de sesión
- ✅ `app/register/page.jsx` - Página de registro
- ✅ `app/layout.jsx` - Layout actualizado con AuthProvider

### Dashboard:
- ✅ `app/dashboard/page.jsx` - Dashboard con listado de cursos
- ✅ `components/Navbar.jsx` - Barra de navegación
- ✅ `app/page.jsx` - Homepage actualizada

### API:
- ✅ `lib/api.js` - Cliente HTTP actualizado con token JWT automático

---

## 🚀 Cómo Probar

### 1. Asegúrate que el Backend esté corriendo

```powershell
# En terminal del backend
cd backend
npm start
```

Debe mostrar: `🚀 Servidor Express corriendo en puerto 5000`

### 2. Inicia el Frontend

```powershell
# En NUEVO terminal
cd frontend
npm run dev
```

Debe mostrar: `✓ Ready in Xms`

### 3. Abre el navegador

Ir a: **http://localhost:3000**

---

## 📝 Flujo de Prueba

### Paso 1: Registro de Usuario

1. En la homepage, click en **"Comenzar Gratis"** o **"Registrarse"**
2. Ir a: http://localhost:3000/register
3. Llenar formulario:
   - Email: `test@example.com`
   - Contraseña: `test123456` (mínimo 6 caracteres)
   - Confirmar contraseña: `test123456`
4. Click en **"Crear Cuenta"**
5. Deberías ver: ✅ "Cuenta creada exitosamente"
6. Redirección automática al dashboard

### Paso 2: Dashboard

Deberías ver:
- ✅ Navbar superior con tu email y botón "Salir"
- ✅ Título "Mis Cursos"
- ✅ Mensaje "No tienes cursos todavía"
- ✅ Botón "+ Nuevo Curso"

### Paso 3: Crear Primer Curso

1. Click en **"+ Nuevo Curso"** o **"Crear Primer Curso"**
2. Se abre un modal
3. Llenar datos:
   - Nombre: `Física Cuántica`
   - Descripción: `Curso de mecánica cuántica avanzada`
4. Click en **"Crear Curso"**
5. El modal se cierra
6. El curso aparece en el dashboard como una tarjeta

### Paso 4: Cerrar Sesión

1. Click en **"Salir"** en el navbar
2. Redirección a `/login`
3. Sesión cerrada

### Paso 5: Iniciar Sesión

1. Ir a: http://localhost:3000/login
2. Ingresar:
   - Email: `test@example.com`
   - Contraseña: `test123456`
3. Click en **"Iniciar Sesión"**
4. Redirección al dashboard
5. Tus cursos siguen ahí ✅

---

## 🔍 Verificaciones

### En el Navegador (DevTools):

**Console (F12 → Console):**
```
Auth event: SIGNED_IN
Auth event: SIGNED_OUT
```

**Network (F12 → Network):**
- Al crear curso: `POST http://localhost:5000/api/courses`
- Status: `201 Created`
- Headers: `Authorization: Bearer eyJ...`

**Application (F12 → Application → Local Storage):**
- Deberías ver tokens de Supabase guardados

### En el Backend (Terminal):

Al crear curso, deberías ver en los logs:
```
POST /api/courses 201
```

---

## ❌ Errores Comunes

### "AuthProvider must be used within AuthContext"
**Causa**: El AuthProvider no está en el layout
**Solución**: Ya está agregado en `app/layout.jsx`

### "CORS error"
**Causa**: Backend no permite peticiones desde localhost:3000
**Solución**: Verificar en `backend/src/config/config.js`:
```javascript
cors: {
  allowedOrigins: ['http://localhost:3000']
}
```

### "401 Unauthorized" al crear curso
**Causa**: Token no se está enviando
**Solución**: Verificar en `lib/api.js` que el interceptor esté funcionando

### Página en blanco
**Causa**: Error de JavaScript
**Solución**: Abrir DevTools (F12) → Console y buscar errores

---

## 🎯 Próximos Pasos

Una vez que login y dashboard funcionen:

1. **Crear página de curso individual** (`/courses/[id]`)
   - Ver documentos del curso
   - Subir PDFs
   - Ver estado de procesamiento

2. **Crear componente de chat**
   - Input para preguntas
   - Historial de mensajes
   - Mostrar fuentes

3. **Componente de upload**
   - Drag & drop de PDFs
   - Progress bar
   - Estado de procesamiento

---

## 📊 Estado Actual

### ✅ Funciona:
- Registro de usuarios
- Login/Logout
- Protección de rutas
- Dashboard con listado de cursos
- Crear cursos
- Navbar con info de usuario
- Tokens JWT automáticos en API calls

### ⏳ Pendiente:
- Página individual de curso
- Subir documentos PDF
- Chat con IA
- Ver historial de chat
- Eliminar/editar cursos
- Eliminar documentos

---

## 🐛 Debugging

### Ver estado de autenticación:

Agregar esto temporalmente en cualquier componente:
```jsx
const { user, loading } = useAuth();
console.log('User:', user);
console.log('Loading:', loading);
```

### Ver respuesta del backend:

```jsx
try {
  const response = await api.post('/api/courses', data);
  console.log('Response:', response.data);
} catch (error) {
  console.error('Error:', error.response?.data || error.message);
}
```

---

## ✅ Checklist

- [ ] Backend corriendo en puerto 5000
- [ ] Frontend corriendo en puerto 3000
- [ ] Registro exitoso (http://localhost:3000/register)
- [ ] Login exitoso (http://localhost:3000/login)
- [ ] Dashboard carga (http://localhost:3000/dashboard)
- [ ] Crear curso funciona
- [ ] Curso aparece en listado
- [ ] Logout redirige a login
- [ ] Login mantiene sesión después de recargar página
- [ ] DevTools no muestra errores

¡Si todo funciona, el frontend básico está listo! 🎉
