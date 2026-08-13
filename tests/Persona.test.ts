import { Persona } from '../src/models/Persona';

describe('Persona', () => {
  let persona: Persona;

  beforeEach(() => {
    persona = new Persona();
  });

  describe('Constructor y getters', () => {
    test('debe crear una persona con características vacías', () => {
      expect(persona.getCaracteristicas()).toEqual({});
    });

    test('debe retornar undefined para característica inexistente', () => {
      expect(persona.getCaracteristica('fuerza')).toBeUndefined();
    });
  });

  describe('setCaracteristica', () => {
    test('debe establecer una característica', () => {
      persona.setCaracteristica('fuerza', '100');
      expect(persona.getCaracteristica('fuerza')).toBe('100');
    });

    test('debe sobrescribir una característica existente', () => {
      persona.setCaracteristica('fuerza', '100');
      persona.setCaracteristica('fuerza', '150');
      expect(persona.getCaracteristica('fuerza')).toBe('150');
    });

    test('debe manejar múltiples características', () => {
      persona.setCaracteristica('fuerza', '100');
      persona.setCaracteristica('inteligencia', '85');
      persona.setCaracteristica('destreza', '70');

      const caracteristicas = persona.getCaracteristicas();
      expect(caracteristicas).toEqual({
        fuerza: '100',
        inteligencia: '85',
        destreza: '70'
      });
    });
  });

  describe('sumarCaracteristica', () => {
    test('debe inicializar una característica si no existe', () => {
      persona.sumarCaracteristica('fuerza', 100);
      expect(persona.getCaracteristica('fuerza')).toBe('100');
    });

    test('debe sumar valores enteros', () => {
      persona.setCaracteristica('fuerza', '100');
      persona.sumarCaracteristica('fuerza', 50);
      expect(persona.getCaracteristica('fuerza')).toBe('150');
    });

    test('debe sumar valores decimales', () => {
      persona.setCaracteristica('velocidad', '10.5');
      persona.sumarCaracteristica('velocidad', 5.3);
      expect(persona.getCaracteristica('velocidad')).toBe('15.8');
    });

    test('debe sumar valores string a valores numéricos', () => {
      persona.setCaracteristica('fuerza', '100');
      persona.sumarCaracteristica('fuerza', '25.5');
      expect(persona.getCaracteristica('fuerza')).toBe('125.5');
    });

    test('debe convertir string numérico y sumar correctamente', () => {
      persona.setCaracteristica('vida', '100');
      persona.sumarCaracteristica('vida', '50');
      expect(persona.getCaracteristica('vida')).toBe('150');
    });

    test('debe manejar números negativos (restar)', () => {
      persona.setCaracteristica('vida', '100');
      persona.sumarCaracteristica('vida', -20);
      expect(persona.getCaracteristica('vida')).toBe('80');
    });

    test('debe lanzar error si el valor nuevo no es numérico', () => {
      expect(() => {
        persona.sumarCaracteristica('fuerza', 'abc');
      }).toThrow('El valor "abc" no es un número válido');
    });

    test('debe lanzar error si el valor actual no es numérico', () => {
      persona.setCaracteristica('fuerza', 'fuerte');
      expect(() => {
        persona.sumarCaracteristica('fuerza', 10);
      }).toThrow('El valor actual "fuerte" no es un número válido');
    });

    test('debe manejar decimales con precisión', () => {
      persona.setCaracteristica('precio', '10.1');
      persona.sumarCaracteristica('precio', 0.2);
      // Nota: Puede haber pequeños errores de precisión en punto flotante
      const valor = parseFloat(persona.getCaracteristica('precio')!);
      expect(valor).toBeCloseTo(10.3, 10);
    });
  });

  describe('getCaracteristicas', () => {
    test('debe retornar una copia de las características', () => {
      persona.setCaracteristica('fuerza', '100');
      const caracteristicas = persona.getCaracteristicas();
      
      // Modificar la copia no debe afectar el original
      caracteristicas.fuerza = '200';
      expect(persona.getCaracteristica('fuerza')).toBe('100');
    });
  });
});
