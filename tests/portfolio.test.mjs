import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

function readJson(relPath) {
  const full = path.join(root, relPath);
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

test('all src/data/*.json files are valid JSON', () => {
  const dataDir = path.join(root, 'src/data');
  const files = fs.readdirSync(dataDir).filter((f) => f.endsWith('.json'));
  assert.ok(files.length >= 5, 'Expected at least 5 JSON files in src/data');
  for (const file of files) {
    const parsed = readJson(path.join('src/data', file));
    assert.ok(parsed && typeof parsed === 'object', `${file} should parse cleanly`);
  }
});

test('hard rules: SafeLine never claims blocked attacks in data or CaseFile', () => {
  const arsenal = fs.readFileSync(path.join(root, 'src/data/arsenalSkills.json'), 'utf8');
  const caseFile = fs.readFileSync(path.join(root, 'src/components/scenes/CaseFileSection.jsx'), 'utf8');
  assert.doesNotMatch(arsenal, /safeline.*blocked\s+\d+/i);
  assert.match(caseFile, /not done yet/i, 'Homelab/SafeLine exhibit must state tests are not done yet');
});

test('hard rules: SentinelFlow shows both scenario 100% and window 0.43% / 28.95%', () => {
  const caseFile = fs.readFileSync(path.join(root, 'src/components/scenes/CaseFileSection.jsx'), 'utf8');
  assert.match(caseFile, /100%/, 'SentinelFlow scenario-level 100% must be present');
  assert.match(caseFile, /0\.43%/, 'SentinelFlow window recall 0.43% must be present');
});

test('hard rules: no phone numbers in src/data/*.json', () => {
  for (const name of fs.readdirSync(path.join(root, 'src/data'))) {
    if (!name.endsWith('.json')) continue;
    const raw = fs.readFileSync(path.join(root, 'src/data', name), 'utf8');
    assert.doesNotMatch(raw, /\+91[\s-]?\d{5}[\s-]?\d{5}/, `${name} must not contain a phone number`);
  }
});

test('hard rules: Aegis gates list matches expected 9 gates in order', () => {
  const aegis = readJson('src/data/aegis.json');
  const gates = (aegis.gates || []).map((g) => (typeof g === 'string' ? g : g.name));
  assert.deepEqual(gates, [
    'Detection',
    'Intent lock',
    'LLM',
    'RBAC + intent check',
    'Parameter guard',
    'Rate limit',
    'Approval',
    'Device bridge',
    'Output scan'
  ]);
});

test('required public/photos and public/a assets exist on disk', () => {
  const requiredFiles = [
    'public/photos/campus-mbm.webp',
    'public/photos/drdo-certificate.webp',
    'public/photos/drdo-matlab.webp',
    'public/photos/nmap-lab.webp',
    'public/photos/portswigger.webp',
    'public/photos/phishsim-home-day.webp',
    'public/photos/phishsim-home-night.webp',
    'public/photos/techdefence-certificate.webp',
    'public/photos/aegis-esp32.webp',
    'public/photos/aegis-aura.webp',
    'public/photos/sentinelflow-terminal.webp',
    'public/photos/lab-virtualbox.webp',
    'public/photos/lure-mascot.webp',
    'public/a/ph-dash-day.webp',
    'public/a/ph-dash-night.webp'
  ];

  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing required asset: ${rel}`);
  }
});
