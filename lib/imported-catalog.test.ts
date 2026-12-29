import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validateCatalog, type Entry } from './catalog';
import { answer, createRun, seenSteps } from './game';

describe('catálogo importado', () => {
  it('sortea 20 preguntas por nivel desde todas las fichas activas sin repetir bases', () => {
    const entries = JSON.parse(readFileSync('content/questions.json', 'utf8')) as Entry[];
    expect(() => validateCatalog(entries)).not.toThrow();
    expect(entries).toHaveLength(272);
    expect(entries.filter(entry => entry.status === 'active')).toHaveLength(268);
    expect(entries.filter(entry => entry.status === 'draft')).toHaveLength(4);
    expect([46, 82, 62, 47, 35]).toEqual([1, 2, 3, 4, 5].map(level => entries.filter(entry => entry.difficulty === level).length));
    const active = entries.filter(entry => entry.status === 'active');
    const run = createRun(() => 0.5, active);
    expect(run.steps).toHaveLength(100);
    expect(new Set(run.steps.map(step => step.id)).size).toBe(100);
    expect(new Set(run.steps.map(step => {
      const question = active.find(entry => entry.id === step.id)!;
      return question.baseId || question.id;
    })).size).toBe(100);
    expect([1, 2, 3, 4, 5]).toEqual([0, 20, 40, 60, 80].map(index => entries.find(entry => entry.id === run.steps[index].id)?.difficulty));
  });

  it('evita repetir la pregunta vista al empezar otra racha tras fallar', () => {
    const entries = JSON.parse(readFileSync('content/questions.json', 'utf8')) as Entry[];
    const active = entries.filter(entry => entry.status === 'active');
    const first = createRun(() => 0.5, active);
    answer(first, '__respuesta_incorrecta__', 'fallo', 1);
    expect(first.finished).toBe(true);
    const second = createRun(() => 0.5, active, [seenSteps(first.steps, first.index + 1)]);
    expect(second.steps.map(step => step.id)).not.toContain(first.steps[0].id);
    expect(second.id).not.toBe(first.id);
  });

  it('prioriza preguntas no vistas sin alterar los cinco bloques ni repetir bases', () => {
    const active = (JSON.parse(readFileSync('content/questions.json', 'utf8')) as Entry[]).filter(entry => entry.status === 'active');
    const first = createRun(() => 0.5, active);
    const second = createRun(() => 0.5, active, [seenSteps(first.steps, 100)]);
    for (let block = 0; block < 5; block++) {
      const a = new Set(first.steps.slice(block * 20, block * 20 + 20).map(step => step.id));
      const b = second.steps.slice(block * 20, block * 20 + 20).map(step => step.id);
      const overlap = b.filter(id => a.has(id)).length;
      expect(overlap).toBe(block === 4 ? 5 : 0);
    }
    expect(new Set(second.steps.map(step => step.id)).size).toBe(100);
  });

  it('mantiene las opciones coherentes y no muestra pistas genéricas ni respuestas', () => {
    const entries = JSON.parse(readFileSync('content/questions.json', 'utf8')) as Entry[];
    const active = entries.filter(entry => entry.status === 'active');
    for (const entry of active) {
      const variant = entry.variants[0];
      expect(variant.hint).toBeTruthy();
      expect(variant.hint.toLocaleLowerCase('es')).not.toContain(variant.answer.toLocaleLowerCase('es'));
      if (entry.mode === 'choice') {
        expect(variant.options).toHaveLength(4);
        expect(new Set(variant.options!.map(option => option.toLocaleLowerCase('es'))).size).toBe(4);
        expect(variant.options).toContain(variant.answer);
        expect(variant.options!.some(option => option === 'Una señal de tránsito' || option === 'Un instrumento musical')).toBe(false);
      }
    }
  });
});
