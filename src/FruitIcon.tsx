import { useEffect, useRef } from 'react';
import { drawCharacter } from './game/characters';

export function FruitIcon({ tier, size = 48 }: { tier: number; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, size * 2, size * 2);
    drawCharacter(ctx, tier, size, size * 1.13, size * .72);
  }, [tier, size]);
  return <canvas ref={ref} className="fruit-icon" width={size * 2} height={size * 2} style={{ width: size, height: size }} aria-hidden="true" />;
}
