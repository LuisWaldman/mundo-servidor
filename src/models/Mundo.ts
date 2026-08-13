import { Estado } from '../types/Estado';
import { Decision } from '../types/Decision';
import { Persona } from './Persona';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Representa un jugador en el mundo
 */
export interface Jugador {
  id: string;
  nombre?: string;
  personaId?: string;
}

/**
 * Clase Mundo que gestiona el estado del juego, jugadores y decisiones
 */
export class Mundo {
  private estado: Estado;
  private jugadores: Map<string, Jugador>;
  private personas: Map<string, Persona>;
  private espera_decisiones: string[]; // IDs de jugadores
  private datos: any; // Datos cargados desde archivo

  constructor() {
    this.estado = 'esperando_decisiones';
    this.jugadores = new Map();
    this.personas = new Map();
    this.espera_decisiones = [];
    this.datos = null;
  }

  /**
   * Obtiene el estado actual del mundo
   */
  getEstado(): Estado {
    return this.estado;
  }

  /**
   * Establece el estado del mundo
   */
  setEstado(nuevoEstado: Estado): void {
    this.estado = nuevoEstado;
  }

  /**
   * Agrega un nuevo jugador al mundo
   * @param id - ID único del jugador
   * @param nombre - Nombre opcional del jugador
   * @returns El jugador creado
   */
  agregarJugador(id: string, nombre?: string): Jugador {
    if (this.jugadores.has(id)) {
      throw new Error(`Ya existe un jugador con el ID: ${id}`);
    }

    const jugador: Jugador = {
      id,
      nombre
    };

    this.jugadores.set(id, jugador);
    this.espera_decisiones.push(id);
    
    return jugador;
  }

  /**
   * Obtiene un jugador por su ID
   */
  getJugador(id: string): Jugador | undefined {
    return this.jugadores.get(id);
  }

  /**
   * Obtiene todos los jugadores
   */
  getJugadores(): Jugador[] {
    return Array.from(this.jugadores.values());
  }

  /**
   * Obtiene los IDs de jugadores que esperan decisiones
   */
  getEsperaDecisiones(): string[] {
    return [...this.espera_decisiones];
  }

  /**
   * Vincula una persona con un jugador
   * @param jugadorId - ID del jugador
   * @param personaId - ID de la persona
   * @param persona - Instancia de Persona (opcional, se crea una nueva si no se proporciona)
   */
  vincularPersonaYJugador(jugadorId: string, personaId: string, persona?: Persona): void {
    const jugador = this.jugadores.get(jugadorId);
    
    if (!jugador) {
      throw new Error(`No existe un jugador con el ID: ${jugadorId}`);
    }

    jugador.personaId = personaId;
    
    if (!this.personas.has(personaId)) {
      this.personas.set(personaId, persona || new Persona());
    }
  }

  /**
   * Obtiene una persona por su ID
   */
  getPersona(personaId: string): Persona | undefined {
    return this.personas.get(personaId);
  }

  /**
   * Registra que un jugador ha tomado una decisión
   * @param jugadorId - ID del jugador que toma la decisión
   * @param decision - La decisión tomada
   */
  decisionTomada(jugadorId: string, decision: Decision): void {
    const jugador = this.jugadores.get(jugadorId);
    
    if (!jugador) {
      throw new Error(`No existe un jugador con el ID: ${jugadorId}`);
    }

    // Remover al jugador de la lista de espera
    const index = this.espera_decisiones.indexOf(jugadorId);
    if (index > -1) {
      this.espera_decisiones.splice(index, 1);
    }

    // Si no hay más jugadores esperando, cambiar estado
    if (this.espera_decisiones.length === 0 && this.estado === 'esperando_decisiones') {
      this.estado = 'procesando';
    }
  }

  /**
   * Carga datos del mundo desde un archivo JSON
   * @param nombreArchivo - Ruta al archivo JSON
   */
  load(nombreArchivo: string): void {
    try {
      const rutaCompleta = path.resolve(nombreArchivo);
      const contenido = fs.readFileSync(rutaCompleta, 'utf-8');
      this.datos = JSON.parse(contenido);
    } catch (error) {
      throw new Error(`Error al cargar el archivo ${nombreArchivo}: ${error}`);
    }
  }

  /**
   * Carga características desde un archivo JSON y las aplica a las personas
   * @param nombreArchivo - Ruta al archivo JSON con características
   */
  loadCaracteristicas(nombreArchivo: string): void {
    try {
      const rutaCompleta = path.resolve(nombreArchivo);
      const contenido = fs.readFileSync(rutaCompleta, 'utf-8');
      const caracteristicas = JSON.parse(contenido);

      // Espera un formato: { "personaId": { "caracteristica": "valor", ... }, ... }
      if (typeof caracteristicas === 'object' && caracteristicas !== null) {
        for (const [personaId, props] of Object.entries(caracteristicas)) {
          let persona = this.personas.get(personaId);
          
          if (!persona) {
            persona = new Persona();
            this.personas.set(personaId, persona);
          }

          if (typeof props === 'object' && props !== null) {
            for (const [tipo, valor] of Object.entries(props)) {
              persona.setCaracteristica(tipo, String(valor));
            }
          }
        }
      }
    } catch (error) {
      throw new Error(`Error al cargar características desde ${nombreArchivo}: ${error}`);
    }
  }

  /**
   * Obtiene los datos cargados
   */
  getDatos(): any {
    return this.datos;
  }

  /**
   * Corre la simulación (método stub - se implementará después)
   */
  correr(): void {
    // TODO: Implementar lógica de simulación
    // - Simular hasta fecha límite o esperar decisiones
    // - Cambiar estado según sea necesario
    throw new Error('Método correr() no implementado aún');
  }
}
