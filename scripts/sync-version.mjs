import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const versionFlagIdx = args.indexOf('--version');

const pkg = JSON.parse(await fs.readFile(path.join(ROOT, 'package.json'), 'utf8'));
const version = versionFlagIdx !== -1 ? args[versionFlagIdx + 1] : pkg.version;

if (!/^\d+\.\d+\.\d+$/.test(version || '')) {
  console.error(`Invalid semver version: "${version}"`);
  process.exit(1);
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

const hasLocalPro = await exists(path.join(ROOT, 'pro', 'package.json'));
const syncProZip = args.includes('--pro') || hasLocalPro;

const TARGETS = [
  {
    file: 'README.md',
    rules: [
      { regex: /kineframe@\d+\.\d+\.\d+/g, replace: `kineframe@${version}` },
    ],
  },
  {
    file: 'DOCUMENTATION.md',
    rules: [
      { regex: /^(# Kineframe Documentation \(v)\d+\.\d+\.\d+(\))/m, replace: `$1${version}$2` },
      { regex: /(\*\*Total animations \(v)\d+\.\d+\.\d+(\):\*\*)/g, replace: `$1${version}$2` },
      { regex: /kineframe@\d+\.\d+\.\d+/g, replace: `kineframe@${version}` },
      { regex: /(pin `@)\d+\.\d+\.\d+(` for immutable caching)/g, replace: `$1${version}$2` },
      ...(syncProZip
        ? [{ regex: /kineframe-pro-v\d+\.\d+\.\d+\.zip/g, replace: `kineframe-pro-v${version}.zip` }]
        : []),
    ],
  },
  {
    file: 'demo/index.html',
    rules: [
      { regex: /("softwareVersion":\s*")\d+\.\d+\.\d+(")/g, replace: `$1${version}$2` },
      { regex: /(<span>Kineframe )\d+\.\d+\.\d+(\. Built for the web)/g, replace: `$1${version}$2` },
    ],
  },
  {
    file: 'demo/docs.html',
    rules: [
      { regex: /kineframe@\d+\.\d+\.\d+/g, replace: `kineframe@${version}` },
      { regex: /(<h2>Categories \(\d+ in v)\d+\.\d+\.\d+(\)<\/h2>)/g, replace: `$1${version}$2` },
      { regex: /(<span>Kineframe )\d+\.\d+\.\d+(\. Built for the web)/g, replace: `$1${version}$2` },
    ],
  },
  {
    file: 'demo/cheatsheet.html',
    rules: [
      { regex: /(<span>Kineframe )\d+\.\d+\.\d+(\. Built for the web)/g, replace: `$1${version}$2` },
    ],
  },
  {
    file: 'demo/llms.txt',
    rules: [
      { regex: /kineframe@\d+\.\d+\.\d+/g, replace: `kineframe@${version}` },
      { regex: /(Current release: v)\d+\.\d+\.\d+/g, replace: `$1${version}` },
      { regex: /(through v)\d+\.\d+\.\d+/g, replace: `$1${version}` },
    ],
  },
  ...(hasLocalPro
    ? [
        {
          file: 'pro/package.json',
          optional: true,
          rules: [
            { regex: /("version":\s*")\d+\.\d+\.\d+(")/g, replace: `$1${version}$2` },
          ],
        },
        {
          file: 'pro/README.md',
          optional: true,
          rules: [
            { regex: /kineframe-pro-v\d+\.\d+\.\d+\//g, replace: `kineframe-pro-v${version}/` },
            { regex: /\bv\d+\.\d+\.\d+\b/g, replace: `v${version}` },
          ],
        },
      ]
    : []),
];

let changedFiles = 0;
let totalReplacements = 0;

for (const target of TARGETS) {
  const fullPath = path.join(ROOT, target.file);
  if (target.optional && !(await exists(fullPath))) continue;

  const original = await fs.readFile(fullPath, 'utf8');
  let updated = original;
  let fileReplacements = 0;

  for (const rule of target.rules) {
    updated = updated.replace(rule.regex, (...matchArgs) => {
      const fullMatch = matchArgs[0];
      const replaced = fullMatch.replace(rule.regex, rule.replace);
      if (replaced !== fullMatch) fileReplacements += 1;
      return replaced;
    });
  }

  if (updated !== original) {
    changedFiles += 1;
    totalReplacements += fileReplacements;
    if (!dryRun) {
      await fs.writeFile(fullPath, updated, 'utf8');
    }
    console.log(`${dryRun ? '[dry-run] Would update' : 'Updated'} ${target.file} (${fileReplacements} replacement${fileReplacements === 1 ? '' : 's'})`);
  } else {
    console.log(`Unchanged ${target.file}`);
  }
}

console.log(
  `\n${dryRun ? 'Dry-run complete' : 'Synced version'} -> v${version}: ${changedFiles} file(s), ${totalReplacements} replacement(s)`
);
