# 💬 Guía de Pruebas - Chat Interface

## ✅ Componentes Implementados

### 1. **ChatMessage.jsx**
- Muestra mensajes del usuario (derecha, azul)
- Muestra mensajes de la IA (izquierda, con avatar)
- Muestra fuentes/contexto con relevancia
- Timestamp en cada mensaje

### 2. **ChatInput.jsx**
- Textarea con auto-resize
- Validación de longitud (3-1000 caracteres)
- Enter para enviar, Shift+Enter para nueva línea
- Contador de caracteres
- Estado de carga con spinner
- Botón disabled cuando está enviando

### 3. **Página de Chat (/courses/[id]/chat)**
- Carga historial automáticamente
- Auto-scroll al final con nuevos mensajes
- Optimistic UI (mensaje aparece inmediatamente)
- Manejo de errores
- Botón para borrar historial
- Botón volver al dashboard
- Estado vacío con sugerencias
- Loading states

### 4. **Dashboard actualizado**
- Botón "💬 Chat" en cada curso
- Lleva directamente a /courses/[id]/chat

---

## 🧪 Pasos para Probar

### Paso 1: Preparar Datos
```bash
# 1. Asegúrate de tener el backend corriendo (puerto 5000)
cd backend
npm start

# 2. Asegúrate de tener el frontend corriendo (puerto 3000)
cd frontend
npm run dev
```

### Paso 2: Iniciar Sesión
1. Ve a http://localhost:3000/login
2. Inicia sesión con:
   - Email: `demo@studyai.com`
   - Contraseña: `demo123456`

### Paso 3: Crear un Curso (si no tienes)
1. En el dashboard, click en "➕ Nuevo Curso"
2. Nombre: "Curso de Prueba"
3. Descripción: "Para probar el chat"
4. Click "Crear Curso"

### Paso 4: Acceder al Chat
**Opción A: Desde el dashboard**
1. Click en el botón "💬 Chat" del curso
2. Se abre la página de chat

**Opción B: URL directa**
1. Copia el ID del curso (se ve en la URL cuando entras al curso)
2. Ve a: `http://localhost:3000/courses/[ID_DEL_CURSO]/chat`

### Paso 5: Probar Funcionalidades

#### 5.1 Estado Vacío
- [ ] Ver mensaje de bienvenida con ejemplos
- [ ] Ver avatar de IA
- [ ] Ver sugerencias de preguntas

#### 5.2 Enviar Mensajes
- [ ] Escribir una pregunta (ej: "¿Qué es la física cuántica?")
- [ ] Click en "Enviar" o presionar Enter
- [ ] Ver mensaje del usuario aparecer inmediatamente (azul, derecha)
- [ ] Ver spinner de "Enviando..."
- [ ] Ver respuesta de la IA aparecer (izquierda, con avatar)

#### 5.3 Validaciones
- [ ] Intentar enviar mensaje vacío → Botón disabled
- [ ] Intentar enviar mensaje de 1-2 caracteres → Alert
- [ ] Escribir mensaje de 1000+ caracteres → Ver contador en rojo
- [ ] Presionar Shift+Enter → Nueva línea sin enviar
- [ ] Presionar Enter → Enviar mensaje

#### 5.4 Múltiples Mensajes
- [ ] Enviar 3-4 preguntas consecutivas
- [ ] Ver auto-scroll al último mensaje
- [ ] Verificar que los mensajes aparecen en orden
- [ ] Ver timestamps en cada mensaje

#### 5.5 Fuentes/Contexto
- [ ] En la respuesta de la IA, ver sección "📚 Fuentes consultadas"
- [ ] Ver número de fuentes
- [ ] Ver porcentaje de relevancia

#### 5.6 Manejo de Errores
**Simular error (backend apagado):**
1. Detener el backend (Ctrl+C)
2. Intentar enviar un mensaje
3. Ver mensaje de error en rojo
4. Verificar que el mensaje temporal se elimina

**Backend encendido nuevamente:**
1. Reiniciar backend
2. Enviar mensaje nuevamente
3. Debe funcionar correctamente

