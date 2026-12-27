// Serves the download page and the APKs in builds/ on this computer only, to try the page before hosting it.
// Run: node scripts/serve-download-site.mjs        then open http://localhost:3200
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT ?? 3200);
// The page as it is hosted: the APKs sit beside it.
const page = () => readFileSync(join(root, 'apps', 'download', 'index.html'), 'utf8').replaceAll('../../builds/', '');

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  if (path === '/' || path === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end(page());
    return;
  }
  // Only the APK files by name: nothing else in the project is reachable.
  const name = path.slice(1);
  const file = join(root, 'builds', name);
  if (/^FreshlyHub-[a-z]+-[\d.]+\.apk$/.test(name) && existsSync(file)) {
    res.writeHead(200, {
      'content-type': 'application/vnd.android.package-archive',
      'content-disposition': `attachment; filename="${name}"`,
      'content-length': statSync(file).size,
    });
    createReadStream(file).pipe(res);
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}).listen(port, '127.0.0.1', () => console.log(`Download page on http://localhost:${port}`));
