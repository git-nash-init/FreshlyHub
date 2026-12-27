// Generates the FreshlyHub logo set: SVG sources in packages/assets/brand and
// PNG app icons / splash / favicons for every app. Run: node scripts/build-brand.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (...p) => join(root, ...p);

export const COLORS = { leaf: '#0C8346', leafBright: '#34C27A', turmeric: '#FFC83D', ink: '#1F2421', white: '#FFFFFF' };

/**
 * The mark: two leaves and a bud (the pluck that makes Assam tea) rising from
 * a turmeric dot, the hub. Drawn on a 64 x 64 grid.
 */
export const MARK = {
  leftLeaf: 'M29.4 45.2C15.6 44.6 6.4 33.6 7.6 17.6c13.2 1.2 22.6 11.6 21.8 27.6Z',
  rightLeaf: 'M34.6 45.2c13.8-.6 23-11.6 21.8-27.6-13.2 1.2-22.6 11.6-21.8 27.6Z',
  bud: 'M32 33.6c-6.2-8.4-5.6-19.8 0-28.4 5.6 8.6 6.2 20 0 28.4Z',
  dot: { cx: 32, cy: 54.4, r: 4.8 },
};

const markSvg = (leaf, dot) =>
  `<path d="${MARK.leftLeaf}" fill="${leaf}"/><path d="${MARK.rightLeaf}" fill="${leaf}"/><path d="${MARK.bud}" fill="${leaf}"/><circle cx="${MARK.dot.cx}" cy="${MARK.dot.cy}" r="${MARK.dot.r}" fill="${dot}"/>`;

const svg = (inner, size = 64, viewBox = '0 0 64 64') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}">${inner}</svg>`;

/** The mark placed on a square canvas. `scale` is the share of the canvas the 64-grid occupies. */
function tile({ bg, leaf, dot, scale = 0.62, radius = 0, size = 1024 }) {
  const s = (size * scale) / 64;
  const offset = (size - 64 * s) / 2;
  const rect = bg ? `<rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/>` : '';
  return svg(`${rect}<g transform="translate(${offset} ${offset - size * 0.012}) scale(${s})">${markSvg(leaf, dot)}</g>`, size, `0 0 ${size} ${size}`);
}

// Alternative concepts, kept for the brand board.
const conceptB = svg(
  // F monogram whose two arms are leaves
  `<rect x="17" y="8" width="9" height="48" rx="4.5" fill="${COLORS.leaf}"/><path d="M26 10c14-3 24 2 28 10-10 5-21 4-28-2Z" fill="${COLORS.leaf}"/><path d="M26 29c10-2 17 1 20 7-7 4-15 3-20-1Z" fill="${COLORS.leaf}"/><circle cx="47" cy="51" r="4.8" fill="${COLORS.turmeric}"/>`,
);
const conceptC = svg(
  // Location pin holding a leaf
  `<path d="M32 60C20 46 12 36 12 25a20 20 0 0 1 40 0c0 11-8 21-20 35Z" fill="${COLORS.leaf}"/><path d="M23 33c-1-10 6-17 18-17 1 10-6 17-18 17Z" fill="${COLORS.white}"/><path d="M24 32c4-6 9-10 15-13" stroke="${COLORS.leaf}" stroke-width="2" stroke-linecap="round" fill="none"/>`,
);

async function png(svgString, file, size) {
  mkdirSync(dirname(file), { recursive: true });
  await sharp(Buffer.from(svgString), { density: 300 }).resize(size, size).png().toFile(file);
}

