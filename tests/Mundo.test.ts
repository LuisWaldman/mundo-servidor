import { Mundo } from '../src/models/Mundo';
import { Persona } from '../src/models/Persona';
import { Decision } from '../src/types/Decision';
import * as fs from 'fs';
import * as path from 'path';

describe('Mundo', () => {
  let mundo: Mundo;

  beforeEach(() => {
    mundo = new Mundo();
  });

  describe('Constructor y estado inicial', () => {
    test('debe inicializar con estado esperando_decisiones', () => {
      expect(mundo.getEstado()).toBe('esperando_decisiones');
    });

    test('debe inicializar sin jugadores', () => {
      expect(mundo.getJugadores()).toEqual([]);
    });

    test('debe inicializar sin jugadores esperando decisiones', () => {
      expect(mundo.getEsperaDecisiones()).toEqual([]);
    });
  });

  describe('Estado del mundo', () => {
    test('debe permitir cambiar el estado', () => {
      mundo.setEstado('procesando');
      expect(mundo.getEstado()).toBe('procesando');
      
      mundo.setEstado('terminado');
      expect(mundo.getEstado()).toBe('terminado');
    });
  });

  describe('agregarJugador', () => {
    test('debe agregar un jugador con ID', () => {
      const jugador = mundo.agregarJugador('jugador1');
      
      expect(jugador.id).toBe('jugador1');
      expect(jugador.nombre).toBeUndefined();
      expect(mundo.getJugadores()).toHaveLength(1);
    });

    test('debe agregar un jugador con ID y nombre', () => {
      const jugador = mundo.agregarJugador('jugador1', 'Alice');
      
      expect(jugador.id).toBe('jugador1');
      expect(jugador.nombre).toBe('Alice');
    });

    test('debe agregar el jugador a la lista de espera de decisiones', () => {
      mundo.agregarJugador('jugador1');
      expect(mundo.getEsperaDecisiones()).toContain('jugador1');
    });

    test('debe lanzar error si el ID ya existe', () => {
      mundo.agregarJugador('jugador1');
      
      expect(() => {
        mundo.agregarJugador('jugador1');
      }).toThrow('Ya existe un jugador con el ID: jugador1');
    });

    test('debe permitir agregar múltiples jugadores', () => {
      mundo.agregarJugador('jugador1', 'Alice');
      mundo.agregarJugador('jugador2', 'Bob');
      mundo.agregarJugador('jugador3', 'Charlie');
      
      expect(mundo.getJugadores()).toHaveLength(3);
      expect(mundo.getEsperaDecisiones()).toHaveLength(3);
    });
  });

  describe('getJugador', () => {
    test('debe retornar un jugador por ID', () => {
      mundo.agregarJugador('jugador1', 'Alice');
      const jugador = mundo.getJugador('jugador1');
      
      expect(jugador).toBeDefined();
      expect(jugador?.nombre).toBe('Alice');
    });

    test('debe retornar undefined para ID inexistente', () => {
      expect(mundo.getJugador('inexistente')).toBeUndefined();
    });
  });

  describe('vincularPersonaYJugador', () => {
    beforeEach(() => {
      mundo.agregarJugador('jugador1');
    });

    test('debe vincular una persona nueva a un jugador', () => {
      mundo.vincularPersonaYJugador('jugador1', 'persona1');
      
      const jugador = mundo.getJugador('jugador1');
      expect(jugador?.personaId).toBe('persona1');
      expect(mundo.getPersona('persona1')).toBeInstanceOf(Persona);
    });

    test('debe vincular una persona existente a un jugador', () => {
      const persona = new Persona();
      persona.setCaracteristica('fuerza', '100');
      
      mundo.vincularPersonaYJugador('jugador1', 'persona1', persona);
      
      const personaObtenida = mundo.getPersona('persona1');
      expect(personaObtenida?.getCaracteristica('fuerza')).toBe('100');
    });

    test('debe lanzar error si el jugador no existe', () => {
      expect(() => {
        mundo.vincularPersonaYJugador('inexistente', 'persona1');
      }).toThrow('No existe un jugador con el ID: inexistente');
    });

    test('no debe duplicar personas si ya existe el ID', () => {
      const persona1 = new Persona();
      persona1.setCaracteristica('fuerza', '100');
      
      mundo.vincularPersonaYJugador('jugador1', 'persona1', persona1);
      mundo.agregarJugador('jugador2');
      mundo.vincularPersonaYJugador('jugador2', 'persona1');
      
      // Debe mantener la primera persona
      expect(mundo.getPersona('persona1')?.getCaracteristica('fuerza')).toBe('100');
    });
  });

  describe('decisionTomada', () => {
    let decision: Decision;

    beforeEach(() => {
      mundo.agregarJugador('jugador1');
      decision = {
        id: 'decision1',
        preguntas: [],
        respuestas: []
      };
    });

    test('debe remover al jugador de la lista de espera', () => {
      expect(mundo.getEsperaDecisiones()).toContain('jugador1');
      
      mundo.decisionTomada('jugador1', decision);
      
      expect(mundo.getEsperaDecisiones()).not.toContain('jugador1');
    });

    test('debe cambiar estado a procesando si no quedan jugadores esperando', () => {
      mundo.decisionTomada('jugador1', decision);
      expect(mundo.getEstado()).toBe('procesando');
    });

    test('no debe cambiar estado si aún hay jugadores esperando', () => {
      mundo.agregarJugador('jugador2');
      mundo.decisionTomada('jugador1', decision);
      
      expect(mundo.getEstado()).toBe('esperando_decisiones');
      expect(mundo.getEsperaDecisiones()).toContain('jugador2');
    });

    test('debe lanzar error si el jugador no existe', () => {
      expect(() => {
        mundo.decisionTomada('inexistente', decision);
      }).toThrow('No existe un jugador con el ID: inexistente');
    });

    test('debe manejar múltiples decisiones secuenciales', () => {
      mundo.agregarJugador('jugador2');
      mundo.agregarJugador('jugador3');
      
      mundo.decisionTomada('jugador1', decision);
      expect(mundo.getEstado()).toBe('esperando_decisiones');
      
      mundo.decisionTomada('jugador2', decision);
      expect(mundo.getEstado()).toBe('esperando_decisiones');
      
      mundo.decisionTomada('jugador3', decision);
      expect(mundo.getEstado()).toBe('procesando');
    });
  });

  describe('load', () => {
    const testDataPath = path.join(__dirname, 'test-mundo.json');
    const testData = { nombre: 'MundoTest', version: 1 };

    beforeAll(() => {
      fs.writeFileSync(testDataPath, JSON.stringify(testData));
    });

    afterAll(() => {
      if (fs.existsSync(testDataPath)) {
        fs.unlinkSync(testDataPath);
      }
    });

    test('debe cargar datos desde un archivo JSON', () => {
      mundo.load(testDataPath);
      expect(mundo.getDatos()).toEqual(testData);
    });

    test('debe lanzar error si el archivo no existe', () => {
      expect(() => {
        mundo.load('archivo-inexistente.json');
      }).toThrow(/Error al cargar el archivo/);
    });

    test('debe lanzar error si el JSON es inválido', () => {
      const invalidPath = path.join(__dirname, 'invalid.json');
      fs.writeFileSync(invalidPath, 'invalid json');
      
      expect(() => {
        mundo.load(invalidPath);
      }).toThrow(/Error al cargar el archivo/);
      
      fs.unlinkSync(invalidPath);
    });
  });

  describe('loadCaracteristicas', () => {
    const testCaracteristicasPath = path.join(__dirname, 'test-caracteristicas.json');
    const testCaracteristicas = {
      persona1: {
        fuerza: '100',
        inteligencia: '85'
      },
      persona2: {
        velocidad: '50',
        resistencia: '75'
      }
    };

    beforeAll(() => {
      fs.writeFileSync(testCaracteristicasPath, JSON.stringify(testCaracteristicas));
    });

    afterAll(() => {
      if (fs.existsSync(testCaracteristicasPath)) {
        fs.unlinkSync(testCaracteristicasPath);
      }
    });

    test('debe cargar características desde un archivo JSON', () => {
      mundo.loadCaracteristicas(testCaracteristicasPath);
      
      const persona1 = mundo.getPersona('persona1');
      expect(persona1?.getCaracteristica('fuerza')).toBe('100');
      expect(persona1?.getCaracteristica('inteligencia')).toBe('85');
      
      const persona2 = mundo.getPersona('persona2');
      expect(persona2?.getCaracteristica('velocidad')).toBe('50');
      expect(persona2?.getCaracteristica('resistencia')).toBe('75');
    });

    test('debe crear personas si no existen', () => {
      mundo.loadCaracteristicas(testCaracteristicasPath);
      
      expect(mundo.getPersona('persona1')).toBeInstanceOf(Persona);
      expect(mundo.getPersona('persona2')).toBeInstanceOf(Persona);
    });

    test('debe agregar características a personas existentes', () => {
      mundo.agregarJugador('jugador1'); // Agregar el jugador primero
      const persona = new Persona();
      persona.setCaracteristica('vida', '200');
      mundo.vincularPersonaYJugador('jugador1', 'persona1', persona);
      
      mundo.loadCaracteristicas(testCaracteristicasPath);
      
      const personaObtenida = mundo.getPersona('persona1');
      expect(personaObtenida?.getCaracteristica('vida')).toBe('200');
      expect(personaObtenida?.getCaracteristica('fuerza')).toBe('100');
    });

    test('debe lanzar error si el archivo no existe', () => {
      expect(() => {
        mundo.loadCaracteristicas('archivo-inexistente.json');
      }).toThrow(/Error al cargar características/);
    });
  });

  describe('correr', () => {
    test('debe lanzar error indicando que no está implementado', () => {
      expect(() => {
        mundo.correr();
      }).toThrow('Método correr() no implementado aún');
    });
  });
});
