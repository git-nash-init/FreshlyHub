// Assembles the download page for the three demo APKs into one folder that any static host can serve.
// Run: node scripts/build-download-site.mjs <output folder>     (APKs are read from builds/)
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
if (!out) {
  console.error('Give the output folder: node scripts/build-download-site.mjs <output folder>');
  process.exit(1);
}

const apps = [
  { key: 'customer', apk: 'FreshlyHub-customer-2.0.0.apk', icon: 'app-icon-customer.svg' },
  { key: 'partner', apk: 'FreshlyHub-partner-2.0.0.apk', icon: 'app-icon-rider.svg' },
  { key: 'admin', apk: 'FreshlyHub-admin-2.0.0.apk', icon: 'app-icon-admin.svg' },
];

mkdirSync(join(out, 'icons'), { recursive: true });
let page = readFileSync(join(root, 'apps', 'download', 'index.html'), 'utf8');
for (const app of apps) {
  const apk = join(root, 'builds', app.apk);
  if (!existsSync(apk)) {
    console.error(`Missing ${apk}. Build that app first.`);
    process.exit(1);
  }
  copyFileSync(apk, join(out, app.apk));
  page = page.replace(`{{${app.key}Size}}`, `${Math.round(statSync(apk).size / 1e6)} MB`);
  await sharp(join(root, 'packages', 'assets', 'brand', app.icon), { density: 300 })
    .resize(192, 192)
    .png()
    .toFile(join(out, 'icons', `${app.key}.png`));
}
writeFileSync(join(out, 'index.html'), page);
copyFileSync(join(root, 'apps', 'download', 'vercel.json'), join(out, 'vercel.json'));
console.log(`Download site written to ${out}`);
