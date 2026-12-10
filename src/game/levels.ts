export const LEVELS = [
  { name: '初露晨光', tier: 4, count: 2 },
  { name: '橘香小径', tier: 5, count: 1 },
  { name: '莓果轻云', tier: 6, count: 1 },
  { name: '追云时刻', tier: 6, count: 1, moves: 30 },
  { name: '蜂蜜来信', tier: 7, count: 1 },
  { name: '樱花午后', tier: 8, count: 1 },
] as const satisfies readonly { name: string; tier: number; count: number; moves?: number }[];

export type Level = { name: string; tier: number; count: number; moves?: number };
export type Mode = 'endless' | 'levels';

export function drawTier(random = Math.random): number {
  const n = random();
  return n < .54 ? 1 : n < .86 ? 2 : 3;
}
