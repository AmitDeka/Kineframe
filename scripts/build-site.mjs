import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEMO = path.join(ROOT, 'demo');
const DIST = path.join(ROOT, 'dist');
const SITE = path.join(ROOT, 'site');
const SITE_DIST = path.join(SITE, 'dist');

const DEFAULT_BASE_URL = 'https://amitdeka.github.io/Kineframe/demo/';
const RAW_SITE_URL = (process.env.SITE_URL || '').trim();
const NORMALIZED_SITE_URL = RAW_SITE_URL
  ? `${RAW_SITE_URL.replace(/\/+$/, '')}/`
  : '';

const HEADERS_CONTENT = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY

/dist/*
  Cache-Control: public, max-age=31536000, immutable

/previews/*
  Cache-Control: public, max-age=604800

/grid/*
  Cache-Control: public, max-age=3600

/manifest-data.js
  Cache-Control: public, max-age=3600

/*.html
  Cache-Control: public, max-age=300

/robots.txt
  Cache-Control: public, max-age=3600

/sitemap.xml
  Cache-Control: public, max-age=3600
`;

function rewriteHtml(html) {
  let out = html
    .replaceAll('../dist/', './dist/')
    .replaceAll('href="./index.html#', 'href="/#')
    .replaceAll('href="./index.html"', 'href="/"')
    .replaceAll('href="./docs.html#', 'href="/docs#')
    .replaceAll('href="./docs.html"', 'href="/docs"')
    .replaceAll('href="./cheatsheet.html#', 'href="/cheatsheet#')
    .replaceAll('href="./cheatsheet.html"', 'href="/cheatsheet"');

  if (NORMALIZED_SITE_URL) {
    out = out
      .replaceAll(`${DEFAULT_BASE_URL}docs.html`, `${NORMALIZED_SITE_URL}docs`)
      .replaceAll(`${DEFAULT_BASE_URL}cheatsheet.html`, `${NORMALIZED_SITE_URL}cheatsheet`)
      .replaceAll(DEFAULT_BASE_URL, NORMALIZED_SITE_URL);
  }

  return out;
}

function rewriteSeoFile(content) {
  if (!NORMALIZED_SITE_URL) return content;
  return content
    .replaceAll(`${DEFAULT_BASE_URL}docs.html`, `${NORMALIZED_SITE_URL}docs`)
    .replaceAll(`${DEFAULT_BASE_URL}cheatsheet.html`, `${NORMALIZED_SITE_URL}cheatsheet`)
    .replaceAll(DEFAULT_BASE_URL, NORMALIZED_SITE_URL);
}

async function buildSite() {
  await fs.rm(SITE, { recursive: true, force: true });
  await fs.mkdir(SITE, { recursive: true });

  await fs.cp(DEMO, SITE, { recursive: true });
  await fs.cp(DIST, SITE_DIST, { recursive: true });

  // Verify zero Pro CSS files leaked into site/dist
  const catFiles = await fs.readdir(path.join(SITE_DIST, 'categories'));
  const forbidden = ['clip-reveals', 'elastic-back', 'ui-states', 'loaders', 'bounces', 'flips-3d'];
  const leaks = catFiles.filter((f) => forbidden.some((name) => f.startsWith(name)));
  if (leaks.length > 0) {
    throw new Error(`Pro/backlog files leaked into site/dist/categories: ${leaks.join(', ')}`);
  }

  for (const file of ['index.html', 'docs.html', 'cheatsheet.html']) {
    const filePath = path.join(SITE, file);
    const html = await fs.readFile(filePath, 'utf8');
    await fs.writeFile(filePath, rewriteHtml(html), 'utf8');
  }

  for (const file of ['robots.txt', 'sitemap.xml']) {
    const filePath = path.join(SITE, file);
    const content = await fs.readFile(filePath, 'utf8');
    await fs.writeFile(filePath, rewriteSeoFile(content), 'utf8');
  }

  await fs.writeFile(path.join(SITE, '_headers'), HEADERS_CONTENT, 'utf8');

  console.log(`Built Cloudflare site output in ./site/`);
  console.log(`  SEO base URL: ${NORMALIZED_SITE_URL || `${DEFAULT_BASE_URL} (set SITE_URL env var to override)`}`);
}

buildSite().catch((err) => {
  console.error(err);
  process.exit(1);
});
