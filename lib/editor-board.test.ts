import { describe, expect, it } from 'vitest';
import { moveQuestionToLevel } from './editor-board';

describe('mover preguntas entre niveles', () => {
  it('actualiza solo la pregunta arrastrada y conserva sus variantes', () => {
    const variants = [{ prompt: 'Pura vida', answer: 'bien' }];
    const items = [{ id: 'q1', difficulty: 1, variants }, { id: 'q2', difficulty: 2, variants: [] }];
    const moved = moveQuestionToLevel(items, 0, 4);
    expect(moved[0]).toEqual({ id: 'q1', difficulty: 4, variants });
    expect(moved[1]).toBe(items[1]);
    expect(items[0].difficulty).toBe(1);
  });

  it('ignora niveles inválidos y movimientos al mismo nivel', () => {
    const items = [{ difficulty: 3 }];
    expect(moveQuestionToLevel(items, 0, 0)).toBe(items);
    expect(moveQuestionToLevel(items, 0, 3)).toBe(items);
    expect(moveQuestionToLevel(items, 5, 4)).toBe(items);
  });
});
