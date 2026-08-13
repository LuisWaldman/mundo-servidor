import { Decision } from '../types/Decision';

/**
 * Tipos de mensajes que puede enviar el cliente
 */
export type TipoMensajeCliente = 
  | 'nuevo_usuario'
  | 'crear_mundo'
  | 'tomar_decision'
  | 'unirse_mundo'
  | 'ping';

/**
 * Tipos de mensajes que puede enviar el servidor
 */
export type TipoMensajeServidor = 
  | 'usuario_creado'
  | 'mundo_creado'
  | 'decision_recibida'
  | 'jugador_agregado'
  | 'cambio_estado'
  | 'error'
  | 'pong';

/**
 * Estructura base de mensaje del cliente
 */
export interface MensajeCliente {
  tipo: TipoMensajeCliente;
  datos?: any;
}

/**
 * Estructura base de mensaje del servidor
 */
export interface MensajeServidor {
  tipo: TipoMensajeServidor;
  datos?: any;
  error?: string;
}

/**
 * Mensaje para crear nuevo usuario
 */
export interface MensajeNuevoUsuario extends MensajeCliente {
  tipo: 'nuevo_usuario';
  datos: {
    nombre?: string;
  };
}

/**
 * Mensaje para crear mundo
 */
export interface MensajeCrearMundo extends MensajeCliente {
  tipo: 'crear_mundo';
  datos: {
    usuarioId: string;
  };
}

/**
 * Mensaje para tomar decisión
 */
export interface MensajeTomarDecision extends MensajeCliente {
  tipo: 'tomar_decision';
  datos: {
    usuarioId: string;
    personaId: string;
    decision: Decision;
  };
}

/**
 * Respuesta de usuario creado
 */
export interface RespuestaUsuarioCreado extends MensajeServidor {
  tipo: 'usuario_creado';
  datos: {
    usuarioId: string;
    nombre?: string;
  };
}

/**
 * Respuesta de mundo creado
 */
export interface RespuestaMundoCreado extends MensajeServidor {
  tipo: 'mundo_creado';
  datos: {
    mundoId: string;
    estado: string;
  };
}

/**
 * Notificación de decisión recibida
 */
export interface NotificacionDecisionRecibida extends MensajeServidor {
  tipo: 'decision_recibida';
  datos: {
    usuarioId: string;
    personaId: string;
    decisionId: string;
  };
}

/**
 * Notificación de cambio de estado
 */
export interface NotificacionCambioEstado extends MensajeServidor {
  tipo: 'cambio_estado';
  datos: {
    mundoId: string;
    nuevoEstado: string;
    jugadoresEsperados: string[];
  };
}
