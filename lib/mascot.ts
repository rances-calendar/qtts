export const accessories = [
  { level: 20, id: 'cap', name: 'Gorra roja' },
  { level: 40, id: 'chonete', name: 'Chonete' },
  { level: 60, id: 'panuelito', name: 'Pañuelo azul y blanco' },
  { level: 80, id: 'casco', name: 'Casco rojo' },
  { level: 100, id: 'corona', name: 'Corona dorada' },
] as const;

export type AccessoryId = 'none' | (typeof accessories)[number]['id'];
export type MascotState = 'espera' | 'acierto' | 'fallo' | 'record';

export function accessoryForCompletedLevels(completed: number): AccessoryId {
  return [...accessories].reverse().find(item => completed >= item.level)?.id ?? 'none';
}
