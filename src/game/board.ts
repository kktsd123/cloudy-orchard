import { CHARACTERS, drawCharacter } from './characters';
import { aimX, DANGER_Y, FLOOR, HEIGHT, RADII, WIDTH, type Merge, type World } from './physics';

export type Burst = Merge & { time: number; combo: number };
const TAU = 2 * Math.PI;
const petals = ['#f5a7b4', '#f6cc77', '#fff7d9', '#a9d5ad'];

function cloud(c: CanvasRenderingContext2D, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.fillStyle = '#fffdf3af';
  c.beginPath();
  c.moveTo(-43, 8);
  c.bezierCurveTo(-51, -5, -36, -20, -20, -15);
  c.bezierCurveTo(-19, -43, 25, -44, 29, -15);
  c.bezierCurveTo(56, -18, 60, 15, 37, 15);
  c.bezierCurveTo(8, 19, -28, 20, -43, 8);
  c.fill();
  c.restore();
}

export function paintBackdrop(c: CanvasRenderingContext2D) {
  c.lineJoin = c.lineCap = 'round';
  c.beginPath();
  c.roundRect(5, 4, 410, 504, [26, 26, 35, 35]);
  const glass = c.createLinearGradient(0, 4, 0, 504);
  glass.addColorStop(0, '#edf8fd');
  glass.addColorStop(.54, '#eaf4f3');
  glass.addColorStop(1, '#f8f0d6');
  c.fillStyle = glass;
  c.fill();
  c.save();
  c.clip();
  cloud(c, 79, 163, .77);
  cloud(c, 351, 208, 1.07);
  cloud(c, 187, 289, .63);
  const wash = c.createRadialGradient(212, 437, 12, 212, 437, 231);
  wash.addColorStop(0, '#f9daa764');
  wash.addColorStop(1, '#f9daa700');
  c.fillStyle = wash;
  c.fillRect(0, 0, WIDTH, HEIGHT);
  let seed = 721;
  function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  for (let i = 0; i < 2900; i++) {
    c.fillStyle = i % 3 ? '#7d665614' : '#ffffff8a';
    c.fillRect(random() * WIDTH, random() * HEIGHT, .6 + random() * 1.2, .6);
  }
  c.strokeStyle = '#ffffffaf';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(17, 40); c.quadraticCurveTo(14, 178, 16, 236);
  c.moveTo(403, 267); c.quadraticCurveTo(406, 376, 401, 415);
  c.stroke();
  c.restore();
  c.beginPath();
  c.roundRect(5, 4, 410, 504, [26, 26, 35, 35]);
  c.strokeStyle = '#8a6a53';
  c.lineWidth = 2.6;
  c.stroke();
}

export function paintBoard(c: CanvasRenderingContext2D, backdrop: HTMLCanvasElement, world: World,
  time: number, x: number, tier: number, aiming: boolean, wand: boolean, shake: number, effects: Burst[]) {
  c.clearRect(0, 0, WIDTH, HEIGHT);
  c.save();
  c.drawImage(backdrop, 0, 0, WIDTH, HEIGHT);
  const danger = world.danger;
  if (danger > 0) {
    const warning = c.createLinearGradient(0, 6, 0, 165);
    warning.addColorStop(0, `rgba(243, 120, 117, ${.17 + Math.min(1, danger) * .45})`);
    warning.addColorStop(1, '#f3787500');
    c.fillStyle = warning;
    c.beginPath();
    c.roundRect(7, 6, 406, 164, [24, 24, 0, 0]);
    c.fill();
  }
  c.lineCap = 'round';
  c.lineWidth = 1.5;
  c.strokeStyle = danger ? '#c65e65' : '#b1977e';
  c.setLineDash([5, 6]);
  c.beginPath();
  c.moveTo(19, DANGER_Y); c.lineTo(401, DANGER_Y);
  c.stroke();
  c.setLineDash([]);
  c.font = '11px sans-serif';
  c.textAlign = 'right';
  c.fillStyle = danger ? '#963e4c' : '#806c5b';
  c.fillText(danger ? `当心溢出 · ${(Math.max(0, 1 - danger) * 2.2).toFixed(1)}s` : '满罐线', 399, DANGER_Y - 8);

  if (!wand) {
    const ax = aimX(x, tier);
    if (aiming) {
      c.strokeStyle = '#75688487';
      c.setLineDash([3, 8]);
      c.beginPath(); c.moveTo(ax, 64); c.lineTo(ax, FLOOR - 6); c.stroke();
      c.setLineDash([]);
    }
    c.globalAlpha = world.canDrop ? .95 : .43;
    drawCharacter(c, tier, ax, 45 + Math.sin(time * 2.8) * 2, RADII[tier - 1], time);
    c.globalAlpha = 1;
  }

  c.save();
  if (shake > 0) c.translate(Math.sin(shake * 51) * shake * 9, 0);
  for (const f of world.fruits) {
    drawCharacter(c, f.tier, f.x, f.y, f.r, time, f.id,
      f.merged ? world.time - f.born : Infinity, world.time - f.squashAt);
  }
  c.restore();

  c.beginPath();
  c.roundRect(2, 495, 416, 23, [9, 10, 13, 12]);
  const wood = c.createLinearGradient(0, 495, 0, 518);
  wood.addColorStop(0, '#f4d5ad'); wood.addColorStop(1, '#ce9a72');
  c.fillStyle = wood;
  c.fill();
  c.strokeStyle = '#8a6550';
  c.lineWidth = 2;
  c.stroke();
  c.strokeStyle = '#a576535c';
  c.lineWidth = 1.1;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo(17 + i * 102, 506 + i % 2 * 3);
    c.quadraticCurveTo(57 + i * 102, 501 + i % 2 * 3, 91 + i * 102, 507);
    c.stroke();
  }
  for (const effect of effects) {
    const age = world.time - effect.time;
    const { x: cx, y: cy, tier: t, combo } = effect;
    if (age < .42) {
      c.globalAlpha = (1 - age / .42) * .62;
      c.strokeStyle = CHARACTERS[t - 1].ink;
      c.lineWidth = 1.5;
      c.beginPath(); c.arc(cx, cy, 12 + age * 164, 0, TAU); c.stroke();
    }
    c.globalAlpha = Math.max(0, 1 - age / .72);
    for (let i = 0; i < 13; i++) {
      const angle = i / 13 * TAU + t;
      const speed = 47 + (i * 31 % 92);
      c.save();
      c.translate(cx + Math.cos(angle) * speed * age, cy + Math.sin(angle) * speed * age + age * age * 60);
      c.rotate(angle + age * 3);
      c.fillStyle = petals[i % petals.length];
      c.beginPath();
      if (i % 2) {
        c.ellipse(0, 0, 4, 2.3, 0, 0, TAU);
      } else {
        for (let j = 0; j < 8; j++) {
          const a = j * TAU / 8, r = j % 2 ? 2 : 5.4;
          c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        c.closePath();
      }
      c.fill();
      c.restore();
    }
    if (combo > 1) {
      c.globalAlpha = Math.max(0, 1 - age / .95);
      c.textAlign = 'center';
      c.font = 'italic bold 22px Georgia, serif';
      c.lineWidth = 4;
      c.strokeStyle = '#fff8ee';
      c.fillStyle = '#985a79';
      const tx = Math.min(345, Math.max(75, cx)), ty = Math.max(22, cy - 19 - age * 70);
      c.strokeText(`Combo x${combo}!`, tx, ty);
      c.fillText(`Combo x${combo}!`, tx, ty);
    }
  }
  c.restore();
}
