/**
 * Tipos de mensajes que pueden enviarse/recibirse via WebSocket
 */
export enum TipoMensaje {
  // Cliente -> Servidor
  NUEVO_USUARIO = 'nuevo_usuario',
  CREAR_MUNDO = 'crear_mundo',
  TOMAR_DECISION = 'tomar_decision',
  
  // Servidor -> Cliente
  USUARIO_CREADO = 'usuario_creado',
  MUNDO_CREADO = 'mundo_creado',
  DECISION_REGISTRADA = 'decision_registrada',
  JUGADOR_AGREGADO = 'jugador_agregado',
  CAMBIO_ESTADO = 'cambio_estado',
  ERROR = 'error'
}

/**
 * Estructura base de un mensaje WebSocket
 */
export interface MensajeWS {
  tipo: TipoMensaje;
  datos: any;
}

/**
 * Mensaje para crear un nuevo usuario
 */
export interface MensajeNuevoUsuario {
  nombre?: string;
}

/**
 * Mensaje para crear un mundo
 */
export interface MensajeCrearMundo {
  usuarioId: string;
  archivoMundo?: string;
  archivoCaracteristicas?: string;
}

/**
 * Mensaje para tomar una decisión
 */
export interface MensajeTomarDecision {
  usuarioId: string;
  personaId: string;
  decision: any; // Decision type
}
