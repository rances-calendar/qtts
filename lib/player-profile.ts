import { accessories, type AccessoryId } from './mascot';

export const profileAccessories = accessories;

export function unlockedAccessories(completed: number): AccessoryId[] {
  return ['none', ...profileAccessories.filter(item => completed >= item.level).map(item => item.id)];
}

export function validAccessory(value: unknown, completed: number): value is AccessoryId {
  return typeof value === 'string' && unlockedAccessories(completed).includes(value as AccessoryId);
}
