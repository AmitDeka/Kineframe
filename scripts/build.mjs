import fs from 'node:fs/promises';
import path from 'node:path';
import postcss from 'postcss';
import postcssImport from 'postcss-import';
import autoprefixer from 'autoprefixer';
import cssnano from 'cssnano';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const CAT_SRC = path.join(SRC, 'categories');
const CAT_DIST = path.join(DIST, 'categories');

const CATEGORY_LABELS = {
  attention: 'Attention Seekers',
  fades: 'Fades',
  slides: 'Slides',
  zooms: 'Zooms & Scales',
  bounces: 'Bounces',
  rotations: 'Rotations & Rolls',
  'flips-3d': 'Flips & 3D',
  'elastic-back': 'Elastic & Back',
  'clip-reveals': 'Clip-Path Reveals',
  'blur-filters': 'Blur & Filters',
  typography: 'Typography',
  loaders: 'Loaders & Progress',
  backgrounds: 'Backgrounds & Ambient',
  'svg-borders': 'SVG & Borders',
  'glitch-special': 'Glitch & Special FX',
  'ui-states': 'UI & Component States',
  'physics-paths': 'Physics & Paths',
};

const FREE_CATEGORIES = new Set([
  'attention',
  'fades',
  'slides',
  'zooms',
  'rotations',
]);

const TIER_B_PROPS = new Set([
  'clip-path',
  'filter',
  'backdrop-filter',
  'box-shadow',
  'text-shadow',
  'background-position',
  'background-size',
  'stroke-dashoffset',
  'letter-spacing',
  'width',
  'border-color',
  'border-radius',
  'outline-offset',
]);

const safeCssnano = cssnano({
  preset: [
    'default',
    {
      normalizeTimingFunctions: false,
      reduceTransforms: false,
      mergeLonghand: false,
      discardComments: { removeAll: true },
    },
  ],
});

function detectTier(keyframesNode) {
  let tier = 'A';
  const notes = new Set();

  keyframesNode.walkDecls((decl) => {
    const prop = decl.prop.toLowerCase();
    const val = decl.value.toLowerCase();

    if (TIER_B_PROPS.has(prop)) {
      tier = 'B';
      if (prop === 'clip-path') notes.add('clip-path + fallback');
      else if (prop === 'filter') notes.add('filter + fallback');
      else if (prop === 'stroke-dashoffset') notes.add('SVG stroke');
      else if (prop === 'box-shadow' || prop === 'text-shadow') notes.add('shadow paint');
      else if (prop === 'background-position' || prop === 'background-size') notes.add('background paint');
      else if (prop === 'width' || prop === 'letter-spacing') notes.add('layout/text paint');
      else notes.add(prop);
    }

    if (
      prop === 'transform' &&
      (val.includes('perspective(') ||
        val.includes('rotatex(') ||
        val.includes('rotatey(') ||
        val.includes('rotate3d('))
    ) {
      tier = 'B';
      notes.add('3D perspective');
    }
  });

  return {
    tier,
    compatibility: tier === 'A' ? 'universal' : 'prefixed-fallback',
    notes: Array.from(notes),
  };
}

function parseDefaultMeta(ruleNode) {
  let duration = '0.7s';
  let easing = 'ease';
  let iterations = '1';
  let direction = 'normal';

  ruleNode.walkDecls('animation', (decl) => {
    const v = decl.value;
    const dMatch = v.match(/--kf-duration,\s*([^)]+)\)/);
    const eMatch = v.match(/--kf-easing,\s*([^)]+(?:\([^)]*\))?)\)/);
    const iMatch = v.match(/--kf-iterations,\s*([^)]+)\)/);
    const dirMatch = v.match(/--kf-direction,\s*([^)]+)\)/);
    if (dMatch) duration = dMatch[1].trim();
    if (eMatch) easing = eMatch[1].trim();
    if (iMatch) iterations = iMatch[1].trim();
    if (dirMatch) direction = dirMatch[1].trim();
  });

  return { duration, easing, iterations, direction };
}

async function processCss(sourceCss, fromPath, plugins, options = {}) {
  const result = await postcss(plugins).process(sourceCss, { from: fromPath, ...options });
  return result;
}

async function buildMinWithMap(sourceCss, sourceFrom, sourceMapPrev, outPath) {
  const minResult = await processCss(sourceCss, sourceFrom, [safeCssnano], {
    to: outPath,
    map: {
      prev: sourceMapPrev ? sourceMapPrev.toJSON() : undefined,
      inline: false,
      annotation: true,
    },
  });
  await fs.writeFile(outPath, minResult.css, 'utf8');
  if (minResult.map) {
    await fs.writeFile(`${outPath}.map`, minResult.map.toString(), 'utf8');
  }
}

