# Mundo-Sim Servidor

[![GitHub Repository](https://img.shields.io/badge/GitHub-LuisWaldman%2Fmundo--servidor-blue?logo=github)](https://github.com/LuisWaldman/mundo-servidor)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3.3-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/Tests-68%20passing-success)](https://github.com/LuisWaldman/mundo-servidor)

Servidor TypeScript con WebSocket para simulación de mundo multiplayer. Permite gestionar jugadores, personas con características y decisiones complejas.

**Repositorio**: https://github.com/LuisWaldman/mundo-servidor

## 🚀 Características

- **WebSocket** con uWebSockets.js para comunicación en tiempo real
- **Express** para endpoints HTTP REST
- **TypeScript** para type-safety completo
- **Jest** para pruebas unitarias
- **Gestión de jugadores y mundos** con estado compartido
- **Sistema de decisiones** con múltiples tipos de preguntas
- **Características dinámicas** que se pueden sumar y modificar

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Compilar TypeScript
npm run build

# Ejecutar tests
npm test

# Ejecutar servidor en modo desarrollo
npm run dev

# Ejecutar servidor en producción
npm start
```

## 🏗️ Estructura del Proyecto

```
servidor/
├── src/
│   ├── models/           # Clases principales
│   │   ├── Persona.ts
│   │   ├── Mundo.ts
│   │   └── Aplicacion.ts
│   ├── types/            # Tipos y interfaces
│   │   ├── Estado.ts
│   │   ├── Decision.ts
│   │   └── Mensajes.ts
│   ├── websocket/        # Handlers WebSocket
│   │   ├── WebSocketHandler.ts
│   │   └── mensajes.ts
│   └── server.ts         # Punto de entrada
├── tests/                # Pruebas unitarias
│   ├── Persona.test.ts
│   ├── Mundo.test.ts
│   └── Aplicacion.test.ts
├── data/                 # Archivos JSON de ejemplo
│   ├── ejemplo-mundo.json
│   └── ejemplo-caracteristicas.json
└── dist/                 # Código compilado
```

## 🔌 API WebSocket

### Puertos

- **HTTP**: `3000` (configurable con `HTTP_PORT`)
- **WebSocket**: `9001` (configurable con `WS_PORT`)

### Conexión

```javascript
const ws = new WebSocket('ws://localhost:9001');
```

### Mensajes

Todos los mensajes siguen el formato:

```typescript
{
  tipo: string,
  datos: object
}
```

#### 1. Nuevo Usuario

**Cliente → Servidor**

```json
{
  "tipo": "nuevo_usuario",
  "datos": {
    "nombre": "Alice"
  }
}
```

**Servidor → Cliente**

```json
{
  "tipo": "usuario_creado",
  "datos": {
    "usuarioId": "uuid-generado",
    "nombre": "Alice"
  }
}
```

#### 2. Crear Mundo

**Cliente → Servidor**

```json
{
  "tipo": "crear_mundo",
  "datos": {
    "usuarioId": "uuid-del-usuario",
    "archivoMundo": "data/ejemplo-mundo.json",
    "archivoCaracteristicas": "data/ejemplo-caracteristicas.json"
  }
}
```

**Servidor → Cliente**

```json
{
  "tipo": "mundo_creado",
  "datos": {
    "mundoId": "uuid-generado",
    "estado": "esperando_decisiones",
    "jugadores": [...]
  }
}
```

#### 3. Tomar Decisión

**Cliente → Servidor**

```json
{
  "tipo": "tomar_decision",
  "datos": {
    "usuarioId": "uuid-del-usuario",
    "personaId": "persona1",
    "decision": {
      "id": "decision1",
      "preguntas": [
        {
          "id": "pregunta1",
          "texto": "¿Cuánta fuerza quieres agregar?",
          "tipo": "numero_entero",
          "obligatoria": true
        },
        {
          "id": "pregunta2",
          "texto": "¿Qué acción tomar?",
          "tipo": "valores_definidos",
          "obligatoria": true,
          "valoresDefinidos": ["atacar", "defender", "huir"]
        }
      ],
      "respuestas": [
        {
          "preguntaId": "pregunta1",
          "valor": 50
        },
        {
          "preguntaId": "pregunta2",
          "valor": "atacar"
        }
      ]
    }
  }
}
```

**Servidor → Cliente**

```json
{
  "tipo": "decision_registrada",
  "datos": {
    "usuarioId": "uuid-del-usuario",
    "personaId": "persona1",
    "decisionId": "decision1"
  }
}
```

#### 4. Eventos del Servidor (Broadcast)

**Cambio de Estado**

```json
{
  "tipo": "cambio_estado",
  "datos": {
    "mundoId": "uuid-del-mundo",
    "estadoAnterior": "esperando_decisiones",
    "estadoNuevo": "procesando",
    "esperandoDecisiones": []
  }
}
```

**Jugador Agregado**

```json
{
  "tipo": "jugador_agregado",
  "datos": {
    "mundoId": "uuid-del-mundo",
    "jugador": {
      "id": "uuid-del-jugador",
      "nombre": "Bob"
    }
  }
}
```

**Error**

```json
{
  "tipo": "error",
  "datos": {
    "mensaje": "Descripción del error"
  }
}
```

## 📊 Tipos de Preguntas

Las decisiones pueden contener preguntas de diferentes tipos:

- **`texto_corto`**: Respuesta de texto breve
- **`texto_largo`**: Respuesta de texto extenso
- **`numero_entero`**: Valor numérico entero
- **`decimal`**: Valor numérico con decimales
- **`valores_definidos`**: Selección entre opciones predefinidas

## 🎮 Flujo de Uso

1. **Cliente se conecta** via WebSocket
2. **Cliente envía** `nuevo_usuario` y recibe su `usuarioId`
3. **Cliente crea mundo** con `crear_mundo`
4. **Servidor vincula** automáticamente al usuario como jugador
5. **Cliente puede cargar** características desde JSON
6. **Cliente envía decisiones** con `tomar_decision`
7. **Servidor actualiza** características numéricas de la persona
8. **Servidor broadcast** cambios de estado a todos los clientes

## 🧪 Testing

```bash
# Ejecutar todos los tests
npm test

# Ejecutar tests en modo watch
npm run test:watch

# Generar reporte de cobertura
npm run test:coverage
```

### Coverage esperado

- **Persona**: 100% - Todos los métodos probados
- **Mundo**: >95% - Estados, jugadores, decisiones, carga de archivos
- **Aplicacion**: >90% - Flujo completo de usuario/mundo/decisión

## 📡 Endpoints HTTP

### `GET /health`

Health check del servidor

**Respuesta**:
```json
{
  "status": "ok",
  "timestamp": "2026-08-12T10:30:00.000Z"
}
```

### `GET /info`

Información del servidor

**Respuesta**:
```json
{
  "nombre": "Mundo-Sim Servidor",
  "version": "1.0.0",
  "websocket": {
    "puerto": 9001,
    "url": "ws://localhost:9001"
  }
}
```

## 🔧 Configuración

Variables de entorno:

```bash
HTTP_PORT=3000    # Puerto del servidor HTTP
WS_PORT=9001      # Puerto del servidor WebSocket
```

## 🎯 Clases Principales

### Persona

Gestiona características con valores string y permite sumar valores numéricos.

```typescript
const persona = new Persona();
persona.setCaracteristica('fuerza', '100');
persona.sumarCaracteristica('fuerza', 50);  // Ahora es '150'
```

### Mundo

Gestiona estado del juego, jugadores y decisiones.

```typescript
const mundo = new Mundo();
mundo.agregarJugador('jugador1', 'Alice');
mundo.vincularPersonaYJugador('jugador1', 'persona1');
mundo.load('data/ejemplo-mundo.json');
mundo.loadCaracteristicas('data/ejemplo-caracteristicas.json');
```

Estados posibles:
- `esperando_decisiones`: Esperando que jugadores tomen decisiones
- `procesando`: Procesando el turno
- `terminado`: Simulación finalizada

### Aplicacion

Orquesta usuarios, mundos y decisiones.

```typescript
const app = new Aplicacion();
const usuario = app.nuevoUsuario('Alice');
const { mundoId, mundo } = app.usuarioCreaMundo(usuario.id);
app.usuarioTomaDecision(usuario.id, 'persona1', decision);
```

## 🐛 Manejo de Errores

El servidor devuelve mensajes de error con el tipo `error`:

```json
{
  "tipo": "error",
  "datos": {
    "mensaje": "Usuario no encontrado: abc-123"
  }
}
```

## 📝 Notas de Implementación

- **UUIDs**: Todos los IDs de usuarios y mundos son UUIDs v4 generados por el servidor
- **Características**: Se almacenan como strings pero `sumarCaracteristica` las convierte a decimales para operaciones
- **Decisiones**: Solo las respuestas numéricas se aplican a características
- **Estado**: Cambia automáticamente de `esperando_decisiones` a `procesando` cuando todos los jugadores han decidido
- **Método correr()**: Stub por implementar - simulará turnos hasta fecha límite o esperar decisiones

## 🚧 Pendiente de Implementación

- [ ] Método `Mundo.correr()` - Simulación completa con turnos
- [ ] Persistencia en base de datos
- [ ] Autenticación de usuarios
- [ ] Validación exhaustiva de decisiones
- [ ] Reconexión automática de WebSocket
- [ ] Rate limiting
- [ ] Logs estructurados

## 📄 Licencia

MIT

---

**Desarrollado con TypeScript, Express y uWebSockets.js** 🚀
