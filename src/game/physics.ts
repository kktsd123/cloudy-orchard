export const WIDTH = 420;
export const HEIGHT = 520;
export const WALL = 12;
export const FLOOR = 498;
export const DANGER_Y = 105;
export const RADII = [18, 24, 31, 38, 46, 55, 64, 74, 85, 98] as const;
export const FRAME = 1 / 60;
export const SUBSTEPS = 5;
export const DROP_COOLDOWN = .32;
export const DROP_GRACE = 1.2;
export const DANGER_LIMIT = 2.2;
export const MAX_TIER = RADII.length;
const GRAVITY = 1130;

export type Fruit = {
  id: number; tier: number; r: number;
  x: number; y: number; vx: number; vy: number;
  born: number; graceUntil: number; over: number;
  landed: boolean; squashAt: number; merged: boolean;
};
export type Merge = { x: number; y: number; tier: number };
export type WorldEvents = { merge: (fruit: Merge) => void; land: () => void; overflow: () => void };

export function clamp(x: number, min: number, max: number) { return Math.max(min, Math.min(max, x)); }
export function aimX(x: number, tier: number) {
  return clamp(x, WALL + RADII[tier - 1], WIDTH - WALL - RADII[tier - 1]);
}

export class World {
  fruits: Fruit[] = [];
  time = 0;
  drops = 0;
  lastDrop = -Infinity;
  danger = 0;
  quietFor = 0;
  private nextId = 1;
  private ended = false;

  constructor(private readonly events: WorldEvents) {}

  get canDrop() { return !this.ended && this.time - this.lastDrop >= DROP_COOLDOWN; }

  private make(x: number, y: number, tier: number, vx: number, vy: number, graceUntil: number, merged: boolean): Fruit {
    return {
      id: this.nextId++, tier, r: RADII[tier - 1], x: aimX(x, tier), y,
      vx, vy, born: this.time, graceUntil, merged, over: 0,
      landed: merged, squashAt: -Infinity,
    };
  }

  drop(x: number, tier: number) {
    if (!this.canDrop) return false;
    this.fruits.push(this.make(x, 45, tier, 0, 45, this.time + DROP_GRACE, false));
    this.lastDrop = this.time;
    this.quietFor = 0;
    this.drops++;
    return true;
  }

  breeze() {
    this.quietFor = 0;
    for (const f of this.fruits) {
      f.vx += (Math.random() - .5) * 215;
      f.vy -= 56 + Math.random() * 80;
    }
  }

  upgradeAt(x: number, y: number) {
    let index = this.fruits.length - 1;
    for (; index >= 0; index--) {
      const f = this.fruits[index];
      if (f.tier < MAX_TIER && (x - f.x) ** 2 + (y - f.y) ** 2 <= (f.r + 5) ** 2) break;
    }
    if (index < 0) return false;
    const old = this.fruits[index];
    const fruit = this.make(old.x, old.y, old.tier + 1, old.vx * .4, Math.min(old.vy, 0), old.graceUntil, true);
    fruit.over = old.over;
    this.fruits[index] = fruit;
    this.constrain(fruit);
    this.quietFor = 0;
    this.events.merge(fruit);
    return true;
  }

  private makeContact(f: Fruit, speed: number) {
    if (speed < 42) return;
    f.squashAt = this.time;
    if (!f.landed) {
      f.landed = true;
      this.events.land();
    }
  }

  private constrain(f: Fruit) {
    const x = aimX(f.x, f.tier);
    if (x !== f.x) {
      f.x = x;
      f.vx = x === WALL + f.r ? Math.max(0, -f.vx * .2) : Math.min(0, -f.vx * .2);
    }
    if (f.y + f.r > FLOOR) {
      f.y = FLOOR - f.r;
      this.makeContact(f, f.vy);
      f.vy = f.vy > 55 ? -f.vy * .19 : Math.min(0, f.vy);
      f.vx *= .975;
    }
  }

  private collide(a: Fruit, b: Fruit, dx: number, dy: number, distance: number) {
    const nx = distance > .001 ? dx / distance : (a.id % 2 ? 1 : -1);
    const ny = distance > .001 ? dy / distance : 0;
    const wa = 1 / (a.r * a.r);
    const wb = 1 / (b.r * b.r);
    const overlap = (a.r + b.r - distance - .025) * .9 / (wa + wb);
    if (overlap > 0) {
      a.x -= nx * overlap * wa; a.y -= ny * overlap * wa;
      b.x += nx * overlap * wb; b.y += ny * overlap * wb;
    }
    const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (relative >= 0) return;
    const impulse = -relative * (relative < -60 ? 1.12 : 1) / (wa + wb);
    a.vx -= nx * impulse * wa; a.vy -= ny * impulse * wa;
    b.vx += nx * impulse * wb; b.vy += ny * impulse * wb;
    this.makeContact(a, -relative);
    this.makeContact(b, -relative);
  }

  private solve() {
    for (let i = 0; i < this.fruits.length; i++) {
      const a = this.fruits[i];
      for (let j = i + 1; j < this.fruits.length; j++) {
        const b = this.fruits[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const squared = dx * dx + dy * dy;
        if (squared > (a.r + b.r) ** 2) continue;
        if (a.tier === b.tier && a.tier < MAX_TIER) {
          const f = this.make((a.x + b.x) / 2, (a.y + b.y) / 2, a.tier + 1,
            (a.vx + b.vx) * .22, Math.min(55, (a.vy + b.vy) * .25) - 40,
            Math.max(a.graceUntil, b.graceUntil), true);
          f.over = Math.max(a.over, b.over);
          this.fruits.splice(j, 1);
          this.fruits.splice(i, 1, f);
          this.constrain(f);
          this.events.merge(f);
          break;
        }
        this.collide(a, b, dx, dy, Math.sqrt(squared));
      }
    }
    for (const f of this.fruits) this.constrain(f);
  }

  step() {
    if (this.ended) return;
    const dt = FRAME / SUBSTEPS;
    for (let i = 0; i < SUBSTEPS; i++) {
      this.time += dt;
      for (const f of this.fruits) {
        f.vx *= .998;
        f.vy = Math.min(1000, f.vy + GRAVITY * dt);
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        this.constrain(f);
      }
      this.solve();
      this.solve();
    }
    const still = this.fruits.every(f => Math.hypot(f.vx, f.vy) < 21);
    this.quietFor = still ? this.quietFor + FRAME : 0;
    this.danger = 0;
    for (const f of this.fruits) {
      f.over = this.time >= f.graceUntil && f.y - f.r < DANGER_Y ? f.over + FRAME : 0;
      this.danger = Math.max(this.danger, f.over / DANGER_LIMIT);
    }
    if (this.danger >= 1) {
      this.ended = true;
      this.events.overflow();
    }
  }
}