async function build() {
  await fs.rm(CAT_DIST, { recursive: true, force: true });
  await fs.mkdir(CAT_DIST, { recursive: true });

  const entryPath = path.join(SRC, 'index.css');
  const entryCss = await fs.readFile(entryPath, 'utf8');

  // 1. Combined Broad-Compat (prefixed) + Minified + Source Map
  const compatOutPath = path.join(DIST, 'kineframe.css');
  const compatMinOutPath = path.join(DIST, 'kineframe.min.css');
  const compatResult = await processCss(entryCss, entryPath, [postcssImport(), autoprefixer()], {
    to: compatOutPath,
    map: { inline: false, annotation: false },
  });
  await fs.writeFile(compatOutPath, compatResult.css, 'utf8');
  await buildMinWithMap(compatResult.css, compatOutPath, compatResult.map, compatMinOutPath);

  // 2. Combined Modern (unprefixed) + Minified + Source Map
  const modernOutPath = path.join(DIST, 'kineframe.modern.css');
  const modernMinOutPath = path.join(DIST, 'kineframe.modern.min.css');
  const modernResult = await processCss(entryCss, entryPath, [postcssImport()], {
    to: modernOutPath,
    map: { inline: false, annotation: false },
  });
  await fs.writeFile(modernOutPath, modernResult.css, 'utf8');
  await buildMinWithMap(modernResult.css, modernOutPath, modernResult.map, modernMinOutPath);

  // 3. Per-category standalone bundles + manifest metadata
  const catFiles = (await fs.readdir(CAT_SRC))
    .filter((f) => f.endsWith('.css'))
    .sort();

  const animations = [];
  const categoriesSummary = [];

  for (const file of catFiles) {
    const catId = file.replace(/\.css$/, '');
    const catPath = path.join(CAT_SRC, file);
    const rawCss = await fs.readFile(catPath, 'utf8');

    const catOutPath = path.join(CAT_DIST, file);
    const catMinOutPath = path.join(CAT_DIST, `${catId}.min.css`);
    const catResult = await processCss(rawCss, catPath, [autoprefixer()], {
      to: catOutPath,
      map: { inline: false, annotation: false },
    });
    await fs.writeFile(catOutPath, catResult.css, 'utf8');
    await buildMinWithMap(catResult.css, catOutPath, catResult.map, catMinOutPath);

    // Parse AST for manifest
    const ast = postcss.parse(rawCss, { from: catPath });
    const keyframesMap = new Map();
    const rulesList = [];

    ast.nodes.forEach((node) => {
      if (node.type === 'atrule' && node.name === 'keyframes') {
        keyframesMap.set(node.params.trim(), node);
      } else if (node.type === 'rule' && /^\.kf-[a-z0-9-]+$/.test(node.selector.trim())) {
        rulesList.push(node);
      }
    });

    let catCount = 0;
    for (const rule of rulesList) {
      const className = rule.selector.trim().slice(1); // kf-...
      const kfNode = keyframesMap.get(className);
      if (!kfNode) continue;

      const name = className.replace(/^kf-/, '');
      const { tier, compatibility, notes } = detectTier(kfNode);
      const defaults = parseDefaultMeta(rule);

      animations.push({
        name,
        className,
        keyframes: className,
        category: catId,
        categoryLabel: CATEGORY_LABELS[catId] || catId,
        plan: FREE_CATEGORIES.has(catId) ? 'free' : 'pro',
        locked: !FREE_CATEGORIES.has(catId),
        tier,
        compatibility,
        notes,
        defaults,
        snippet: `${kfNode.toString()}\n${rule.toString()}`,
      });
      catCount += 1;
    }

    categoriesSummary.push({
      id: catId,
      label: CATEGORY_LABELS[catId] || catId,
      count: catCount,
      plan: FREE_CATEGORIES.has(catId) ? 'free' : 'pro',
    });
  }

  // 4. Append metadata-only Pro catalog (no Pro CSS or keyframes in public repo/bundles)
  const proCatalogPath = path.join(ROOT, 'scripts', 'pro-catalog.json');
  try {
    const proCatalog = JSON.parse(await fs.readFile(proCatalogPath, 'utf8'));
    if (Array.isArray(proCatalog.categories)) {
      categoriesSummary.push(...proCatalog.categories);
    }
    if (Array.isArray(proCatalog.animations)) {
      animations.push(
        ...proCatalog.animations.map((a) => ({
          ...a,
          plan: 'pro',
          locked: true,
          snippet: null,
        }))
      );
    }
  } catch {
    // Optional when building free-only without pro-catalog.json
  }

  categoriesSummary.sort((a, b) => a.id.localeCompare(b.id));

  const freeCount = animations.filter((a) => a.plan === 'free').length;
  const proCount = animations.filter((a) => a.plan === 'pro').length;

  const pkg = JSON.parse(await fs.readFile(path.join(ROOT, 'package.json'), 'utf8'));
  const manifest = {
    name: 'kineframe',
    version: pkg.version,
    prefix: 'kf-',
    totalAnimations: animations.length,
    freeAnimations: freeCount,
    proAnimations: proCount,
    totalCategories: categoriesSummary.length,
    browserslist: [
      '> 0.5%',
      'last 4 versions',
      'Firefox ESR',
      'Safari >= 12',
      'iOS >= 12',
      'Android >= 7',
      'Samsung >= 10',
      'not dead',
    ],
    categories: categoriesSummary,
    animations,
  };

  await fs.writeFile(path.join(ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  await fs.mkdir(path.join(ROOT, 'demo'), { recursive: true });
  await fs.writeFile(
    path.join(ROOT, 'demo', 'manifest-data.js'),
    `window.KINEFRAME_MANIFEST = ${JSON.stringify(manifest)};\n`,
    'utf8'
  );

  console.log(`Built Kineframe v${pkg.version} successfully:`);
  console.log(`  Animations: ${animations.length} (${freeCount} free, ${proCount} pro locked) across ${categoriesSummary.length} categories`);
  console.log(`  Tier A (universal): ${animations.filter((a) => a.tier === 'A').length}`);
  console.log(`  Tier B (prefixed+fallback): ${animations.filter((a) => a.tier === 'B').length}`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
