// Assembles the download page and the three demo APKs into one folder that any static host can serve.
// Run: node scripts/build-download-site.mjs <output folder>     (APKs are read from builds/)
//
// apps/download/index.html works as it is when opened from this repo: its logos are drawn inside the page
// and its buttons point at ../../builds/. This script makes the copy for hosting, where the APKs sit beside the page.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
if (!out) {
  console.error('Give the output folder: node scripts/build-download-site.mjs <output folder>');
  process.exit(1);
}

const apks = ['FreshlyHub-customer-2.0.0.apk', 'FreshlyHub-partner-2.0.0.apk', 'FreshlyHub-admin-2.0.0.apk'];
const sizeOf = (apk) => `${Math.round(statSync(join(root, 'builds', apk)).size / 1e6)} MB`;

const missing = apks.filter((apk) => !existsSync(join(root, 'builds', apk)));
if (missing.length) {
  console.error(`Missing in builds/: ${missing.join(', ')}. Build those apps first.`);
  process.exit(1);
}

// Keep the sizes shown on the page true to the files, in the source page as well as the hosted copy.
const source = join(root, 'apps', 'download', 'index.html');
let page = readFileSync(source, 'utf8');
for (const apk of apks) {
  page = page.replace(new RegExp(`(<span class="size" data-apk="${apk.replaceAll('.', '\\.')}">)[^<]*`), `$1${sizeOf(apk)}`);
}
writeFileSync(source, page);

mkdirSync(out, { recursive: true });
for (const apk of apks) copyFileSync(join(root, 'builds', apk), join(out, apk));
writeFileSync(join(out, 'index.html'), page.replaceAll('../../builds/', ''));
copyFileSync(join(root, 'apps', 'download', 'vercel.json'), join(out, 'vercel.json'));
console.log(`Download site written to ${out}`);
