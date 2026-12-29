import { describe, expect, it } from 'vitest';
import { cardComposition, cardRarity, RARITIES } from './profile-card';
import { accessoryForCompletedLevels } from './mascot';

describe('rareza de la carta', () => {
  it('usa niveles completados en todas las fronteras', () => {
    for (const [completed, expected] of [[0,0],[9,0],[10,1],[19,1],[20,2],[29,2],[79,7],[80,8],[89,8],[99,9],[100,10]] as const) {
      expect(cardRarity(completed)).toBe(expected);
      expect(RARITIES[cardRarity(completed)]).toBeTruthy();
    }
  });
  it('mantiene el sistema de accesorios existente', () => {
    expect(accessoryForCompletedLevels(19)).toBe('none');
    expect(accessoryForCompletedLevels(20)).toBe('cap');
    expect(accessoryForCompletedLevels(79)).toBe('panuelito');
    expect(accessoryForCompletedLevels(80)).toBe('casco');
    expect(accessoryForCompletedLevels(100)).toBe('corona');
  });
  it('reserva ilustración completa para las rarezas altas y cambia la pose', () => {
    expect(cardComposition(69).fullArt).toBe(false);
    expect(cardComposition(70).fullArt).toBe(true);
    expect(cardComposition(79)).toEqual(cardComposition(70));
    expect(cardComposition(80)).not.toEqual(cardComposition(70));
    expect(cardComposition(90)).not.toEqual(cardComposition(100));
  });
});
