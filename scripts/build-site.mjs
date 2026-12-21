import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEMO = path.join(ROOT, 'demo');
const DIST = path.join(ROOT, 'dist');
const SITE = path.join(ROOT, 'site');
const SITE_DIST = path.join(SITE, 'dist');

const DEFAULT_BASE_URL = 'https://kineframe.netlify.app/';
const RAW_SITE_URL = (
  process.env.SITE_URL ||
  (process.env.NETLIFY === 'true' ? process.env.URL : '') ||
  ''
).trim();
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

/llms.txt
  Cache-Control: public, max-age=3600
`;

function rewriteHtml(html) {
  let out = html
    .replaceAll('href="../dist/', 'href="/dist/')
    .replaceAll('href="./favicon.svg"', 'href="/favicon.svg"')
    .replaceAll('href="./grid/', 'href="/grid/')
    .replaceAll('src="./grid/', 'src="/grid/')
    .replaceAll('src="./manifest-data.js"', 'src="/manifest-data.js"')
    .replaceAll('`./previews/pro/', '`/previews/pro/')
    .replaceAll('href="./index.html#', 'href="/#')
    .replaceAll('href="./index.html"', 'href="/"')
    .replaceAll('href="./docs.html#', 'href="/docs/#')
    .replaceAll('href="./docs.html"', 'href="/docs/"')
    .replaceAll('href="./cheatsheet.html#', 'href="/cheatsheet/#')
    .replaceAll('href="./cheatsheet.html"', 'href="/cheatsheet/"')
    .replaceAll('href="../DOCUMENTATION.md"', 'href="https://github.com/AmitDeka/Kineframe/blob/main/DOCUMENTATION.md"')
    .replaceAll('href="../CHANGELOG.md"', 'href="https://github.com/AmitDeka/Kineframe/blob/main/CHANGELOG.md"')
    .replaceAll('href="../manifest.json"', 'href="https://github.com/AmitDeka/Kineframe/blob/main/manifest.json"')
    .replaceAll('href="../LICENSE"', 'href="https://github.com/AmitDeka/Kineframe/blob/main/LICENSE"');

  if (NORMALIZED_SITE_URL) {
    out = out.replaceAll(DEFAULT_BASE_URL, NORMALIZED_SITE_URL);
  }

  return out;
}

function rewriteSeoFile(content) {
  if (!NORMALIZED_SITE_URL) return content;
  return content.replaceAll(DEFAULT_BASE_URL, NORMALIZED_SITE_URL);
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

  // Output /docs/ and /cheatsheet/ folder indexes so Netlify Pretty URLs serve 200 with zero 301s
  const indexHtml = await fs.readFile(path.join(SITE, 'index.html'), 'utf8');
  await fs.writeFile(path.join(SITE, 'index.html'), rewriteHtml(indexHtml), 'utf8');

  for (const name of ['docs', 'cheatsheet']) {
    const srcHtmlPath = path.join(SITE, `${name}.html`);
    const html = await fs.readFile(srcHtmlPath, 'utf8');
    const dir = path.join(SITE, name);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'index.html'), rewriteHtml(html), 'utf8');
    await fs.rm(srcHtmlPath);
  }

  for (const file of ['robots.txt', 'sitemap.xml', 'llms.txt']) {
    const filePath = path.join(SITE, file);
    const content = await fs.readFile(filePath, 'utf8');
    await fs.writeFile(filePath, rewriteSeoFile(content), 'utf8');
  }

  await fs.writeFile(path.join(SITE, '_headers'), HEADERS_CONTENT, 'utf8');

  console.log(`Built static site output in ./site/`);
  console.log(`  SEO base URL: ${NORMALIZED_SITE_URL || `${DEFAULT_BASE_URL} (set SITE_URL or Netlify URL env var to override)`}`);
}

buildSite().catch((err) => {
  console.error(err);
  process.exit(1);
});
