// Builds the admin panel as a static site and copies it into the Android app that carries it.
// Run: npm run android:assets -w @freshlyhub/admin   (then build apps/admin-android with Gradle)
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const admin = join(root, 'apps', 'admin');
const site = join(admin, 'out');
const target = join(root, 'apps', 'admin-android', 'app', 'src', 'main', 'assets', 'web');

// ADMIN_EXPORT switches Next.js to a static export. NEXT_PUBLIC_DEMO_SIGN_IN opens the demo account on first launch.
const env = { ...process.env, ADMIN_EXPORT: '1', NEXT_PUBLIC_DEMO_SIGN_IN: process.env.NEXT_PUBLIC_DEMO_SIGN_IN ?? 'on' };
// Pass --copy-only to reuse the last export.
if (!process.argv.includes('--copy-only')) {
  const build = spawnSync('npx next build', { cwd: admin, env, stdio: 'inherit', shell: true });
  if (build.status !== 0) process.exit(build.status ?? 1);
}
if (!existsSync(join(site, 'index.html'))) {
  console.error('The export did not produce out/index.html.');
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
cpSync(site, target, { recursive: true });

// The panel asks for each page's data parts by a flat name, such as "__next.a.b.__PAGE__.txt",
// but the export stores them in nested folders ("__next.a/b/__PAGE__.txt"). Give them the names they are asked for.
function flatten(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const folder = join(dir, entry.name);
    if (!entry.name.startsWith('__next.')) {
      flatten(folder);
      continue;
    }
    const lift = (from, prefix) => {
      for (const inner of readdirSync(from, { withFileTypes: true })) {
        if (inner.isDirectory()) lift(join(from, inner.name), `${prefix}.${inner.name}`);
        else renameSync(join(from, inner.name), join(dir, `${prefix}.${inner.name}`));
      }
    };
    lift(folder, entry.name);
    rmSync(folder, { recursive: true, force: true });
  }
}
flatten(target);
console.log(`Copied the admin panel to ${target}`);
