// Adds the Linux x64 builds of native packages to package-lock.json.
//
// The lockfile was written on Windows, where npm records only the Windows build of packages that ship one binary
// per platform (Tailwind's engine, lightningcss, Next's compiler). A Linux host such as Vercel then installs
// nothing for them and the build fails. This adds the missing Linux entries, at the same version as the Windows
// ones, without changing anything else. Run it again after any install that rewrites the lockfile:
//
//   node scripts/lock-add-linux.mjs          add what is missing
//   node scripts/lock-add-linux.mjs --check  only report
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'package-lock.json');
const lock = JSON.parse(readFileSync(file, 'utf8'));
const check = process.argv.includes('--check');

// Windows package name -> the Linux (glibc) package that does the same job.
const toLinux = (name) => (/-win32-x64(-msvc)?$/.test(name) ? name.replace(/-win32-x64-msvc$/, '-linux-x64-gnu').replace(/-win32-x64$/, '-linux-x64') : null);

const missing = [];
for (const [path, entry] of Object.entries(lock.packages)) {
  const at = path.lastIndexOf('node_modules/');
  if (at < 0 || !entry.optional) continue;
  const linux = toLinux(path.slice(at + 'node_modules/'.length));
  if (!linux) continue;
  const linuxPath = path.slice(0, at + 'node_modules/'.length) + linux;
  if (!lock.packages[linuxPath]) missing.push({ linux, linuxPath, version: entry.version, like: entry });
}

if (!missing.length) {
  console.log('The lockfile already has the Linux builds.');
  process.exit(0);
}
if (check) {
  console.log(`Missing Linux builds:\n${missing.map((m) => `  ${m.linux}@${m.version}`).join('\n')}`);
  process.exit(1);
}

let added = 0;
for (const m of missing) {
  const res = await fetch(`https://registry.npmjs.org/${m.linux.replace('/', '%2f')}/${m.version}`, { headers: { 'User-Agent': 'npm-lock-repair' } });
  if (!res.ok) {
    console.log(`  skipped ${m.linux}@${m.version}: the registry has no such build (${res.status})`);
    continue;
  }
  const meta = await res.json();
  const entry = { version: m.version, resolved: meta.dist.tarball, integrity: meta.dist.integrity };
  if (meta.cpu) entry.cpu = meta.cpu;
  if (m.like.dev) entry.dev = true;
  if (meta.libc) entry.libc = meta.libc;
  if (meta.license) entry.license = meta.license;
  entry.optional = true;
  if (meta.os) entry.os = meta.os;
  if (meta.engines) entry.engines = meta.engines;
  lock.packages[m.linuxPath] = entry;
  added++;
  console.log(`  added ${m.linux}@${m.version}`);
}

// npm keeps the packages in path order.
lock.packages = Object.fromEntries(Object.entries(lock.packages).sort(([a], [b]) => a.localeCompare(b, 'en')));
writeFileSync(file, JSON.stringify(lock, null, 2) + '\n');
console.log(`Added ${added} Linux build${added === 1 ? '' : 's'} to package-lock.json.`);
