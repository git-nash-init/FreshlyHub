#!/usr/bin/env node
/**
 * FreshlyHub product-photo pipeline.
 *
 * Source: Wikimedia Commons API only. Every photo is CC0, public domain, CC BY or CC BY-SA.
 * The chosen Commons file for each image key is locked in scripts/image-manifest.json, so a
 * rerun is deterministic and (thanks to scripts/.cache) does not refetch anything.
 *
 * Usage (from the repo root):
 *   npm run images                      build: download locked files, write WebPs, maps, credits, contact sheets
 *   npm run images -- search [keys...]  search Commons for keys that have no file yet (or the keys given)
 *                                       and write candidate sheets to scripts/.cache/cand-*.png
 *                                       (--limit=10 per key, --offset=10 for the next ones, --sheet=name, --force)
 *   npm run images -- view key:3 key:7  bigger side-by-side look at single candidates (scripts/.cache/view-*.png)
 *   npm run images -- pick key=3 ...    lock candidate number 3 for a key (key=null clears it)
 *   npm run images -- list key          print the cached candidates for a key
 *   npm run images -- sheets            only rebuild the contact sheets from the existing WebPs
 *   npm run images -- cats Prefix ...   list Commons categories starting with a prefix (for "category:" queries)
 *
 * Manifest entry: { "query": "...", "file": "File:Exact Title.jpg" | null, "crop": "centre" | "attention" | "entropy" }
 *   query  Commons search terms, or "category:Some category" to list a Commons category instead of searching.
 *          Several parts can be joined with "|".
 *   crop   how sharp picks the cover crop. Compass points (north, south, east, west...) are accepted too.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const CACHE = path.join(HERE, '.cache');
const API_CACHE = path.join(CACHE, 'api');
const ORIG_CACHE = path.join(CACHE, 'orig');
const CAND_CACHE = path.join(CACHE, 'candidates');
const INFO_CACHE = path.join(CACHE, 'info');
const MANIFEST = path.join(HERE, 'image-manifest.json');
const CATALOG = path.join(ROOT, 'packages/core/src/data/catalog.ts');
const IMAGES_DIR = path.join(ROOT, 'packages/assets/images');
const ASSETS_SRC = path.join(ROOT, 'packages/assets/src');
const PUBLIC_DIRS = [path.join(ROOT, 'apps/web/public/img'), path.join(ROOT, 'apps/admin/public/img')];
const CREDITS = path.join(ROOT, 'docs/image-credits.md');

const API = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT = 'FreshlyHubImageFetcher/1.0 (local development script)';
const THUMB_WIDTH = 1000;
const MIN_SHORT_SIDE = 700;
const REQUEST_GAP_MS = 1000;
const MAX_GAP_MS = 12_000;
const MAX_RETRIES = 6;
const CANDIDATES_PER_KEY = 8;
const CATEGORY_PAGES = 2;
const QUALITY = 80;

/** Output size per kind of key. */
const sizeFor = (key) => {
  if (key.startsWith('banner-')) return { width: 1400, height: 700 };
  if (key.startsWith('store-')) return { width: 960, height: 600 };
  return { width: 640, height: 640 };
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const sha1 = (text) => createHash('sha1').update(text).digest('hex');
const posix = (p) => p.split(path.sep).join('/');

/* ------------------------------------------------------------------ network */

let lastRequestAt = 0;
let gap = REQUEST_GAP_MS;
let calm = 0;
/**
 * One request at a time, at least REQUEST_GAP_MS apart. When the server answers 429 the gap widens
 * (up to MAX_GAP_MS) and only narrows again after a run of successful requests.
 */
async function politeFetch(url) {
  const wait = lastRequestAt + gap - Date.now();
  if (wait > 0) await sleep(wait);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT, 'Accept-Encoding': 'gzip' } });
    if (res.status === 429) {
      gap = Math.min(gap * 2, MAX_GAP_MS);
      calm = 0;
    } else if ((calm += 1) >= 20) {
      gap = Math.max(REQUEST_GAP_MS, Math.round(gap * 0.8));
      calm = 0;
    }
    return res;
  } finally {
    lastRequestAt = Date.now();
  }
}

