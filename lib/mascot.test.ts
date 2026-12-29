import { describe, expect, it } from 'vitest';
import { accessories, accessoryForCompletedLevels } from './mascot';

describe('accesorios del yigüirro', () => {
  it('desbloquea uno por cada veinte niveles completados hasta el 100', () => {
    expect(accessories).toHaveLength(5);
    expect(accessoryForCompletedLevels(0)).toBe('none');
    expect(accessoryForCompletedLevels(9)).toBe('none');
    for (const item of accessories) {
      expect(accessoryForCompletedLevels(item.level)).toBe(item.id);
      expect(accessoryForCompletedLevels(item.level + 9)).toBe(item.id);
    }
    expect(accessoryForCompletedLevels(100)).toBe('corona');
  });
  it('un fallo en el nivel 50 conserva el accesorio del 40', () => {
    expect(accessoryForCompletedLevels(49)).toBe('chonete');
  });
});
