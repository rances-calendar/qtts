import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contextForQuestion, displayHint, displayPrompt } from './question-context';
import type { Question } from './game';

describe('contexto de preguntas', () => {
  it('acompaña todas las preguntas activas sin repetir la pista ni revelar literalmente la respuesta', () => {
    const entries = JSON.parse(readFileSync('content/questions.json', 'utf8')) as (Question & { status: string })[];
    for (const question of entries.filter(item => item.status === 'active')) {
      for (const variant of question.variants) {
        const context = contextForQuestion(question, variant);
        expect(context.length).toBeGreaterThan(15);
        expect(context).not.toBe(variant.hint);
        expect(context).not.toMatch(/^(En este juego|En este contexto|En esta pregunta|Una referencia útil)/i);
        expect(displayHint(question, variant)).not.toMatch(/^En este contexto/i);
        expect(displayPrompt(variant.prompt)).not.toMatch(/^En este juego/i);
        const plain = (text: string) => text.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (plain(variant.answer).length >= 4) expect(plain(context)).not.toContain(plain(variant.answer));
      }
    }
  });
  it('da una referencia coherente para faja sin restar puntos', () => {
    const entries = JSON.parse(readFileSync('content/questions.json', 'utf8')) as Question[];
    const question = entries.find(item => item.id === 'xl-099')!;
    expect(contextForQuestion(question, question.variants[0])).toBe('Se usa para sujetar el pantalón a la cintura.');
    expect(displayHint(question, question.variants[0])).toBe('También se le llama cinturón.');
  });
});
