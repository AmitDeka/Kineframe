import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import postcss from 'postcss';
import doiuse from 'doiuse';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const CAT_SRC = path.join(ROOT, 'src', 'categories');

const BANNED_PATTERNS = [
  { name: 'CSS linear() easing', regex: /\blinear\s*\(/i },
  { name: 'Houdini @property', regex: /@property\b/i },
  { name: 'Scroll-driven animation-timeline', regex: /\banimation-timeline\b/i },
  { name: 'Motion path offset-path', regex: /\boffset-path\b/i },
  { name: 'Standalone translate property', regex: /(^|[;\s{])translate\s*:/im },
  { name: 'Standalone rotate property', regex: /(^|[;\s{])rotate\s*:/im },
  { name: 'Standalone scale property', regex: /(^|[;\s{])scale\s*:/im },
];

function kb(bytes) {
  return `${(bytes / 1024).toFixed(2)} KB`;
}

async function check() {
  const errors = [];
  const warnings = [];

  // 1. Validate source category files
  const catFiles = (await fs.readdir(CAT_SRC)).filter((f) => f.endsWith('.css')).sort();
  const seenKeyframes = new Set();
  const seenClasses = new Set();

  for (const file of catFiles) {
    const css = await fs.readFile(path.join(CAT_SRC, file), 'utf8');
    const ast = postcss.parse(css, { from: file });

    const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, '');

    for (const rule of BANNED_PATTERNS) {
      if (rule.regex.test(cssNoComments)) {
        errors.push(`[${file}] Disallowed non-universal syntax found: ${rule.name}`);
      }
    }

    const localKeyframes = new Set();
    ast.walkAtRules('keyframes', (at) => {
      const name = at.params.trim();
      if (seenKeyframes.has(name)) {
        errors.push(`[${file}] Duplicate @keyframes name: ${name}`);
      }
      seenKeyframes.add(name);
      localKeyframes.add(name);
    });

    ast.nodes.forEach((node) => {
      if (node.type !== 'rule') return;
      const sel = node.selector.trim();
      if (/^\.kf-[a-z0-9-]+$/.test(sel)) {
        if (seenClasses.has(sel)) {
          errors.push(`[${file}] Duplicate class selector: ${sel}`);
        }
        seenClasses.add(sel);

        // Verify animation-name references exist locally (standalone category support)
        node.walkDecls('animation', (d) => {
          const animName = d.value.trim().split(/\s+/)[0];
          if (!localKeyframes.has(animName)) {
            errors.push(`[${file}] ${sel} references missing local @keyframes ${animName}`);
          }
        });
        node.walkDecls('animation-name', (d) => {
          const animName = d.value.trim();
          if (animName && !localKeyframes.has(animName)) {
            errors.push(`[${file}] ${sel} references missing local @keyframes ${animName}`);
          }
        });
      }
    });
  }

  // 2. Verify compiled bundles & print sizes
  const compatCss = await fs.readFile(path.join(DIST, 'kineframe.css'), 'utf8');
  const compatMinCss = await fs.readFile(path.join(DIST, 'kineframe.min.css'), 'utf8');
  const modernCss = await fs.readFile(path.join(DIST, 'kineframe.modern.css'), 'utf8');
  const modernMinCss = await fs.readFile(path.join(DIST, 'kineframe.modern.min.css'), 'utf8');

  const demoManifestPath = path.join(ROOT, 'demo', 'manifest-data.js');
  try {
    await fs.access(demoManifestPath);
  } catch {
    errors.push('Missing demo/manifest-data.js (required for offline file:// playground).');
  }

  // 2b. Verify zero Pro @keyframes or CSS rules leak into public dist/ or manifest-data.js
  const proCatalogPath = path.join(ROOT, 'scripts', 'pro-catalog.json');
  try {
    const proCatalog = JSON.parse(await fs.readFile(proCatalogPath, 'utf8'));
    const demoManifestJs = await fs.readFile(demoManifestPath, 'utf8');
    for (const proAnim of proCatalog.animations || []) {
      const kfPattern = new RegExp(`@keyframes\\s+${proAnim.className}\\b`);
      const clsPattern = new RegExp(`\\.${proAnim.className}\\b`);
      if (kfPattern.test(compatCss) || clsPattern.test(compatCss)) {
        errors.push(`Pro animation leaked into dist/kineframe.css: ${proAnim.className}`);
      }
      if (kfPattern.test(compatMinCss) || clsPattern.test(compatMinCss)) {
        errors.push(`Pro animation leaked into dist/kineframe.min.css: ${proAnim.className}`);
      }
    }
    if (demoManifestJs.includes('"@keyframes') || demoManifestJs.includes('@keyframes ')) {
      // Only Free animations should have @keyframes in snippet; verify Pro entries have snippet:null
      const parsedManifest = JSON.parse(
        demoManifestJs.replace(/^window\.KINEFRAME_MANIFEST\s*=\s*/, '').replace(/;\s*$/, '')
      );
      for (const item of parsedManifest.animations || []) {
        if (item.plan === 'pro' && item.snippet !== null) {
          errors.push(`Pro snippet leaked into demo/manifest-data.js: ${item.className}`);
        }
      }
    }
    const proPreviewDir = path.join(ROOT, 'demo', 'previews', 'pro');
    try {
      await fs.access(proPreviewDir);
      let missingPreviews = 0;
      for (const proAnim of proCatalog.animations || []) {
        try {
          await fs.access(path.join(proPreviewDir, `${proAnim.className}.webp`));
        } catch {
          missingPreviews++;
        }
      }
      if (missingPreviews > 0) {
        warnings.push(`Missing ${missingPreviews} Pro animated WebP preview file(s) in demo/previews/pro.`);
      }
    } catch {
      warnings.push('No demo/previews/pro directory found (optional WebP previews).');
    }
  } catch {
    // pro-catalog.json optional
  }

  const webkitPrefixCounts = {};
  for (const m of compatCss.matchAll(/(-webkit-[a-z-]+)\s*:/g)) {
    webkitPrefixCounts[m[1]] = (webkitPrefixCounts[m[1]] || 0) + 1;
  }

  if (!compatCss.includes('prefers-reduced-motion')) {
    errors.push('Missing prefers-reduced-motion rule in compiled bundle.');
  }
  if (!compatMinCss.includes('var(--kf-duration')) {
    errors.push('cssnano stripped var(--kf-duration) custom properties!');
  }

  // 3. Report exact prefix coverage + doiuse notes
  const featureCounts = new Map();
  await postcss([
    doiuse({
      ignore: [
        'css3-cursors',
        'viewport-units',
        'css-variables',
        'css-featurequeries',
        'css-prefers-reduced-motion',
        'prefers-reduced-motion',
      ],
      onFeatureUsage(info) {
        const key = info.featureData.title || info.feature;
        featureCounts.set(key, (featureCounts.get(key) || 0) + 1);
      },
    }),
  ]).process(modernCss, { from: 'dist/kineframe.modern.css' });

  console.log('\n=== Kineframe Verification Report ===');
  console.log(`Categories scanned:   ${catFiles.length}`);
  console.log(`Unique @keyframes:    ${seenKeyframes.size}`);
  console.log(`Unique .kf-* classes: ${seenClasses.size}`);
  console.log('\nAutoprefixer -webkit- Prefixes Added:');
  const prefixEntries = Object.entries(webkitPrefixCounts).sort((a, b) => b[1] - a[1]);
  if (prefixEntries.length === 0) {
    console.log('  (none needed for target .browserslistrc)');
  } else {
    for (const [prop, count] of prefixEntries) {
      console.log(`  ${prop.padEnd(30)} ${count}`);
    }
  }
  console.log('\nBundle Sizes:');
  const files = [
    ['kineframe.css (compat)', compatCss],
    ['kineframe.min.css (compat)', compatMinCss],
    ['kineframe.modern.css', modernCss],
    ['kineframe.modern.min.css', modernMinCss],
  ];
  for (const [label, content] of files) {
    const raw = Buffer.byteLength(content, 'utf8');
    const gz = zlib.gzipSync(content).length;
    console.log(`  ${label.padEnd(28)} raw: ${kb(raw).padStart(9)} | gzip: ${kb(gz).padStart(8)}`);
  }

  if (featureCounts.size > 0) {
    console.log('\ndoiuse Notes (expected for Tier B / prefixed-fallback):');
    for (const [title, count] of featureCounts.entries()) {
      console.log(`  - ${title}: ${count} occurrence(s)`);
    }
  } else {
    console.log('\ndoiuse Notes: No browser-support warnings for target .browserslistrc!');
  }

  if (warnings.length > 0) {
    console.log('\nWarnings:');
    warnings.forEach((w) => console.log(`  ! ${w}`));
  }

  if (errors.length > 0) {
    console.error('\nErrors:');
    errors.forEach((e) => console.error(`  x ${e}`));
    process.exit(1);
  }

  console.log('\nAll checks PASSED.');
}

check().catch((err) => {
  console.error(err);
  process.exit(1);
});