async function main() {
  const brand = out('packages', 'assets', 'brand');
  mkdirSync(brand, { recursive: true });
  writeFileSync(join(brand, 'mark.svg'), svg(markSvg(COLORS.leaf, COLORS.turmeric)));
  writeFileSync(join(brand, 'mark-white.svg'), svg(markSvg(COLORS.white, COLORS.turmeric)));
  writeFileSync(join(brand, 'mark-ink.svg'), svg(markSvg(COLORS.ink, COLORS.turmeric)));
  writeFileSync(join(brand, 'concept-b.svg'), conceptB);
  writeFileSync(join(brand, 'concept-c.svg'), conceptC);
  writeFileSync(join(brand, 'app-icon-customer.svg'), tile({ bg: COLORS.leaf, leaf: COLORS.white, dot: COLORS.turmeric, radius: 230 }));
  writeFileSync(join(brand, 'app-icon-rider.svg'), tile({ bg: COLORS.ink, leaf: COLORS.leafBright, dot: COLORS.turmeric, radius: 230 }));
  writeFileSync(join(brand, 'app-icon-admin.svg'), tile({ bg: COLORS.white, leaf: COLORS.ink, dot: COLORS.leaf, radius: 230 }));

  const apps = [
    { dir: 'customer', bg: COLORS.leaf, leaf: COLORS.white, dot: COLORS.turmeric },
    { dir: 'rider', bg: COLORS.ink, leaf: COLORS.leafBright, dot: COLORS.turmeric },
  ];
  for (const app of apps) {
    const images = out('apps', app.dir, 'assets', 'images');
    await png(tile({ ...app }), join(images, 'icon.png'), 1024);
    // Android adaptive icons are masked to roughly the middle two thirds.
    await png(tile({ leaf: app.leaf, dot: app.dot, scale: 0.44 }), join(images, 'android-icon-foreground.png'), 1024);
    await png(svg(`<rect width="64" height="64" fill="${app.bg}"/>`), join(images, 'android-icon-background.png'), 1024);
    await png(tile({ leaf: COLORS.white, dot: COLORS.white, scale: 0.44 }), join(images, 'android-icon-monochrome.png'), 1024);
    await png(tile({ leaf: app.leaf, dot: app.dot, scale: 0.9 }), join(images, 'splash-icon.png'), 512);
    await png(tile({ ...app, radius: 230 }), join(images, 'favicon.png'), 96);
  }

  // The admin Android app is a plain Android project, so its launcher icons are written straight into its res folder.
  const adminIcon = { bg: COLORS.white, leaf: COLORS.ink, dot: COLORS.leaf };
  const adminRes = out('apps', 'admin-android', 'app', 'src', 'main', 'res');
  for (const [density, size] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
    await png(tile({ ...adminIcon, radius: 230 }), join(adminRes, `mipmap-${density}`, 'ic_launcher.png'), size);
  }
  await png(tile({ leaf: adminIcon.leaf, dot: adminIcon.dot, scale: 0.44 }), join(adminRes, 'drawable-xxxhdpi', 'ic_launcher_foreground.png'), 432);
  await png(tile({ leaf: COLORS.white, dot: COLORS.white, scale: 0.44 }), join(adminRes, 'drawable-xxxhdpi', 'ic_launcher_monochrome.png'), 432);

  // Next.js picks these up as the favicon and Apple touch icon.
  writeFileSync(out('apps', 'web', 'src', 'app', 'icon.svg'), tile({ bg: COLORS.leaf, leaf: COLORS.white, dot: COLORS.turmeric, radius: 230 }));
  writeFileSync(out('apps', 'admin', 'src', 'app', 'icon.svg'), tile({ bg: COLORS.ink, leaf: COLORS.white, dot: COLORS.turmeric, radius: 230 }));
  await png(tile({ bg: COLORS.leaf, leaf: COLORS.white, dot: COLORS.turmeric }), out('apps', 'web', 'src', 'app', 'apple-icon.png'), 180);
  await png(tile({ bg: COLORS.leaf, leaf: COLORS.white, dot: COLORS.turmeric }), out('apps', 'web', 'public', 'og-icon.png'), 512);

  // Review sheet: the three concepts and the three app icons side by side.
  const cell = 360;
  const tiles = [
    tile({ bg: COLORS.white, leaf: COLORS.leaf, dot: COLORS.turmeric, size: cell }),
    svg(`<rect width="64" height="64" fill="#fff"/><g transform="translate(12 12) scale(0.62)">${conceptB.replace(/<\/?svg[^>]*>/g, '')}</g>`, cell),
    svg(`<rect width="64" height="64" fill="#fff"/><g transform="translate(12 12) scale(0.62)">${conceptC.replace(/<\/?svg[^>]*>/g, '')}</g>`, cell),
    tile({ bg: COLORS.leaf, leaf: COLORS.white, dot: COLORS.turmeric, radius: 80, size: cell }),
    tile({ bg: COLORS.ink, leaf: COLORS.leafBright, dot: COLORS.turmeric, radius: 80, size: cell }),
    tile({ bg: '#F2F4F1', leaf: COLORS.ink, dot: COLORS.leaf, radius: 80, size: cell }),
  ];
  const buffers = await Promise.all(tiles.map((t) => sharp(Buffer.from(t)).resize(cell, cell).png().toBuffer()));
  const sheet = process.argv[2];
  if (sheet) {
    await sharp({ create: { width: cell * 3 + 80, height: cell * 2 + 60, channels: 4, background: '#E9ECE8' } })
      .composite(buffers.map((input, i) => ({ input, left: 20 + (i % 3) * (cell + 20), top: 20 + Math.floor(i / 3) * (cell + 20) })))
      .png()
      .toFile(sheet);
  }
  console.log('Brand assets written.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