const backoff = (attempt, base) => Math.min(base * 2 ** attempt, 120_000) + Math.floor(Math.random() * 1000);

/** Commons API call with on-disk cache, exponential backoff and a long wait when search is too busy. */
async function api(params) {
  const query = new URLSearchParams({ format: 'json', formatversion: '2', ...params }).toString();
  const cacheFile = path.join(API_CACHE, `${sha1(query)}.json`);
  if (existsSync(cacheFile)) return JSON.parse(await readFile(cacheFile, 'utf8'));

  for (let attempt = 0; ; attempt += 1) {
    let problem;
    let delay = backoff(attempt, 2000);
    try {
      const res = await politeFetch(`${API}?${query}`);
      if (res.status === 429 || res.status >= 500) {
        problem = `HTTP ${res.status}`;
        const retryAfter = Number(res.headers.get('retry-after'));
        if (retryAfter > 0) delay = Math.max(delay, retryAfter * 1000);
      } else if (!res.ok) {
        throw Object.assign(new Error(`Commons API returned HTTP ${res.status}`), { fatal: true });
      } else {
        const json = await res.json();
        if (!json.error) {
          await mkdir(API_CACHE, { recursive: true });
          await writeFile(cacheFile, JSON.stringify(json));
          return json;
        }
        if (json.error.code === 'cirrussearch-too-busy-error') {
          problem = 'search too busy';
          delay = 30_000 + Math.floor(Math.random() * 30_000);
        } else if (json.error.code === 'ratelimited' || json.error.code === 'maxlag') {
          problem = json.error.code;
          delay = Math.max(delay, 10_000);
        } else {
          throw Object.assign(new Error(`Commons API error ${json.error.code}: ${json.error.info}`), { fatal: true });
        }
      }
    } catch (error) {
      if (error.fatal) throw error;
      problem = error.message;
    }
    if (attempt >= MAX_RETRIES) throw new Error(`Commons API failed after ${MAX_RETRIES + 1} tries (${problem})`);
    console.log(`    ${problem}; retry ${attempt + 1}/${MAX_RETRIES} in ${Math.round(delay / 1000)} s`);
    await sleep(delay);
  }
}

/** Downloads a thumbnail once and keeps it in the cache. Returns the cached file path. */
async function download(url, title) {
  const ext = (path.extname(new URL(url).pathname) || '.jpg').toLowerCase();
  const file = path.join(ORIG_CACHE, `${sha1(`${title}@${THUMB_WIDTH}`)}${ext}`);
  if (existsSync(file)) return file;
  for (let attempt = 0; ; attempt += 1) {
    let problem;
    let delay = backoff(attempt, 2000);
    try {
      const res = await politeFetch(url);
      if (res.ok) {
        await mkdir(ORIG_CACHE, { recursive: true });
        await writeFile(file, Buffer.from(await res.arrayBuffer()));
        return file;
      }
      if (res.status !== 429 && res.status < 500) throw Object.assign(new Error(`HTTP ${res.status} for ${url}`), { fatal: true });
      problem = `HTTP ${res.status}`;
      const retryAfter = Number(res.headers.get('retry-after'));
      if (retryAfter > 0) delay = Math.max(delay, retryAfter * 1000);
    } catch (error) {
      if (error.fatal) throw error;
      problem = error.message;
    }
    if (attempt >= MAX_RETRIES) throw new Error(`Download failed after ${MAX_RETRIES + 1} tries (${problem}): ${url}`);
    console.log(`    ${problem}; retry ${attempt + 1}/${MAX_RETRIES} in ${Math.round(delay / 1000)} s`);
    await sleep(delay);
  }
}

/* ------------------------------------------------------------------ Commons */

const IMAGE_INFO = { prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime', iiurlwidth: String(THUMB_WIDTH) };

const stripHtml = (html = '') =>
  String(html)
    .replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();

/** CC0, public domain, CC BY and CC BY-SA (any version) only. */
function licenseAllowed(shortName = '') {
  const name = shortName.toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!name) return false;
  if (/\bnc\b|\bnd\b|gfdl|fair use|copyright/.test(name)) return false;
  if (/^(cc0|cc zero)/.test(name)) return true;
  if (/^(public domain|pd($| )|pdm)/.test(name)) return true;
  return /^cc by( sa)?( \d|$)/.test(name);
}

