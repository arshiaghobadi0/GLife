import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const tauriConf = JSON.parse(
  fs.readFileSync(path.join(root, 'src-tauri', 'tauri.conf.json'), 'utf8')
);
const cargoToml = fs.readFileSync(path.join(root, 'src-tauri', 'Cargo.toml'), 'utf8');

const cargoMatch = cargoToml.match(/^\[package\][\s\S]*?^version\s*=\s*"([^"]+)"/m);
if (!cargoMatch) {
  console.error('Could not parse version from src-tauri/Cargo.toml');
  process.exit(1);
}

const versions = {
  'package.json': pkg.version,
  'src-tauri/tauri.conf.json': tauriConf.version,
  'src-tauri/Cargo.toml': cargoMatch[1],
};

const semverPattern = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
for (const [file, ver] of Object.entries(versions)) {
  if (!semverPattern.test(ver)) {
    console.error(`Invalid SemVer in ${file}: "${ver}"`);
    process.exit(1);
  }
}

const unique = new Set(Object.values(versions));
if (unique.size !== 1) {
  console.error('Version mismatch detected across project manifests:');
  for (const [file, ver] of Object.entries(versions)) {
    console.error(`  - ${file}: ${ver}`);
  }
  process.exit(1);
}

const expectedVersion = pkg.version;
const tagArg = process.argv[2] || process.env.RELEASE_TAG || '';
if (tagArg) {
  const normalizedTag = tagArg.startsWith('v') ? tagArg.slice(1) : tagArg;
  if (normalizedTag !== expectedVersion) {
    console.error(
      `Release tag "${tagArg}" does not match manifest version "${expectedVersion}".`
    );
    process.exit(1);
  }
}

console.log(`Version check passed: v${expectedVersion} (package.json, tauri.conf.json, Cargo.toml)`);
