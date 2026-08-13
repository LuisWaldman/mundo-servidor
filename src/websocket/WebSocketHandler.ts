import { Aplicacion } from '../models/Aplicacion';
import { 
  TipoMensaje, 
  MensajeWS, 
  MensajeNuevoUsuario, 
  MensajeCrearMundo, 
  MensajeTomarDecision 
} from '../types/Mensajes';

/**
 * Clase que maneja los mensajes WebSocket y coordina con la Aplicación
 */
export class WebSocketHandler {
  private app: Aplicacion;
  private conexiones: Map<any, string>; // WebSocket -> usuarioId

  constructor() {
    this.app = new Aplicacion();
    this.conexiones = new Map();
  }

  /**
   * Maneja un mensaje recibido desde un cliente WebSocket
   */
  manejarMensaje(ws: any, mensajeRaw: string): void {
    try {
      const mensaje: MensajeWS = JSON.parse(mensajeRaw);

      switch (mensaje.tipo) {
        case TipoMensaje.NUEVO_USUARIO:
          this.manejarNuevoUsuario(ws, mensaje.datos as MensajeNuevoUsuario);
          break;

        case TipoMensaje.CREAR_MUNDO:
          this.manejarCrearMundo(ws, mensaje.datos as MensajeCrearMundo);
          break;

        case TipoMensaje.TOMAR_DECISION:
          this.manejarTomarDecision(ws, mensaje.datos as MensajeTomarDecision);
          break;

        default:
          this.enviarError(ws, `Tipo de mensaje desconocido: ${mensaje.tipo}`);
      }
    } catch (error) {
      this.enviarError(ws, `Error al procesar mensaje: ${error}`);
    }
  }

  /**
   * Maneja la creación de un nuevo usuario
   */
  private manejarNuevoUsuario(ws: any, datos: MensajeNuevoUsuario): void {
    try {
      const usuario = this.app.nuevoUsuario(datos.nombre);
      this.conexiones.set(ws, usuario.id);

      this.enviar(ws, {
        tipo: TipoMensaje.USUARIO_CREADO,
        datos: {
          usuarioId: usuario.id,
          nombre: usuario.nombre
        }
      });
    } catch (error) {
      this.enviarError(ws, `Error al crear usuario: ${error}`);
    }
  }

  /**
   * Maneja la creación de un mundo por un usuario
   */
  private manejarCrearMundo(ws: any, datos: MensajeCrearMundo): void {
    try {
      const { mundoId, mundo } = this.app.usuarioCreaMundo(datos.usuarioId);

      // Cargar archivos si se proporcionaron
      if (datos.archivoMundo) {
        mundo.load(datos.archivoMundo);
      }
      if (datos.archivoCaracteristicas) {
        mundo.loadCaracteristicas(datos.archivoCaracteristicas);
      }

      this.enviar(ws, {
        tipo: TipoMensaje.MUNDO_CREADO,
        datos: {
          mundoId,
          estado: mundo.getEstado(),
          jugadores: mundo.getJugadores()
        }
      });

      // Notificar a todos sobre el nuevo jugador
      this.broadcast({
        tipo: TipoMensaje.JUGADOR_AGREGADO,
        datos: {
          mundoId,
          jugador: mundo.getJugadores()[0]
        }
      });
    } catch (error) {
      this.enviarError(ws, `Error al crear mundo: ${error}`);
    }
  }

  /**
   * Maneja la toma de decisión de un usuario
   */
  private manejarTomarDecision(ws: any, datos: MensajeTomarDecision): void {
    try {
      const usuario = this.app.getUsuario(datos.usuarioId);
      if (!usuario || !usuario.mundoId) {
        throw new Error('Usuario no encontrado o no está en un mundo');
      }

      const mundo = this.app.getMundo(usuario.mundoId);
      if (!mundo) {
        throw new Error('Mundo no encontrado');
      }

      const estadoAnterior = mundo.getEstado();

      this.app.usuarioTomaDecision(datos.usuarioId, datos.personaId, datos.decision);

      this.enviar(ws, {
        tipo: TipoMensaje.DECISION_REGISTRADA,
        datos: {
          usuarioId: datos.usuarioId,
          personaId: datos.personaId,
          decisionId: datos.decision.id
        }
      });

      // Si el estado cambió, notificar a todos
      const estadoNuevo = mundo.getEstado();
      if (estadoAnterior !== estadoNuevo) {
        this.broadcast({
          tipo: TipoMensaje.CAMBIO_ESTADO,
          datos: {
            mundoId: usuario.mundoId,
            estadoAnterior,
            estadoNuevo,
            esperandoDecisiones: mundo.getEsperaDecisiones()
          }
        });
      }
    } catch (error) {
      this.enviarError(ws, `Error al tomar decisión: ${error}`);
    }
  }

  /**
   * Maneja la desconexión de un cliente
   */
  manejarDesconexion(ws: any): void {
    this.conexiones.delete(ws);
  }

  /**
   * Envía un mensaje a un cliente específico
   */
  private enviar(ws: any, mensaje: MensajeWS): void {
    if (ws && typeof ws.send === 'function') {
      ws.send(JSON.stringify(mensaje));
    }
  }

  /**
   * Envía un mensaje de error a un cliente
   */
  private enviarError(ws: any, mensajeError: string): void {
    this.enviar(ws, {
      tipo: TipoMensaje.ERROR,
      datos: { mensaje: mensajeError }
    });
  }

  /**
   * Envía un mensaje a todos los clientes conectados
   */
  private broadcast(mensaje: MensajeWS): void {
    const mensajeStr = JSON.stringify(mensaje);
    for (const [ws] of this.conexiones) {
      if (ws && typeof ws.send === 'function') {
        ws.send(mensajeStr);
      }
    }
  }

  /**
   * Obtiene la instancia de la aplicación (útil para testing)
   */
  getApp(): Aplicacion {
    return this.app;
  }
}