/** Flattens an API page into the fields we use; returns undefined when there is no image info. */
function toCandidate(page) {
  const info = page.imageinfo?.[0];
  if (!info) return undefined;
  const meta = info.extmetadata ?? {};
  return {
    title: page.title,
    index: page.index ?? 0,
    width: info.width,
    height: info.height,
    mime: info.mime,
    thumbUrl: info.thumburl,
    pageUrl: info.descriptionurl,
    license: stripHtml(meta.LicenseShortName?.value),
    licenseUrl: meta.LicenseUrl?.value ?? '',
    author: stripHtml(meta.Artist?.value) || stripHtml(meta.Credit?.value) || 'Unknown',
    description: stripHtml(meta.ImageDescription?.value).slice(0, 160),
    assessments: stripHtml(meta.Assessments?.value),
  };
}

function rejectReason(candidate, key) {
  if (!licenseAllowed(candidate.license)) return `license "${candidate.license || 'none'}"`;
  if (!['image/jpeg', 'image/png'].includes(candidate.mime)) return `type ${candidate.mime}`;
  if (Math.min(candidate.width, candidate.height) < MIN_SHORT_SIDE) return `too small (${candidate.width}x${candidate.height})`;
  if (!candidate.thumbUrl) return 'no thumbnail';
  const ratio = candidate.width / candidate.height;
  const wide = key.startsWith('banner-') || key.startsWith('store-');
  if (wide ? ratio < 1.1 || ratio > 3.2 : ratio < 0.5 || ratio > 2.1) return `awkward shape (${ratio.toFixed(2)})`;
  return undefined;
}

/** Commons marks its best photos (featured, quality, valued); those go first, then large originals. */
const rank = (candidate) => (candidate.assessments ? 2 : 0) + (candidate.width * candidate.height >= 6e6 ? 1 : 0);

/** All files of one Commons category (newest first, up to CATEGORY_PAGES requests of 50). */
async function categoryFiles(category) {
  const pages = [];
  let more = {};
  for (let page = 0; page < CATEGORY_PAGES && more; page += 1) {
    const json = await api({ action: 'query', generator: 'categorymembers', gcmtitle: `Category:${category}`, gcmtype: 'file', gcmlimit: '50', gcmsort: 'timestamp', gcmdir: 'desc', ...IMAGE_INFO, ...more });
    pages.push(...(json.query?.pages ?? []));
    more = json.continue;
  }
  return pages.map(toCandidate).filter(Boolean);
}

/**
 * Runs the manifest query. Parts are separated by "|"; each part is either full-text search terms
 * or "category:Name", which lists a Commons category (useful when search is too busy).
 */
async function findCandidates(key, query) {
  const seen = new Set();
  const kept = [];
  let total = 0;
  for (const part of query.split('|').map((p) => p.trim()).filter(Boolean)) {
    const category = /^category:(.+)$/i.exec(part);
    let found;
    if (category) {
      found = await categoryFiles(category[1].trim());
      found = found.map((c, i) => ({ c, i })).sort((a, b) => rank(b.c) - rank(a.c) || a.i - b.i).map((x) => x.c);
    } else {
      const json = await api({ action: 'query', generator: 'search', gsrnamespace: '6', gsrlimit: '40', gsrsearch: `${part} filetype:bitmap`, ...IMAGE_INFO });
      found = (json.query?.pages ?? []).map(toCandidate).filter(Boolean).sort((a, b) => a.index - b.index);
    }
    for (const candidate of found) {
      if (seen.has(candidate.title)) continue;
      seen.add(candidate.title);
      total += 1;
      if (!rejectReason(candidate, key)) kept.push(candidate);
    }
  }
  return { kept, rejected: total - kept.length, total };
}

/** Category names starting with a prefix, with their file counts (helps to write "category:" queries). */
async function commandCats(args) {
  for (const prefix of args) {
    const json = await api({ action: 'query', list: 'allcategories', acprefix: prefix, aclimit: '60', acprop: 'size' });
    const rows = (json.query?.allcategories ?? []).filter((c) => c.files > 0);
    console.log(`${prefix}: ${rows.map((c) => `${c.category} (${c.files})`).join('; ') || 'nothing'}`);
  }
}

