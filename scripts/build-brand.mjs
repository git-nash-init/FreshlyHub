// Generates the FreshlyHub logo set from one vector mark: SVG sources in packages/assets/brand and
// the PNG app icons, splash icons and favicons for every app. Run: node scripts/build-brand.mjs
// Pass a file path to also write a review sheet: node scripts/build-brand.mjs sheet.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (...p) => join(root, ...p);

export const COLORS = { leaf: '#0C8346', leafBright: '#34C27A', ink: '#1F2421', white: '#FFFFFF' };

/**
 * The mark: a location pin whose upper edge sweeps out into a leaf tip, with the hub as the open
 * circle at its centre. One closed shape on a 1000 x 1000 grid. Keep it identical to MARK_PATH in
 * packages/assets/src/brand.ts, which the apps draw from.
 */
export const MARK_PATH =
  'M470 900C436 900 408 882 384 846C248 650 145 575 145 445C145 265 290 120 470 120C610 120 735 118 838 100C852 98 860 108 856 122C838 255 822 355 795 455C750 620 622 725 556 846C532 882 504 900 470 900Z' +
  'M470 290C384.4 290 315 359.4 315 445C315 530.6 384.4 600 470 600C555.6 600 625 530.6 625 445C625 359.4 555.6 290 470 290Z';
/** The middle of the mark's outline on its grid; the mark is placed by this point so it sits optically centred. */
const MARK_CENTRE = [500.5, 499];

/** How much of a canvas the mark's 1000 grid covers. The mark itself is about 80% of its grid. */
const SCALE = {
  tile: 0.7731, // app icons and favicons: the mark is 62% of the tile's height
  adaptive: 0.544, // Android adaptive layers: the mark stays inside the circle Android never crops
  splash: 1.12, // splash icon: the mark fills about 90% of its canvas
};
/** Corner radius of a rounded tile, as a share of its width. */
const RADIUS = 0.22;