#### 5.7 Borrar Historial
- [ ] Click en "Borrar historial" (arriba a la derecha)
- [ ] Ver confirmación "¿Estás seguro?"
- [ ] Click "Aceptar"
- [ ] Verificar que todos los mensajes se borran
- [ ] Ver estado vacío nuevamente

#### 5.8 Navegación
- [ ] Click en "← Volver al Dashboard"
- [ ] Verificar que regresa al dashboard
- [ ] Click en "💬 Chat" del curso nuevamente
- [ ] Verificar que el historial persiste (si no lo borraste)

#### 5.9 Información del Curso
- [ ] Ver nombre del curso en el header
- [ ] Ver descripción del curso (si tiene)

---

## 🐛 Problemas Comunes

### Error: "Cannot read property 'id' of undefined"
**Causa:** El curso no existe o no tienes acceso  
**Solución:** Verifica que el ID del curso en la URL es correcto

### Error: "Network Error" al enviar mensaje
**Causa:** Backend no está corriendo  
**Solución:** Inicia el backend: `cd backend && npm start`

### Error: "Unauthorized"
**Causa:** Token JWT expirado o inválido  
**Solución:** Cierra sesión y vuelve a iniciar sesión

### Los mensajes no se cargan
**Causa:** Error en la API o sin historial previo  
**Solución:** Abre la consola del navegador (F12) y verifica errores

### El auto-scroll no funciona
**Causa:** Posiblemente contenido muy largo  
**Solución:** Scroll manual o actualiza la página

---

## 🔍 Verificación en Base de Datos

### Ver Historial de Chat (Thunder Client o Postman)
```http
GET http://localhost:5000/api/chat/history/:courseId
Authorization: Bearer YOUR_JWT_TOKEN
```

### Enviar Mensaje (Prueba Manual)
```http
POST http://localhost:5000/api/chat
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "message": "¿Qué es la física cuántica?",
  "course_id": "ID_DEL_CURSO"
}
```

---

## 📋 Checklist Final

- [ ] Chat se carga correctamente
- [ ] Mensajes se envían y reciben
- [ ] Auto-scroll funciona
- [ ] Validaciones funcionan
- [ ] Timestamps son correctos
- [ ] Borrar historial funciona
- [ ] Navegación funciona
- [ ] Manejo de errores funciona
- [ ] Fuentes se muestran (si hay chunks)
- [ ] UI es responsive (probar en móvil)

---

## 🎨 Capturas Esperadas

**Estado Vacío:**
```
┌──────────────────────────────────┐
│  💬 Chat: Curso de Prueba        │
│  ← Volver | Borrar historial     │
├──────────────────────────────────┤
│                                  │
│      [AI Avatar]                 │
│   ¡Bienvenido al Chat!           │
│   Haz preguntas sobre...         │
│                                  │
│   💡 Ejemplos:                   │
│   • ¿Cuáles son los conceptos?   │
│   • Resume el tema X             │
│                                  │
└──────────────────────────────────┘
│ [Escribe tu pregunta...] [Enviar]│
└──────────────────────────────────┘
```

**Con Mensajes:**
```
┌──────────────────────────────────┐
│  💬 Chat: Curso de Prueba        │
├──────────────────────────────────┤
│               ┌─────────────────┐│
│               │ ¿Qué es X?      ││
│               │ 10:30 AM        ││
│               └─────────────────┘│
│  ┌───────────────────────────┐   │
│  │[AI] X es un concepto que...│   │
│  │                            │   │
│  │📚 Fuentes consultadas (2)  │   │
│  │10:31 AM                    │   │
│  └───────────────────────────┘   │
└──────────────────────────────────┘
│ [Escribe tu pregunta...] [Enviar]│
└──────────────────────────────────┘
```

---

## ⚡ Próximas Mejoras (Opcional)

- [ ] Streaming de respuestas (ver respuesta aparecer palabra por palabra)
- [ ] Markdown en respuestas de la IA
- [ ] Botones de ejemplo para preguntas rápidas
- [ ] Ver chunks completos al hacer click en fuentes
- [ ] Exportar historial de chat
- [ ] Búsqueda en historial
- [ ] Modo oscuro

---

¡Listo! Ahora tienes una interfaz de chat completa y funcional 🎉
