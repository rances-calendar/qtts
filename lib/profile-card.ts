import { BRAND_LOGO_SRC } from '../components/BrandLogo';
import type { AccessoryId } from './mascot';

export type CardData = { name: string; province?: string; score: number; level: number; completed: number; accessory: AccessoryId; record?: boolean };
export const GAME_URL = 'https://quetanticosos.com';
export const RARITIES = ['Normal', 'Ilustración holo', 'Borde foil', 'Marco e imagen holo', 'Irisada', 'Metal dorado', 'Arte extendido', 'Full art', 'Ilustración especial', 'Ultra rara foil multicolor', 'Legendaria'] as const;
export function cardRarity(completed: number) { return Math.min(10, Math.floor(Math.max(0, completed) / 10)); }

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('No se pudo cargar la imagen de la carta'));
    image.src = src;
  });
}
function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string | CanvasGradient, radius = 24) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fill();
}
function fitText(ctx: CanvasRenderingContext2D, value: string, width: number) {
  let text = value.trim();
  if (ctx.measureText(text).width <= width) return text;
  while (text.length > 1 && ctx.measureText(text + '…').width > width) text = text.slice(0, -1);
  return text.trimEnd() + '…';
}
function spectrum(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, opacity: number) {
  const gradient = ctx.createLinearGradient(x, y, x + w, y + h);
  for (const [stop, color] of [[0, '#fc72c0'], [.25, '#80d8ff'], [.5, '#ffe07c'], [.75, '#8bffca'], [1, '#ef9bff']] as const) gradient.addColorStop(stop, color);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 34); ctx.clip(); ctx.globalAlpha = opacity; ctx.fillStyle = gradient; ctx.fillRect(x, y, w, h); ctx.restore();
}
const scenes = [
  ['#123d8f', '#347bd0'], ['#134d83', '#5bbad0'], ['#0a366f', '#2b75bb'], ['#173d80', '#78bfd2'],
  ['#132b78', '#7555a7'], ['#53361b', '#e3a841'], ['#0b356d', '#f39c58'], ['#092c65', '#ef6870'],
  ['#1c276d', '#a65ab6'], ['#133d8a', '#e477ad'], ['#342461', '#f5ae55'],
] as const;
export type CardComposition = { x: number; y: number; width: number; angle: number; fullArt: boolean };
export function cardComposition(completed: number): CardComposition {
  const rarity = cardRarity(completed);
  const poses: readonly [number, number, number, number][] = [
    [245, 232, 590, 0], [330, 235, 550, 0], [175, 225, 600, 0], [260, 195, 640, 0],
    [110, 205, 665, -.055], [330, 195, 600, .035], [75, 235, 720, -.055],
    [325, 202, 700, .07], [45, 190, 775, -.08], [340, 176, 720, .09], [185, 170, 800, 0],
  ];
  const [x, y, width, angle] = poses[rarity];
  return { x, y, width, angle, fullArt: rarity >= 7 };
}
function scene(ctx: CanvasRenderingContext2D, rarity: number) {
  const [top, bottom] = scenes[rarity];
  const background = ctx.createLinearGradient(0, 80, rarity % 2 ? 1080 : 350, 1240);
  background.addColorStop(0, top); background.addColorStop(1, bottom);
  panel(ctx, 45, 45, 990, 1260, background, 42);
  ctx.save(); ctx.beginPath(); ctx.roundRect(45, 45, 990, 1260, 42); ctx.clip();
  // Graphic landscapes use QTTs colors and simple original shapes; each tier changes the composition.
  const sunX = [760, 270, 850, 250, 840, 240, 795, 230, 860, 240, 540][rarity];
  const sunY = rarity >= 7 ? 310 : 365;
  const halo = ctx.createRadialGradient(sunX, sunY, 30, sunX, sunY, rarity >= 7 ? 530 : 360);
  halo.addColorStop(0, rarity === 5 || rarity === 10 ? '#ffe6a6dd' : '#8bdffff0');
  halo.addColorStop(.45, rarity === 5 || rarity === 10 ? '#f5a62377' : '#7ad1df66');
  halo.addColorStop(1, '#ffffff00');
  ctx.fillStyle = halo; ctx.fillRect(45, 45, 990, 1160);
  if (rarity >= 2) {
    ctx.save(); ctx.translate(sunX, sunY); ctx.strokeStyle = rarity >= 5 ? '#ffe5a8aa' : '#bcf3ff88'; ctx.lineWidth = rarity >= 7 ? 14 : 8;
    for (let i = 0; i < (rarity >= 7 ? 20 : 12); i++) {
      const a = i * Math.PI * 2 / (rarity >= 7 ? 20 : 12);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 165, Math.sin(a) * 165); ctx.lineTo(Math.cos(a) * 590, Math.sin(a) * 590); ctx.stroke();
    }
    ctx.restore();
  }
  for (let layer = 0; layer < 3; layer++) {
    const base = 660 + layer * 105 + (rarity % 3) * 15;
    ctx.fillStyle = ['#16439eaa', '#0a377faa', '#062b6cdd'][layer];
    ctx.beginPath(); ctx.moveTo(-40, 1250); ctx.lineTo(-40, base + 120);
    for (let x = -40; x <= 1160; x += 120) ctx.lineTo(x, base + Math.sin((x + rarity * 73 + layer * 115) / 155) * (rarity >= 6 ? 130 : 75));
    ctx.lineTo(1160, 1250); ctx.closePath(); ctx.fill();
  }
  if (rarity >= 4) {
    ctx.strokeStyle = rarity === 5 || rarity === 10 ? '#ffe49acc' : '#c9f8ff99'; ctx.lineWidth = rarity >= 8 ? 8 : 5;
    for (let i = 0; i < 13 + rarity; i++) {
      const x = 75 + ((i * 211 + rarity * 47) % 930), y = 105 + ((i * 137 + rarity * 79) % 780);
      const size = 8 + (i % 4) * 5;
      ctx.beginPath(); ctx.moveTo(x - size, y); ctx.lineTo(x + size, y); ctx.moveTo(x, y - size); ctx.lineTo(x, y + size); ctx.stroke();
    }
  }
  if (rarity >= 4 && rarity !== 5) spectrum(ctx, 45, 45, 990, 1260, rarity >= 9 ? .15 : .08);
  ctx.restore();
}
export async function renderCard(canvas: HTMLCanvasElement, data: CardData) {
  canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo crear la carta');
  const rarity = cardRarity(data.completed);
  const response = await fetch('/yiguirro-modular.svg');
  if (!response.ok) throw new Error('No se pudo cargar a Quco');
  const svg = (await response.text()).replace('data-accessory="none"', `data-accessory="${data.accessory}"`);
  const objectUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const [quco, logo] = await Promise.all([load(objectUrl), load(BRAND_LOGO_SRC)]);
    panel(ctx, 0, 0, 1080, 1350, '#00215e', 0);
    const frame = rarity >= 10 ? '#fff0a1' : rarity >= 5 ? '#f5c558' : rarity >= 2 ? '#c3e8ff' : '#4973cc';
    panel(ctx, 24, 24, 1032, 1302, frame, 50);
    if (rarity >= 9) spectrum(ctx, 24, 24, 1032, 1302, .55);
    scene(ctx, rarity);
    const pose = cardComposition(data.completed);
    if (!pose.fullArt) {
      panel(ctx, 76, 166, 928, 652, '#0b307a99', 30);
      if ([1, 3, 4, 5].includes(rarity)) spectrum(ctx, 76, 166, 928, 652, .13);
    }
    ctx.save();
    ctx.beginPath(); ctx.roundRect(45, 45, 990, 1260, 42); ctx.clip();
    ctx.translate(pose.x + pose.width / 2, pose.y + pose.width * 450 / 400 / 2);
    ctx.rotate(pose.angle);
    ctx.drawImage(quco, -pose.width / 2, -pose.width * 450 / 400 / 2, pose.width, pose.width * 450 / 400);
    ctx.restore();
    if (rarity >= 1) {
      const shine = ctx.createLinearGradient(rarity % 2 ? 100 : 850, 260, rarity % 2 ? 850 : 170, 930);
      shine.addColorStop(0, 'rgba(255,255,255,0)'); shine.addColorStop(.52, 'rgba(255,255,255,.14)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save(); ctx.beginPath(); ctx.roundRect(45, 45, 990, 1260, 42); ctx.clip(); panel(ctx, 45, 45, 990, 1260, shine, 42); ctx.restore();
    }
    if (pose.fullArt) {
      const fade = ctx.createLinearGradient(0, 785, 0, 1195);
      fade.addColorStop(0, '#00215e00'); fade.addColorStop(.48, '#00215edc'); fade.addColorStop(1, '#001740');
      panel(ctx, 45, 760, 990, 470, fade, 0);
    } else panel(ctx, 82, 858, 916, 344, '#072b73ed', 28);
    ctx.textAlign = 'left'; ctx.fillStyle = '#f5a623'; ctx.font = 'bold 38px Arial';
    ctx.fillText(fitText(ctx, RARITIES[rarity].toUpperCase(), 850), 112, 922);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 68px Arial';
    ctx.fillText(fitText(ctx, data.name || 'Jugador de QTTs', 850), 112, 1003);
    ctx.font = 'bold 46px Arial'; ctx.fillText(fitText(ctx, `${data.completed} niveles completados · ${data.score} puntos`, 850), 112, 1076);
    ctx.fillStyle = '#e7efff'; ctx.font = '40px Arial';
    const detail = [`Llegó al nivel ${data.level}`, data.province?.trim(), data.record ? 'Récord personal' : ''].filter(Boolean).join(' · ');
    ctx.fillText(fitText(ctx, detail, 850), 112, 1144);
    ctx.drawImage(logo, 75, 36, 310, 174);
    panel(ctx, 165, 1216, 750, 76, '#00215e', 22);
    ctx.strokeStyle = '#f5a623'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(165, 1216, 750, 76, 22); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 48px Arial'; ctx.fillText('quetanticosos.com', 540, 1269);
  } finally { URL.revokeObjectURL(objectUrl); }
}
export async function cardBlob(data: CardData) {
  const canvas = document.createElement('canvas'); await renderCard(canvas, data);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('No se pudo crear el PNG')), 'image/png'));
}
export function downloadProfileCard(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.download = 'qtts-carta-quco.png'; link.href = url; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