const svg = (inner, size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${inner}</svg>`;

/** The mark on a square canvas, with an optional background tile. `rounded` gives the tile round corners. */
function tile({ bg, mark, scale = SCALE.tile, rounded = false, size = 1024 }) {
  const s = (size * scale) / 1000;
  const x = size / 2 - MARK_CENTRE[0] * s;
  const y = size / 2 - MARK_CENTRE[1] * s;
  const rect = bg ? `<rect width="${size}" height="${size}" rx="${rounded ? size * RADIUS : 0}" fill="${bg}"/>` : '';
  return svg(`${rect}<path transform="translate(${+x.toFixed(3)} ${+y.toFixed(3)}) scale(${+s.toFixed(5)})" d="${MARK_PATH}" fill="${mark}" fill-rule="evenodd"/>`, size);
}

async function pngBuffer(svgString, size, { opaque } = {}) {
  let image = sharp(Buffer.from(svgString), { density: 300 }).resize(size, size);
  // iOS and the Apple touch icon reject transparency, so full-square tiles are written without an alpha channel.
  if (opaque) image = image.flatten({ background: opaque });
  return image.png().toBuffer();
}

async function png(svgString, file, size, options) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, await pngBuffer(svgString, size, options));
}

/** Writes a .ico that holds one PNG per size (every current browser reads PNG entries). */
async function ico(svgFor, file, sizes = [16, 32, 48]) {
  const images = await Promise.all(sizes.map((size) => pngBuffer(svgFor(size), size)));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((size, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(size, at);
    header.writeUInt8(size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(images[i].length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += images[i].length;
  });
  writeFileSync(file, Buffer.concat([header, ...images]));
}

/** Each product wears the same mark on its own tile. */
const PRODUCTS = {
  customer: { bg: COLORS.leaf, mark: COLORS.white },
  rider: { bg: COLORS.ink, mark: COLORS.leafBright },
  admin: { bg: COLORS.white, mark: COLORS.ink },
};

async function main() {
  const brand = out('packages', 'assets', 'brand');
  mkdirSync(brand, { recursive: true });
  const bare = (mark) => tile({ mark, scale: 1, size: 1000 });
  writeFileSync(join(brand, 'mark.svg'), bare(COLORS.leaf));
  writeFileSync(join(brand, 'mark-white.svg'), bare(COLORS.white));
  writeFileSync(join(brand, 'mark-bright.svg'), bare(COLORS.leafBright));
  writeFileSync(join(brand, 'mark-ink.svg'), bare(COLORS.ink));
  for (const [name, colours] of Object.entries(PRODUCTS)) {
    writeFileSync(join(brand, `app-icon-${name}.svg`), tile({ ...colours, rounded: true }));
  }

  // The customer and partner apps are Expo apps: Expo turns these files into every Android and iOS icon size.
  for (const name of ['customer', 'rider']) {
    const colours = PRODUCTS[name];
    const images = out('apps', name, 'assets', 'images');
    await png(tile(colours), join(images, 'icon.png'), 1024, { opaque: colours.bg });
    await png(tile({ mark: colours.mark, scale: SCALE.adaptive }), join(images, 'android-icon-foreground.png'), 1024);
    await png(svg(`<rect width="64" height="64" fill="${colours.bg}"/>`, 64), join(images, 'android-icon-background.png'), 1024, { opaque: colours.bg });
    await png(tile({ mark: COLORS.white, scale: SCALE.adaptive }), join(images, 'android-icon-monochrome.png'), 1024);
    await png(tile({ mark: colours.mark, scale: SCALE.splash }), join(images, 'splash-icon.png'), 512);
    await png(tile({ ...colours, rounded: true }), join(images, 'favicon.png'), 96);
  }

  // Google Play listing icons: 512 px, a full square with no transparency. Play rounds the corners itself.
  for (const [name, file] of [['customer', 'play-icon-customer.png'], ['rider', 'play-icon-partner.png']]) {
    await png(tile(PRODUCTS[name]), join(brand, 'store', file), 512, { opaque: PRODUCTS[name].bg });
  }

  // The admin Android app is a plain Android project, so its launcher icons are written straight into its res folder.
  const adminRes = out('apps', 'admin-android', 'app', 'src', 'main', 'res');
  for (const [density, size] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
    await png(tile({ ...PRODUCTS.admin, rounded: true }), join(adminRes, `mipmap-${density}`, 'ic_launcher.png'), size);
  }
  await png(tile({ mark: PRODUCTS.admin.mark, scale: SCALE.adaptive }), join(adminRes, 'drawable-xxxhdpi', 'ic_launcher_foreground.png'), 432);
  await png(tile({ mark: COLORS.white, scale: SCALE.adaptive }), join(adminRes, 'drawable-xxxhdpi', 'ic_launcher_monochrome.png'), 432);

  // Next.js picks these up as the favicon and Apple touch icon. The website wears the customer tile;
  // the admin panel wears an ink tile, so the two browser tabs are easy to tell apart.
  const web = PRODUCTS.customer;
  const adminWeb = { bg: COLORS.ink, mark: COLORS.white };
  writeFileSync(out('apps', 'web', 'src', 'app', 'icon.svg'), tile({ ...web, rounded: true }));
  writeFileSync(out('apps', 'admin', 'src', 'app', 'icon.svg'), tile({ ...adminWeb, rounded: true }));
  await ico((size) => tile({ ...web, rounded: true, size }), out('apps', 'web', 'src', 'app', 'favicon.ico'));
  await ico((size) => tile({ ...adminWeb, rounded: true, size }), out('apps', 'admin', 'src', 'app', 'favicon.ico'));
  await png(tile(web), out('apps', 'web', 'src', 'app', 'apple-icon.png'), 180, { opaque: web.bg });
  await png(tile(web), out('apps', 'web', 'public', 'og-icon.png'), 512, { opaque: web.bg });

  // Review sheet: the mark in its colours, then the three app icons.
  const sheet = process.argv[2];
  if (sheet) {
    const cell = 360;
    const tiles = [
      tile({ bg: COLORS.white, mark: COLORS.leaf, size: cell }),
      tile({ bg: COLORS.leaf, mark: COLORS.white, size: cell }),
      tile({ bg: COLORS.ink, mark: COLORS.leafBright, size: cell }),
      ...Object.values(PRODUCTS).map((colours) => tile({ ...colours, rounded: true, size: cell })),
    ];
    const buffers = await Promise.all(tiles.map((t) => pngBuffer(t, cell)));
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
