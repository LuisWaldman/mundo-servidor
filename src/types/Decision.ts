/**
 * Tipos de preguntas que pueden formar parte de una decisión
 */
export type TipoPregunta = 
  | 'texto_corto' 
  | 'texto_largo' 
  | 'numero_entero' 
  | 'decimal' 
  | 'valores_definidos';

/**
 * Representa una pregunta dentro de una decisión
 */
export interface Pregunta {
  id: string;
  texto: string;
  tipo: TipoPregunta;
  obligatoria: boolean;
  valoresDefinidos?: string[]; // Solo para tipo 'valores_definidos'
}

/**
 * Representa la respuesta a una pregunta
 */
export interface Respuesta {
  preguntaId: string;
  valor: string | number;
}

/**
 * Representa una decisión completa con preguntas y respuestas
 */
export interface Decision {
  id: string;
  preguntas: Pregunta[];
  respuestas: Respuesta[];
}
