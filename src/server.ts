import express from 'express';
import { App as uWS } from 'uWebSockets.js';
import { WebSocketHandler } from './websocket/WebSocketHandler';

const HTTP_PORT = process.env.HTTP_PORT ? parseInt(process.env.HTTP_PORT) : 3000;
const WS_PORT = process.env.WS_PORT ? parseInt(process.env.WS_PORT) : 9001;

// Crear servidor HTTP con Express
const app = express();
app.use(express.json());

// Endpoint de salud
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Endpoint de información
app.get('/info', (req, res) => {
  res.json({
    nombre: 'Mundo-Sim Servidor',
    version: '1.0.0',
    websocket: {
      puerto: WS_PORT,
      url: `ws://localhost:${WS_PORT}`
    }
  });
});

// Iniciar servidor HTTP
app.listen(HTTP_PORT, () => {
  console.log(`🚀 Servidor HTTP escuchando en http://localhost:${HTTP_PORT}`);
  console.log(`   - Health check: http://localhost:${HTTP_PORT}/health`);
  console.log(`   - Info: http://localhost:${HTTP_PORT}/info`);
});

// Crear servidor WebSocket con uWebSockets.js
const wsHandler = new WebSocketHandler();

const wsApp = uWS({})
  .ws('/*', {
    compression: 1,
    maxPayloadLength: 16 * 1024 * 1024,
    idleTimeout: 60,

    open: (ws) => {
      console.log('✅ Cliente WebSocket conectado');
    },

    message: (ws, message, isBinary) => {
      const messageStr = Buffer.from(message).toString('utf-8');
      console.log('📨 Mensaje recibido:', messageStr);
      wsHandler.manejarMensaje(ws, messageStr);
    },

    close: (ws, code, message) => {
      console.log('❌ Cliente WebSocket desconectado');
      wsHandler.manejarDesconexion(ws);
    }
  })
  .listen(WS_PORT, (listenSocket) => {
    if (listenSocket) {
      console.log(`🔌 Servidor WebSocket escuchando en ws://localhost:${WS_PORT}`);
      console.log('');
      console.log('Servidor listo para recibir conexiones!');
    } else {
      console.error('❌ Error al iniciar el servidor WebSocket');
      process.exit(1);
    }
  });

// Manejo de señales para cierre graceful
process.on('SIGINT', () => {
  console.log('\n🛑 Cerrando servidor...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Cerrando servidor...');
  process.exit(0);
});