/**
 * Image info for exact file titles (the locked files). Each title is cached on its own, and the
 * titles still unknown are asked for in batches, so a full build needs only a few API calls.
 */
async function fileInfos(titles) {
  const infoFile = (title) => path.join(INFO_CACHE, `${sha1(title)}.json`);
  const result = new Map();
  const unknown = [];
  for (const title of new Set(titles)) {
    if (existsSync(infoFile(title))) result.set(title, JSON.parse(await readFile(infoFile(title), 'utf8')));
    else unknown.push(title);
  }
  await mkdir(INFO_CACHE, { recursive: true });
  for (let i = 0; i < unknown.length; i += 25) {
    const batch = unknown.slice(i, i + 25);
    const json = await api({ action: 'query', titles: batch.join('|'), ...IMAGE_INFO });
    const renamed = new Map((json.query?.normalized ?? []).map((n) => [n.to, n.from]));
    for (const page of json.query?.pages ?? []) {
      const info = page.missing ? undefined : toCandidate(page);
      if (!info) continue;
      const asked = renamed.get(page.title) ?? page.title;
      result.set(asked, info);
      await writeFile(infoFile(asked), JSON.stringify(info));
    }
  }
  return result;
}

/* ------------------------------------------------------------------ catalogue + manifest */

const unescapeTs = (text) => text.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16))).replace(/\\'/g, "'");

/** Every image key the catalogue refers to, with a human name for the credits table. */
async function catalogueKeys() {
  const source = await readFile(CATALOG, 'utf8');
  const names = new Map();
  for (const m of source.matchAll(/\bp\('([^']+)',\s*'((?:[^'\\]|\\.)*)'/g)) names.set(m[1], unescapeTs(m[2]));
  for (const m of source.matchAll(/name: '((?:[^'\\]|\\.)*)'[^\n]*image: '(cat-[^']+)'/g)) names.set(m[2], `${unescapeTs(m[1])} (category)`);
  for (const m of source.matchAll(/title: '((?:[^'\\]|\\.)*)'[^\n]*image: '(banner-[^']+)'/g)) names.set(m[2], `${unescapeTs(m[1])} (banner)`);
  for (const m of source.matchAll(/name: '((?:[^'\\]|\\.)*)'[^}]*?image: '(store-[^']+)'/g)) names.set(m[2], `${unescapeTs(m[1])} (store)`);
  return names;
}

async function readManifest() {
  return existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, 'utf8')) : {};
}

async function writeManifest(manifest) {
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
}

const candidateFile = (key) => path.join(CAND_CACHE, `${key}.json`);
async function readCandidates(key) {
  return existsSync(candidateFile(key)) ? JSON.parse(await readFile(candidateFile(key), 'utf8')) : undefined;
}

/* ------------------------------------------------------------------ imaging */

