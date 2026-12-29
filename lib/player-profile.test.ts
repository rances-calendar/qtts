import { describe, expect, it } from 'vitest';
import { unlockedAccessories, validAccessory } from './player-profile';

describe('player accessories', () => {
  it('unlocks only completed MVP milestones', () => {
    expect(unlockedAccessories(19)).toEqual(['none']);
    expect(unlockedAccessories(40)).toEqual(['none', 'cap', 'chonete']);
    expect(unlockedAccessories(100)).toEqual(['none', 'cap', 'chonete', 'panuelito', 'casco', 'corona']);
    expect(validAccessory('corona', 99)).toBe(false);
    expect(validAccessory('corona', 100)).toBe(true);
    expect(validAccessory('lentes', 100)).toBe(false);
  });
});
