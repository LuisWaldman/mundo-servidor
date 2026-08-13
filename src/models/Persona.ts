/**
 * Clase Persona que gestiona características con valores string
 * y permite sumar valores decimales a las características existentes
 */
export class Persona {
  private caracteristicas: Record<string, string>;

  constructor() {
    this.caracteristicas = {};
  }

  /**
   * Obtiene todas las características
   */
  getCaracteristicas(): Record<string, string> {
    return { ...this.caracteristicas };
  }

  /**
   * Obtiene el valor de una característica específica
   */
  getCaracteristica(tipo: string): string | undefined {
    return this.caracteristicas[tipo];
  }

  /**
   * Establece una característica con un valor
   */
  setCaracteristica(tipo: string, valor: string): void {
    this.caracteristicas[tipo] = valor;
  }

  /**
   * Suma un valor decimal a una característica existente.
   * Si la característica no existe, la inicializa con el valor.
   * Tanto el valor actual como el nuevo se convierten a decimal antes de sumar.
   * 
   * @param caracteristica - El tipo de característica a modificar
   * @param valor - El valor decimal a sumar (puede ser string o number)
   * @throws Error si los valores no son convertibles a número
   */
  sumarCaracteristica(caracteristica: string, valor: string | number): void {
    const valorNumerico = typeof valor === 'string' ? parseFloat(valor) : valor;
    
    if (isNaN(valorNumerico)) {
      throw new Error(`El valor "${valor}" no es un número válido`);
    }

    if (this.caracteristicas[caracteristica] === undefined) {
      // Si no existe, inicializar con el valor
      this.caracteristicas[caracteristica] = valorNumerico.toString();
    } else {
      // Si existe, convertir el valor actual a número y sumar
      const valorActual = parseFloat(this.caracteristicas[caracteristica]);
      
      if (isNaN(valorActual)) {
        throw new Error(`El valor actual "${this.caracteristicas[caracteristica]}" no es un número válido`);
      }
      
      const nuevoValor = valorActual + valorNumerico;
      this.caracteristicas[caracteristica] = nuevoValor.toString();
    }
  }
}
