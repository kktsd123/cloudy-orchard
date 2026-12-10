import { useEffect, useRef, type PointerEvent } from 'react';
import { paintBackdrop, paintBoard, type Burst } from './game/board';
import { FRAME, HEIGHT, WIDTH, type World } from './game/physics';
import { unlockAudio } from './game/sound';

type Props = {
  world: World; active: boolean; interactive: boolean; tier: number; wand: boolean;
  effects: Burst[]; shakeUntil: number;
  onDrop: (x: number) => void; onUpgrade: (x: number, y: number) => void;
  afterStep: () => void;
};

export function GameCanvas(props: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const aim = useRef(WIDTH / 2);
  const finger = useRef<number | null>(null);
  const keyboardAim = useRef(false);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const backdrop = document.createElement('canvas');
    backdrop.width = WIDTH * 2;
    backdrop.height = HEIGHT * 2;
    const background = backdrop.getContext('2d')!;
    background.scale(2, 2);
    paintBackdrop(background);
    let last = 0, elapsed = 0, id = 0;
    function frame(now: number) {
      const p = latest.current;
      const delta = last ? Math.min((now - last) / 1000, .064) : 0;
      last = now;
      const pixels = Math.min(3, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(canvas.clientWidth * pixels));
      const h = Math.max(1, Math.round(canvas.clientHeight * pixels));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (p.active && !document.hidden) {
        elapsed += delta;
        while (elapsed >= FRAME) {
          p.world.step();
          elapsed -= FRAME;
        }
      } else elapsed = 0;
      if (p.active && !document.hidden) p.afterStep();
      while (p.effects.length && p.world.time - p.effects[0].time > .95) p.effects.shift();
      ctx.setTransform(w / WIDTH, 0, 0, h / HEIGHT, 0, 0);
      paintBoard(ctx, backdrop, p.world, now / 1000, aim.current, p.tier,
        p.interactive && (finger.current !== null || keyboardAim.current), p.wand,
        Math.max(0, p.shakeUntil - p.world.time), p.effects);
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [props.world]);

  useEffect(() => {
    if (!props.active) finger.current = null;
  }, [props.active]);

  function position(e: PointerEvent<HTMLCanvasElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - box.left) * WIDTH / box.width, y: (e.clientY - box.top) * HEIGHT / box.height };
  }

  return <canvas
    ref={ref}
    className={`game-canvas${props.wand ? ' wand-active' : ''}`}
    tabIndex={0}
    aria-label="果园罐：拖动瞄准，松手投放。键盘用方向键瞄准，空格投放。"
    onPointerDown={e => {
      if (!props.active || finger.current !== null || e.button !== 0) return;
      unlockAudio();
      finger.current = e.pointerId;
      keyboardAim.current = false;
      if (!props.wand) aim.current = position(e).x;
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e => {
      if (finger.current === e.pointerId && !props.wand) aim.current = position(e).x;
    }}
    onPointerUp={e => {
      if (finger.current !== e.pointerId) return;
      finger.current = null;
      if (!props.active) return;
      const { x, y } = position(e);
      if (props.wand) props.onUpgrade(x, y);
      else { aim.current = x; props.onDrop(x); }
    }}
    onPointerCancel={() => { finger.current = null; }}
    onLostPointerCapture={() => { finger.current = null; }}
    onBlur={() => { keyboardAim.current = false; }}
    onKeyDown={e => {
      if (!props.active || props.wand) return;
      if (['ArrowLeft', 'ArrowRight', ' ', 'Enter'].includes(e.key)) e.preventDefault();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        keyboardAim.current = true;
        aim.current = Math.max(0, Math.min(WIDTH, aim.current + (e.key === 'ArrowLeft' ? -14 : 14)));
      } else if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) {
        unlockAudio();
        props.onDrop(aim.current);
      }
    }}
  />;
}