const COMPASS = new Set(['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'top', 'bottom', 'left', 'right']);
function cropPosition(crop = 'centre') {
  if (crop === 'attention') return sharp.strategy.attention;
  if (crop === 'entropy') return sharp.strategy.entropy;
  if (COMPASS.has(crop)) return crop;
  return 'centre';
}

function cover(file, { width, height }, crop) {
  return sharp(file).rotate().resize(width, height, { fit: 'cover', position: cropPosition(crop) });
}

const escapeXml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Grid of labelled tiles. tiles: [{ input: Buffer|path, label, ratio }] where ratio = height / width.
 * Writes PNG files named `${prefix}-${n}.png` and returns their paths.
 */
async function contactSheets(tiles, { prefix, columns, rows, tileWidth }) {
  for (const name of existsSync(CACHE) ? await readdir(CACHE) : []) {
    if (name.startsWith(`${prefix}-`) && name.endsWith('.png')) await rm(path.join(CACHE, name));
  }
  await mkdir(CACHE, { recursive: true });
  const gap = 8;
  const labelHeight = 22;
  const written = [];
  for (let start = 0, sheet = 1; start < tiles.length; start += columns * rows, sheet += 1) {
    const page = tiles.slice(start, start + columns * rows);
    const tileHeight = Math.round(tileWidth * Math.max(...page.map((t) => t.ratio ?? 1)));
    const cellW = tileWidth + gap;
    const cellH = tileHeight + labelHeight + gap;
    const sheetW = columns * cellW + gap;
    const sheetH = Math.ceil(page.length / columns) * cellH + gap;
    const layers = [];
    let labels = '';
    for (const [i, tile] of page.entries()) {
      const left = gap + (i % columns) * cellW;
      const top = gap + Math.floor(i / columns) * cellH;
      const h = Math.round(tileWidth * (tile.ratio ?? 1));
      if (tile.input) {
        layers.push({ input: await sharp(tile.input).resize(tileWidth, h, { fit: 'cover' }).png().toBuffer(), left, top });
      }
      labels += `<text x="${left + tileWidth / 2}" y="${top + tileHeight + 16}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${tile.label.length * 7 > tileWidth ? 10 : 13}" fill="#111">${escapeXml(tile.label)}</text>`;
      if (!tile.input) labels += `<rect x="${left}" y="${top}" width="${tileWidth}" height="${h}" fill="#e5e7eb"/>`;
    }
    layers.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${sheetW}" height="${sheetH}">${labels}</svg>`), left: 0, top: 0 });
    const out = path.join(CACHE, `${prefix}-${String(sheet).padStart(2, '0')}.png`);
    await sharp({ create: { width: sheetW, height: sheetH, channels: 3, background: '#ffffff' } }).composite(layers).png().toFile(out);
    written.push(out);
  }
  return written;
}

/* ------------------------------------------------------------------ commands */

const thumbCachePath = (candidate) =>
  path.join(ORIG_CACHE, `${sha1(`${candidate.title}@${THUMB_WIDTH}`)}${(path.extname(new URL(candidate.thumbUrl).pathname) || '.jpg').toLowerCase()}`);

const numberArg = (args, name, fallback) => {
  const arg = args.find((a) => a.startsWith(`--${name}=`));
  return arg ? Number(arg.split('=')[1]) : fallback;
};

async function commandSearch(args) {
  const manifest = await readManifest();
  const limit = numberArg(args, 'limit', CANDIDATES_PER_KEY);
  const offset = numberArg(args, 'offset', 0);
  const named = args.filter((a) => !a.startsWith('--'));
  const keys = named.length ? named : Object.keys(manifest).filter((key) => !manifest[key].file && manifest[key].query);
  await mkdir(CAND_CACHE, { recursive: true });

  const failed = [];
  const tiles = [];
  for (const key of keys) {
    const entry = manifest[key];
    if (!entry?.query) {
      console.log(`${key}: no query in the manifest, skipped`);
      continue;
    }
    try {
      let stored = await readCandidates(key);
      if (stored?.query !== entry.query || args.includes('--force')) {
        process.stdout.write(`${key}: "${entry.query}" ... `);
        const { kept, rejected, total } = await findCandidates(key, entry.query);
        console.log(`${total} found, ${rejected} rejected, ${kept.length} usable`);
        stored = { query: entry.query, candidates: kept };
        await writeFile(candidateFile(key), `${JSON.stringify(stored, null, 2)}\n`);
      }
      // One sheet row per key so the candidates can be compared side by side.
      const size = sizeFor(key);
      for (let i = offset; i < offset + limit; i += 1) {
        const candidate = stored.candidates[i];
        const file = candidate && (await download(candidate.thumbUrl, candidate.title));
        tiles.push({
          input: file ? await cover(file, size, entry.crop).png().toBuffer() : undefined,
          label: file ? `${key} #${i + 1}` : `${key} -`,
          ratio: size.height / size.width,
        });
      }
    } catch (error) {
      console.log(`${key}: failed: ${error.message}`);
      failed.push(key);
    }
  }

  const prefixArg = args.find((a) => a.startsWith('--sheet='));
  const prefix = prefixArg ? prefixArg.split('=')[1] : 'cand';
  const sheets = await contactSheets(tiles, { prefix, columns: limit, rows: 5, tileWidth: limit > 8 ? 124 : 150 });
  console.log(`\nCandidate sheets: ${sheets.length} in ${posix(path.relative(ROOT, CACHE))}/${prefix}-*.png`);
  if (failed.length) console.log(`Search failed for: ${failed.join(', ')} (rerun to retry)`);
}

/** Larger side-by-side look at chosen candidates: view fv-tomato:3 fv-tomato:7 ... */
async function commandView(args) {
  const manifest = await readManifest();
  const tiles = [];
  for (const arg of args.filter((a) => !a.startsWith('--'))) {
    const [key, number] = arg.split(':');
    const candidate = (await readCandidates(key))?.candidates[Number(number) - 1];
    if (!candidate) throw new Error(`No candidate ${arg}`);
    const size = sizeFor(key);
    const file = await download(candidate.thumbUrl, candidate.title);
    tiles.push({ input: await cover(file, size, manifest[key]?.crop).png().toBuffer(), label: `${key} #${number}`, ratio: size.height / size.width });
  }
  const sheets = await contactSheets(tiles, { prefix: 'view', columns: numberArg(args, 'columns', 4), rows: 3, tileWidth: numberArg(args, 'width', 300) });
  console.log(sheets.map((x) => posix(path.relative(ROOT, x))).join('\n'));
}

async function commandList(args) {
  for (const key of args) {
    const stored = await readCandidates(key);
    if (!stored) {
      console.log(`${key}: no candidates cached (run "search ${key}")`);
      continue;
    }
    console.log(`${key}: "${stored.query}"`);
    stored.candidates.slice(0, 40).forEach((c, i) => console.log(`  #${i + 1} ${c.title} | ${c.width}x${c.height} | ${c.license} | ${c.author.slice(0, 40)} | ${c.description.slice(0, 80)}`));
  }
}

async function commandPick(args) {
  const manifest = await readManifest();
  for (const arg of args) {
    const [key, value] = arg.split('=');
    if (!manifest[key]) throw new Error(`Unknown key "${key}"`);
    if (value === 'null' || value === '0') {
      manifest[key].file = null;
      console.log(`${key}: cleared`);
      continue;
    }
    const stored = await readCandidates(key);
    const candidate = stored?.candidates[Number(value) - 1];
    if (!candidate) throw new Error(`No candidate #${value} for "${key}"`);
    manifest[key].file = candidate.title;
    console.log(`${key}: ${candidate.title}`);
  }
  await writeManifest(manifest);
}

async function buildFinalSheets(keys) {
  const groups = [
    ['contact-products', keys.filter((k) => !/^(banner|store)-/.test(k)), { columns: 6, rows: 4, tileWidth: 200 }],
    ['contact-banners', keys.filter((k) => k.startsWith('banner-')), { columns: 2, rows: 2, tileWidth: 600 }],
    ['contact-stores', keys.filter((k) => k.startsWith('store-')), { columns: 3, rows: 2, tileWidth: 400 }],
  ];
  const written = [];
  for (const [prefix, group, layout] of groups) {
    const tiles = group.map((key) => {
      const size = sizeFor(key);
      return { input: path.join(IMAGES_DIR, `${key}.webp`), label: key, ratio: size.height / size.width };
    });
    written.push(...(await contactSheets(tiles, { prefix, ...layout })));
  }
  return written;
}

async function commandBuild() {
  const manifest = await readManifest();
  const names = await catalogueKeys();
  const unknown = Object.keys(manifest).filter((key) => !names.has(key));
  const unlisted = [...names.keys()].filter((key) => !manifest[key]);
  if (unknown.length) console.log(`Manifest keys not in the catalogue (ignored): ${unknown.join(', ')}`);
  if (unlisted.length) console.log(`Catalogue keys missing from the manifest (no image): ${unlisted.join(', ')}`);

  await mkdir(IMAGES_DIR, { recursive: true });
  const done = [];
  const failed = [];
  const locked = [...names.keys()].sort().filter((key) => manifest[key]?.file);
  const infos = await fileInfos(locked.map((key) => manifest[key].file));
  for (const key of locked) {
    const entry = manifest[key];
    try {
      const info = infos.get(entry.file);
      if (!info) throw new Error('file not found on Commons');
      const reason = rejectReason(info, key);
      if (reason) throw new Error(`not acceptable: ${reason}`);
      const original = await download(info.thumbUrl, info.title);
      await cover(original, sizeFor(key), entry.crop).webp({ quality: QUALITY }).toFile(path.join(IMAGES_DIR, `${key}.webp`));
      done.push({ key, name: names.get(key), info });
    } catch (error) {
      failed.push(key);
      console.log(`${key}: ${error.message}`);
    }
  }
  const keys = done.map((d) => d.key);

  // Drop WebPs that no longer have a locked file, then mirror the set into the web apps.
  for (const name of await readdir(IMAGES_DIR)) {
    if (name.endsWith('.webp') && !keys.includes(name.slice(0, -5))) await rm(path.join(IMAGES_DIR, name));
  }
  for (const dir of PUBLIC_DIRS) {
    await mkdir(dir, { recursive: true });
    for (const name of await readdir(dir)) {
      if (name.endsWith('.webp') && !keys.includes(name.slice(0, -5))) await rm(path.join(dir, name));
    }
    for (const key of keys) await copyFile(path.join(IMAGES_DIR, `${key}.webp`), path.join(dir, `${key}.webp`));
  }

  await mkdir(ASSETS_SRC, { recursive: true });
  const header = '// Generated by scripts/fetch-images.mjs (npm run images). Do not edit by hand.\n';
  await writeFile(
    path.join(ASSETS_SRC, 'keys.ts'),
    `${header}export const IMAGE_KEYS = [\n${keys.map((k) => `  '${k}',\n`).join('')}] as const;\n\n` +
      'export type ImageKey = (typeof IMAGE_KEYS)[number];\n\n' +
      'export const hasImage = (key: string): boolean => (IMAGE_KEYS as readonly string[]).includes(key);\n\n' +
      'export const webImagePath = (key: string): string | undefined => (hasImage(key) ? `/img/${key}.webp` : undefined);\n',
  );
  await writeFile(
    path.join(ASSETS_SRC, 'native.ts'),
    `/* eslint-disable */\n${header}declare const require: (path: string) => number;\n\n` +
      `export const nativeImages: Record<string, number> = {\n${keys.map((k) => `  '${k}': require('../images/${k}.webp'),\n`).join('')}};\n`,
  );

  const cell = (text) => String(text).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
  const rows = done.map(({ key, name, info }) => {
    const license = info.licenseUrl ? `[${cell(info.license)}](${info.licenseUrl})` : cell(info.license);
    return `| \`${key}\` | ${cell(name)} | [${cell(info.title.replace(/^File:/, ''))}](${info.pageUrl}) | ${cell(info.author)} | ${license} |`;
  });
  await mkdir(path.dirname(CREDITS), { recursive: true });
  await writeFile(
    CREDITS,
    '# Image credits\n\n' +
      'All photos come from [Wikimedia Commons](https://commons.wikimedia.org/) under the licenses listed below and are stand-ins until the store\u2019s own photography is supplied.\n\n' +
      'This file is generated by `npm run images`; edit `scripts/image-manifest.json` instead.\n\n' +
      `| Key | Item | Commons file | Author | License |\n| --- | --- | --- | --- | --- |\n${rows.join('\n')}\n`,
  );

  const sheets = await buildFinalSheets(keys);
  const missing = [...names.keys()].filter((key) => !keys.includes(key)).sort();
  console.log(`\n${keys.length} of ${names.size} keys have an image.`);
  console.log(`Without an image (${missing.length}): ${missing.join(', ') || 'none'}`);
  if (failed.length) console.log(`Failed this run: ${failed.join(', ')}`);
  console.log(`Contact sheets: ${sheets.map((s) => posix(path.relative(ROOT, s))).join(', ')}`);
  if (failed.length) process.exitCode = 1;
}

async function commandSheets() {
  const keys = (await readdir(IMAGES_DIR)).filter((n) => n.endsWith('.webp')).map((n) => n.slice(0, -5)).sort();
  const sheets = await buildFinalSheets(keys);
  console.log(sheets.map((s) => posix(path.relative(ROOT, s))).join('\n'));
}

const [command = 'build', ...rest] = process.argv.slice(2);
const commands = { build: commandBuild, search: commandSearch, pick: commandPick, list: commandList, sheets: commandSheets, cats: commandCats, view: commandView };
if (!commands[command]) {
  console.error(`Unknown command "${command}". Use one of: ${Object.keys(commands).join(', ')}`);
  process.exit(1);
}
commands[command](rest).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
