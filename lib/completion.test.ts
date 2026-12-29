import { describe, expect, it } from 'vitest';
import { completedResponse } from './completion';

describe('respuestas integradas en la pregunta', () => {
  it('reconstruye una palabra entre comillas sin incluir las comillas', () => {
    expect(completedResponse('word', 'Completá la palabra: «Tua_is»', 'n')).toBe('Tuanis');
  });

  it('envía solo el término que falta en una frase', () => {
    expect(completedResponse('phrase', 'Completá la expresión: «Deme un _____»', 'toque')).toBe('toque');
  });
});
