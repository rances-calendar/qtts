export const LEVELS = [1, 2, 3, 4, 5] as const;
export const LEVEL_NAMES = ['Muy fácil', 'Fácil', 'Medio', 'Difícil', 'Muy difícil'] as const;

export function moveQuestionToLevel<T extends { difficulty: number }>(items: T[], index: number, level: number): T[] {
  if (!LEVELS.includes(level as (typeof LEVELS)[number]) || !items[index] || items[index].difficulty === level) return items;
  return items.map((item, position) => position === index ? { ...item, difficulty: level } : item);
}
