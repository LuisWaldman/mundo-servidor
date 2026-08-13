import { Aplicacion } from '../src/models/Aplicacion';
import { Decision } from '../src/types/Decision';

describe('Aplicacion', () => {
  let app: Aplicacion;

  beforeEach(() => {
    app = new Aplicacion();
  });

  describe('nuevoUsuario', () => {
    test('debe crear un usuario con ID generado', () => {
      const usuario = app.nuevoUsuario();
      
      expect(usuario.id).toBeDefined();
      expect(usuario.id).toHaveLength(36); // UUID v4
      expect(usuario.nombre).toBeUndefined();
    });

    test('debe crear un usuario con nombre', () => {
      const usuario = app.nuevoUsuario('Alice');
      
      expect(usuario.id).toBeDefined();
      expect(usuario.nombre).toBe('Alice');
    });

    test('debe crear usuarios con IDs únicos', () => {
      const usuario1 = app.nuevoUsuario('Alice');
      const usuario2 = app.nuevoUsuario('Bob');
      
      expect(usuario1.id).not.toBe(usuario2.id);
    });

    test('debe agregar el usuario a la lista', () => {
      const usuario = app.nuevoUsuario('Alice');
      
      expect(app.getUsuarios()).toHaveLength(1);
      expect(app.getUsuario(usuario.id)).toEqual(usuario);
    });
  });

  describe('getUsuario', () => {
    test('debe retornar un usuario por ID', () => {
      const usuario = app.nuevoUsuario('Alice');
      const usuarioObtenido = app.getUsuario(usuario.id);
      
      expect(usuarioObtenido).toEqual(usuario);
    });

    test('debe retornar undefined para ID inexistente', () => {
      expect(app.getUsuario('inexistente')).toBeUndefined();
    });
  });

  describe('usuarioCreaMundo', () => {
    test('debe crear un mundo para un usuario existente', () => {
      const usuario = app.nuevoUsuario('Alice');
      const { mundoId, mundo } = app.usuarioCreaMundo(usuario.id);
      
      expect(mundoId).toBeDefined();
      expect(mundoId).toHaveLength(36); // UUID v4
      expect(mundo).toBeDefined();
      expect(mundo.getEstado()).toBe('esperando_decisiones');
    });

    test('debe vincular el mundo al usuario', () => {
      const usuario = app.nuevoUsuario('Alice');
      const { mundoId } = app.usuarioCreaMundo(usuario.id);
      
      const usuarioActualizado = app.getUsuario(usuario.id);
      expect(usuarioActualizado?.mundoId).toBe(mundoId);
    });

    test('debe agregar automáticamente al usuario como jugador', () => {
      const usuario = app.nuevoUsuario('Alice');
      const { mundo } = app.usuarioCreaMundo(usuario.id);
      
      const jugadores = mundo.getJugadores();
      expect(jugadores).toHaveLength(1);
      expect(jugadores[0].id).toBe(usuario.id);
      expect(jugadores[0].nombre).toBe('Alice');
    });

    test('debe agregar el mundo a la lista de mundos', () => {
      const usuario = app.nuevoUsuario('Alice');
      const { mundoId } = app.usuarioCreaMundo(usuario.id);
      
      expect(app.getMundos()).toHaveLength(1);
      expect(app.getMundo(mundoId)).toBeDefined();
    });

    test('debe lanzar error si el usuario no existe', () => {
      expect(() => {
        app.usuarioCreaMundo('inexistente');
      }).toThrow('Usuario no encontrado: inexistente');
    });
  });

  describe('getMundo', () => {
    test('debe retornar un mundo por ID', () => {
      const usuario = app.nuevoUsuario('Alice');
      const { mundoId, mundo } = app.usuarioCreaMundo(usuario.id);
      
      expect(app.getMundo(mundoId)).toBe(mundo);
    });

    test('debe retornar undefined para ID inexistente', () => {
      expect(app.getMundo('inexistente')).toBeUndefined();
    });
  });

  describe('usuarioTomaDecision', () => {
    let usuario: any;
    let mundoId: string;
    let decision: Decision;

    beforeEach(() => {
      usuario = app.nuevoUsuario('Alice');
      const resultado = app.usuarioCreaMundo(usuario.id);
      mundoId = resultado.mundoId;
      
      decision = {
        id: 'decision1',
        preguntas: [
          {
            id: 'pregunta1',
            texto: '¿Cuánta fuerza?',
            tipo: 'numero_entero',
            obligatoria: true
          }
        ],
        respuestas: [
          {
            preguntaId: 'pregunta1',
            valor: 50
          }
        ]
      };
    });

    test('debe permitir que un usuario tome una decisión', () => {
      const mundo = app.getMundo(mundoId)!;
      mundo.vincularPersonaYJugador(usuario.id, 'persona1');
      
      expect(() => {
        app.usuarioTomaDecision(usuario.id, 'persona1', decision);
      }).not.toThrow();
    });

    test('debe registrar la decisión en el mundo', () => {
      const mundo = app.getMundo(mundoId)!;
      mundo.vincularPersonaYJugador(usuario.id, 'persona1');
      
      app.usuarioTomaDecision(usuario.id, 'persona1', decision);
      
      expect(mundo.getEsperaDecisiones()).not.toContain(usuario.id);
    });

    test('debe aplicar respuestas numéricas a las características de la persona', () => {
      const mundo = app.getMundo(mundoId)!;
      mundo.vincularPersonaYJugador(usuario.id, 'persona1');
      
      const persona = mundo.getPersona('persona1')!;
      persona.setCaracteristica('pregunta1', '100');
      
      app.usuarioTomaDecision(usuario.id, 'persona1', decision);
      
      expect(persona.getCaracteristica('pregunta1')).toBe('150');
    });

    test('debe manejar respuestas con valores string numéricos', () => {
      const mundo = app.getMundo(mundoId)!;
      mundo.vincularPersonaYJugador(usuario.id, 'persona1');
      
      const persona = mundo.getPersona('persona1')!;
      persona.setCaracteristica('pregunta1', '100');
      
      decision.respuestas[0].valor = '25.5';
      app.usuarioTomaDecision(usuario.id, 'persona1', decision);
      
      expect(persona.getCaracteristica('pregunta1')).toBe('125.5');
    });

    test('debe ignorar respuestas no numéricas sin lanzar error', () => {
      const mundo = app.getMundo(mundoId)!;
      mundo.vincularPersonaYJugador(usuario.id, 'persona1');
      
      decision.respuestas[0].valor = 'texto no numérico';
      
      expect(() => {
        app.usuarioTomaDecision(usuario.id, 'persona1', decision);
      }).not.toThrow();
    });

    test('debe lanzar error si el usuario no existe', () => {
      expect(() => {
        app.usuarioTomaDecision('inexistente', 'persona1', decision);
      }).toThrow('Usuario no encontrado: inexistente');
    });

    test('debe lanzar error si el usuario no está en ningún mundo', () => {
      const usuarioSinMundo = app.nuevoUsuario('Bob');
      
      expect(() => {
        app.usuarioTomaDecision(usuarioSinMundo.id, 'persona1', decision);
      }).toThrow(`El usuario ${usuarioSinMundo.id} no está en ningún mundo`);
    });

    test('debe lanzar error si el mundo no existe', () => {
      usuario.mundoId = 'mundo-inexistente';
      
      expect(() => {
        app.usuarioTomaDecision(usuario.id, 'persona1', decision);
      }).toThrow('Mundo no encontrado: mundo-inexistente');
    });

    test('debe lanzar error si el usuario no es jugador en el mundo', () => {
      const usuario2 = app.nuevoUsuario('Bob');
      usuario2.mundoId = mundoId; // Forzar vinculación incorrecta
      
      expect(() => {
        app.usuarioTomaDecision(usuario2.id, 'persona1', decision);
      }).toThrow(`El usuario ${usuario2.id} no es un jugador en el mundo ${mundoId}`);
    });
  });

  describe('getUsuarios y getMundos', () => {
    test('debe retornar todos los usuarios', () => {
      app.nuevoUsuario('Alice');
      app.nuevoUsuario('Bob');
      app.nuevoUsuario('Charlie');
      
      expect(app.getUsuarios()).toHaveLength(3);
    });

    test('debe retornar todos los mundos', () => {
      const usuario1 = app.nuevoUsuario('Alice');
      const usuario2 = app.nuevoUsuario('Bob');
      
      app.usuarioCreaMundo(usuario1.id);
      app.usuarioCreaMundo(usuario2.id);
      
      expect(app.getMundos()).toHaveLength(2);
    });
  });

  describe('Flujo completo de integración', () => {
    test('debe manejar el flujo completo: crear usuario, crear mundo, tomar decisión', () => {
      // Crear usuario
      const usuario = app.nuevoUsuario('Alice');
      expect(usuario).toBeDefined();
      
      // Usuario crea mundo
      const { mundoId, mundo } = app.usuarioCreaMundo(usuario.id);
      expect(mundoId).toBeDefined();
      expect(mundo.getJugadores()).toHaveLength(1);
      
      // Vincular persona
      mundo.vincularPersonaYJugador(usuario.id, 'persona1');
      const persona = mundo.getPersona('persona1')!;
      persona.setCaracteristica('vida', '100');
      persona.setCaracteristica('fuerza', '50');
      
      // Usuario toma decisión
      const decision: Decision = {
        id: 'decision1',
        preguntas: [
          { id: 'vida', texto: 'Vida extra', tipo: 'numero_entero', obligatoria: true },
          { id: 'fuerza', texto: 'Fuerza extra', tipo: 'decimal', obligatoria: true }
        ],
        respuestas: [
          { preguntaId: 'vida', valor: 20 },
          { preguntaId: 'fuerza', valor: 15.5 }
        ]
      };
      
      app.usuarioTomaDecision(usuario.id, 'persona1', decision);
      
      // Verificar resultados
      expect(persona.getCaracteristica('vida')).toBe('120');
      expect(persona.getCaracteristica('fuerza')).toBe('65.5');
      expect(mundo.getEstado()).toBe('procesando');
    });
  });
});
