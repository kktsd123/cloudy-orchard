export const CHARACTERS = [
  { name: '露珠芽', light: '#dcf6bf', color: '#8dcf93', ink: '#518b65', line: '慢慢来，小芽也会长大。' },
  { name: '小蓝莓', light: '#d5dcff', color: '#91a5e6', ink: '#626caa', line: '把一小片蓝天收进口袋。' },
  { name: '蜜桃团', light: '#ffe3c6', color: '#f9a5a1', ink: '#b86f70', line: '今天也可以甜甜软软的。' },
  { name: '抹茶丸', light: '#edf4b6', color: '#acd18a', ink: '#708e56', line: '轻轻呼吸，闻见春天。' },
  { name: '奶油橘', light: '#fff0b5', color: '#ffbd73', ink: '#b98048', line: '剥开一瓣，就是晴天。' },
  { name: '草莓云', light: '#ffdcdb', color: '#f28b9f', ink: '#ad5d77', line: '心里的那朵云，是草莓味的。' },
  { name: '蜂蜜梨', light: '#fff4ba', color: '#e5ce72', ink: '#9f8a48', line: '再忙，也记得给自己一点甜。' },
  { name: '樱花兔', light: '#fff0ed', color: '#f0b6cf', ink: '#aa728f', line: '风吹花落，也吹来新的花期。' },
  { name: '星月糕', light: '#f6ddff', color: '#bfabe5', ink: '#836ba5', line: '夜再安静，也有星星作伴。' },
  { name: '大太阳云宝', light: '#fff4b8', color: '#ffd166', ink: '#ae8145', line: '你自己就是一束暖暖的光。' },
] as const;

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function dot(c: Ctx, x: number, y: number, rx: number, ry: number, color: string, angle = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, TAU);
  c.fill();
}

function leaf(c: Ctx, x: number, y: number, turn: number, scale = 1, tint = '#94ca83') {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(scale, scale);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(-.16, -.38, .51, -.39);
  c.quadraticCurveTo(.48, -.02, 0, 0);
  c.fillStyle = tint;
  c.fill();
  c.strokeStyle = '#69966b';
  c.lineWidth = .04;
  c.stroke();
  c.beginPath();
  c.moveTo(.07, -.05);
  c.quadraticCurveTo(.21, -.17, .39, -.28);
  c.stroke();
  c.restore();
}

function stroke(c: Ctx, ink: string, width: number, path: () => void) {
  c.beginPath();
  path();
  c.lineWidth = width;
  c.strokeStyle = ink;
  c.stroke();
}

function sparkle(c: Ctx, x: number, y: number, size: number, fill: string) {
  c.beginPath();
  c.moveTo(x, y - size);
  c.quadraticCurveTo(x + size * .2, y - size * .2, x + size, y);
  c.quadraticCurveTo(x + size * .2, y + size * .2, x, y + size);
  c.quadraticCurveTo(x - size * .2, y + size * .2, x - size, y);
  c.quadraticCurveTo(x - size * .2, y - size * .2, x, y - size);
  c.fillStyle = fill;
  c.fill();
}

