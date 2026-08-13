import { v4 as uuidv4 } from 'uuid';
import { Mundo } from './Mundo';
import { Decision } from '../types/Decision';

/**
 * Representa un usuario conectado a la aplicación
 */
export interface Usuario {
  id: string;
  nombre?: string;
  mundoId?: string;
}

/**
 * Clase Aplicación que orquesta usuarios, mundos y decisiones
 */
export class Aplicacion {
  private usuarios: Map<string, Usuario>;
  private mundos: Map<string, Mundo>;

  constructor() {
    this.usuarios = new Map();
    this.mundos = new Map();
  }

  /**
   * Registra un nuevo usuario en el sistema
   * @param nombre - Nombre opcional del usuario
   * @returns El usuario creado con su ID único
   */
  nuevoUsuario(nombre?: string): Usuario {
    const usuario: Usuario = {
      id: uuidv4(),
      nombre
    };

    this.usuarios.set(usuario.id, usuario);
    return usuario;
  }

  /**
   * Obtiene un usuario por su ID
   */
  getUsuario(id: string): Usuario | undefined {
    return this.usuarios.get(id);
  }

  /**
   * Permite a un usuario crear un nuevo mundo
   * @param usuarioId - ID del usuario que crea el mundo
   * @returns El mundo creado y su ID
   */
  usuarioCreaMundo(usuarioId: string): { mundoId: string; mundo: Mundo } {
    const usuario = this.usuarios.get(usuarioId);
    
    if (!usuario) {
      throw new Error(`Usuario no encontrado: ${usuarioId}`);
    }

    const mundoId = uuidv4();
    const mundo = new Mundo();
    
    this.mundos.set(mundoId, mundo);
    usuario.mundoId = mundoId;

    // El usuario automáticamente se convierte en jugador
    mundo.agregarJugador(usuarioId, usuario.nombre);

    return { mundoId, mundo };
  }

  /**
   * Obtiene un mundo por su ID
   */
  getMundo(mundoId: string): Mundo | undefined {
    return this.mundos.get(mundoId);
  }

  /**
   * Permite a un usuario tomar una decisión en un mundo
   * @param usuarioId - ID del usuario que toma la decisión
   * @param personaId - ID de la persona para la cual se toma la decisión
   * @param decision - La decisión a tomar
   */
  usuarioTomaDecision(usuarioId: string, personaId: string, decision: Decision): void {
    const usuario = this.usuarios.get(usuarioId);
    
    if (!usuario) {
      throw new Error(`Usuario no encontrado: ${usuarioId}`);
    }

    if (!usuario.mundoId) {
      throw new Error(`El usuario ${usuarioId} no está en ningún mundo`);
    }

    const mundo = this.mundos.get(usuario.mundoId);
    
    if (!mundo) {
      throw new Error(`Mundo no encontrado: ${usuario.mundoId}`);
    }

    // Verificar que el usuario es un jugador en este mundo
    const jugador = mundo.getJugador(usuarioId);
    if (!jugador) {
      throw new Error(`El usuario ${usuarioId} no es un jugador en el mundo ${usuario.mundoId}`);
    }

    // Procesar la decisión en el mundo
    mundo.decisionTomada(usuarioId, decision);

    // Aplicar las respuestas a la persona (si existe y tiene características numéricas)
    const persona = mundo.getPersona(personaId);
    if (persona && decision.respuestas) {
      for (const respuesta of decision.respuestas) {
        // Intentar sumar valores numéricos a características
        if (typeof respuesta.valor === 'number' || !isNaN(Number(respuesta.valor))) {
          try {
            persona.sumarCaracteristica(respuesta.preguntaId, respuesta.valor);
          } catch (error) {
            // Si no se puede sumar, simplemente ignorar (podría ser texto)
          }
        }
      }
    }
  }

  /**
   * Obtiene todos los usuarios
   */
  getUsuarios(): Usuario[] {
    return Array.from(this.usuarios.values());
  }

  /**
   * Obtiene todos los mundos
   */
  getMundos(): Mundo[] {
    return Array.from(this.mundos.values());
  }
}
