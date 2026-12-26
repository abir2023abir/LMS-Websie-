// Prepares pictures in the browser before they are uploaded from the admin panel.
import { HERO_IMAGE_MAX } from '@/lib/hero-types';

const HERO_SIZE = { computer: { width: 1920, height: 960 }, phone: { width: 900, height: 1600 } } as const;
export type HeroScreen = keyof typeof HERO_SIZE;

async function open(source: Blob) {
  try {
    return await createImageBitmap(source);
  } catch {
    throw new Error('This file is not a picture. Choose a JPG, PNG or WebP.');
  }
}

/** The smallest good version of a canvas: WebP, or JPEG where the browser cannot write WebP. */
function pack(canvas: HTMLCanvasElement, limit: number) {
  for (const quality of [0.86, 0.78, 0.68, 0.55, 0.42]) {
    const webp = canvas.toDataURL('image/webp', quality);
    const data = webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality);
    if (data.length <= limit) return data;
  }
  throw new Error('This picture is too detailed. Choose a simpler or smaller one.');
}

function canvasOf(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot prepare the picture.');
  return { canvas, context };
}

/** Makes a picture small enough to store, keeping its shape. See-through parts become white. */
export async function fitPicture(file: Blob, maxWidth = 1200, maxHeight = 1200, limit = 400_000) {
  const picture = await open(file);
  const scale = Math.min(1, maxWidth / picture.width, maxHeight / picture.height);
  const { canvas, context } = canvasOf(Math.round(picture.width * scale), Math.round(picture.height * scale));
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return pack(canvas, limit);
}

/** A finished hero picture (background and everything on it already in one file). */
export const heroPicture = (file: Blob, screen: HeroScreen) => fitPicture(file, HERO_SIZE[screen].width, HERO_SIZE[screen].height * 1.5, HERO_IMAGE_MAX);

/** Draws a cut-out person or object onto the yellow background, giving one finished hero picture. */
export async function mergeOnYellow(file: Blob, screen: HeroScreen, wave: boolean) {
  const picture = await open(file);
  const { width, height } = HERO_SIZE[screen];
  const phone = screen === 'phone';
  const { canvas, context } = canvasOf(width, height);
  const yellow = context.createLinearGradient(0, 0, 0, height);
  yellow.addColorStop(0, '#FACC15');
  yellow.addColorStop(0.55, '#FACC15');
  yellow.addColorStop(1, '#EAB308');
  context.fillStyle = yellow;
  context.fillRect(0, 0, width, height);

  // Room for the picture: the right half on computers, the lower part on phones.
  const room = phone ? { x: 60, y: 960, width: 780, height: 640 } : { x: 1020, y: 130, width: 840, height: 830 };
  const centre = { x: room.x + room.width / 2, y: room.y + room.height * 0.5 };
  const glow = context.createRadialGradient(centre.x, centre.y, 0, centre.x, centre.y, room.width * 0.62);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
  const scale = Math.min(room.width / picture.width, room.height / picture.height);
  const size = { width: picture.width * scale, height: picture.height * scale };
  context.drawImage(picture, centre.x - size.width / 2, height - size.height, size.width, size.height);

  if (wave) {
    context.fillStyle = '#111827';
    context.fill(new Path2D(phone
      ? 'M0 1530C160 1580 300 1580 450 1555C620 1528 760 1530 900 1548V1600H0Z'
      : 'M0 790C260 890 420 905 640 890C900 872 1120 800 1320 800C1560 800 1700 850 1920 830V960H0Z'));
  }
  return pack(canvas, HERO_IMAGE_MAX);
}