export function drawCharacter(c: Ctx, tier: number, x: number, y: number, r: number,
  time = 0, id = 0, birth = Infinity, impact = Infinity) {
  const { light, color, ink } = CHARACTERS[tier - 1];
  const spring = birth < .22 ? Math.sin(birth / .22 * Math.PI * 2) * (1 - birth / .22) * .22 : 0;
  const bounce = impact < .32 ? Math.sin(impact / .32 * Math.PI * 2) * (1 - impact / .32) * .17 : 0;
  const idle = Math.sin(time * 2.3 + id * 1.7) * .009;
  c.save();
  c.translate(x, y);
  c.scale(r * (1 - spring + bounce + idle), r * (1 + spring - bounce - idle));
  c.lineJoin = c.lineCap = 'round';

  if (tier === 8) {
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side * .47, -.66);
      c.rotate(side * .31);
      c.beginPath();
      c.ellipse(0, -.32, .19, .48, 0, 0, TAU);
      c.fillStyle = light;
      c.fill();
      c.strokeStyle = ink;
      c.lineWidth = .037;
      c.stroke();
      dot(c, 0, -.37, .087, .32, '#efa8c4');
      c.restore();
    }
  } else if (tier === 10) {
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU;
      c.save();
      c.rotate(a);
      dot(c, 0, -.91, .11, .19, '#f5bd60', .13);
      c.restore();
    }
  } else if (tier === 9) {
    sparkle(c, -.6, -.85, .23, '#efc765');
    sparkle(c, .54, -.83, .18, '#fff2a7');
  } else if ([3, 4, 5, 7].includes(tier)) {
    stroke(c, ink, .061, () => { c.moveTo(-.04, -.77); c.quadraticCurveTo(-.09, -1.01, .07, -1.12); });
    leaf(c, -.05, -.9, -.21, .97, tier === 4 ? '#6ea879' : undefined);
  }

  c.beginPath();
  if (tier === 6) {
    c.moveTo(-.88, -.33);
    c.bezierCurveTo(-1.02, -.82, -.44, -1.01, 0, -.81);
    c.bezierCurveTo(.5, -1.04, 1.03, -.76, .88, -.24);
    c.bezierCurveTo(.73, .29, .34, .94, 0, .95);
    c.bezierCurveTo(-.37, .98, -.79, .26, -.88, -.33);
  } else if (tier === 7) {
    c.moveTo(0, -.94);
    c.bezierCurveTo(.54, -.95, .54, -.47, .75, -.13);
    c.bezierCurveTo(1.42, .97, .32, .99, .01, .98);
    c.bezierCurveTo(-.39, .99, -1.38, .86, -.75, -.14);
    c.bezierCurveTo(-.52, -.49, -.55, -.91, 0, -.94);
  } else {
    const d = tier === 3 ? .81 : .96;
    const w = tier === 10 ? .86 : .98;
    c.moveTo(0, -d);
    c.bezierCurveTo(.57, -.99, w, -.65, w, -.06);
    c.bezierCurveTo(w, .51, .63, .97, .04, .97);
    c.bezierCurveTo(-.62, .98, -w, .55, -w, .03);
    c.bezierCurveTo(-w, -.59, -.56, -.98, 0, -d);
  }
  c.closePath();
  const gradient = c.createLinearGradient(-.46, -.9, .43, 1);
  gradient.addColorStop(0, light);
  gradient.addColorStop(.89, color);
  gradient.addColorStop(1, color);
  c.fillStyle = gradient;
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = .043;
  c.stroke();

  stroke(c, '#ffffff91', .054, () => {
    c.moveTo(-.73, -.23); c.quadraticCurveTo(-.66, -.52, -.43, -.62);
  });
  dot(c, -.32, -.66, .044, .038, '#ffffffac');

  if (tier === 1) {
    leaf(c, 0, -.73, -.55, .85);
    leaf(c, -.01, -.74, -2.1, .67, '#b4dc8e');
  }
  if (tier === 2) {
    stroke(c, ink, .046, () => {
      c.moveTo(-.23, -.72); c.lineTo(-.15, -.53); c.lineTo(0, -.69);
      c.lineTo(.14, -.52); c.lineTo(.23, -.72);
    });
  }
  if (tier === 4) {
    stroke(c, '#f4ffcf', .064, () => {
      c.moveTo(-.62, .53); c.quadraticCurveTo(-.13, 1, .57, .56);
    });
  }
  if (tier === 6) {
    leaf(c, 0, -.7, -.3, .82);
    leaf(c, 0, -.7, -2.4, .66);
    for (const [sx, sy] of [[-.67, -.28], [.65, -.32], [-.36, .51], [.29, .61], [.63, .24]]) {
      dot(c, sx, sy, .036, .067, '#fff2bf', -.35);
    }
  }
  if (tier === 5 || tier === 7) {
    for (const [sx, sy] of [[.6, -.39], [.72, -.33], [.55, -.28], [-.59, .49], [-.48, .57]]) {
      dot(c, sx, sy, .029, .024, '#a5745057');
    }
  }
  if (tier === 8) {
    for (let i = 0; i < 5; i++) {
      const angle = i * TAU / 5;
      dot(c, .49 + Math.cos(angle) * .09, -.54 + Math.sin(angle) * .09, .073, .061, '#eb8eaf', angle);
    }
    dot(c, .49, -.54, .047, .047, '#ffe098');
  }
  if (tier === 9) {
    c.fillStyle = '#fff0a6';
    c.beginPath();
    c.moveTo(.11, -.8);
    c.bezierCurveTo(-.28, -.87, -.38, -.41, -.04, -.35);
    c.quadraticCurveTo(.13, -.34, .25, -.49);
    c.quadraticCurveTo(-.07, -.46, .11, -.8);
    c.fill();
    sparkle(c, .46, -.53, .08, '#fff5c2');
  }
  if (tier === 10) {
    for (const side of [-1, 1]) {
      dot(c, side * .59, .59, .27, .14, '#fff4d2');
      dot(c, side * .55, .48, .14, .15, '#fff4d2');
    }
  }

  const blink = ((time + id * .847) % 4.4) > 4.23;
  const eyeY = tier === 8 ? .08 : .035;
  for (const side of [-1, 1]) {
    const ex = side * .27;
    dot(c, side * .50, eyeY + .205, .133, .079, tier === 3 || tier === 6 ? '#ed819597' : '#f49eab9a');
    if (blink || tier === 10) {
      stroke(c, '#624739', .043, () => {
        c.moveTo(ex - .08, eyeY + .035);
        c.quadraticCurveTo(ex, eyeY + (blink ? .092 : -.095), ex + .08, eyeY + .035);
      });
    } else {
      dot(c, ex, eyeY, .052, .079, '#60453e');
      dot(c, ex - .015, eyeY - .024, .016, .021, '#fff8ee');
    }
  }
  stroke(c, '#6a4843', .041, () => {
    c.moveTo(-.09, eyeY + .153);
    c.quadraticCurveTo(0, eyeY + .28, .09, eyeY + .153);
  });
  c.restore();
}
