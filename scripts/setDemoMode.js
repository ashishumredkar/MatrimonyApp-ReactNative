#!/usr/bin/env node
/**
 * Toggle demo fixtures vs local API in .env (read by react-native-dotenv at build time).
 *
 * Usage:
 *   node scripts/setDemoMode.js enable|disable|status
 *   yarn demo:enable | yarn demo:disable | yarn demo:status
 */
const fs = require('fs');
const path = require('path');

const ENV = path.resolve(__dirname, '../.env');
const ENV_DEV = path.resolve(__dirname, '../.env.dev');

const FLAGS = ['USE_DEMO_DATA', 'USE_LOCAL_BACKEND'];

const PRESETS = {
  enable: {
    USE_DEMO_DATA: 'true',
    USE_LOCAL_BACKEND: 'false',
    summary: 'Demo data enabled — in-app fixtures, no backend required',
  },
  disable: {
    USE_DEMO_DATA: 'false',
    USE_LOCAL_BACKEND: 'true',
    summary: 'Demo data disabled — app calls API at API_BASE_URL / WS_BASE_URL',
  },
};

function printHelp() {
  console.log(`Toggle demo fixtures vs local API in .env

Usage:
  node scripts/setDemoMode.js <command>

Commands:
  enable    USE_DEMO_DATA=true,  USE_LOCAL_BACKEND=false
  disable   USE_DEMO_DATA=false, USE_LOCAL_BACKEND=true
  status    Show current flag values and effective mode in __DEV__

Aliases:
  enable  → on, true, demo
  disable → off, false, api

After changing mode, restart Metro with a clean cache:
  yarn start:reset
`);
}

function parseCommand(raw) {
  if (!raw || raw === '--help' || raw === '-h') {
    printHelp();
    process.exit(raw ? 0 : 1);
  }

  if (raw === 'status' || raw === '--status') return 'status';
  if (['enable', 'on', 'true', 'demo'].includes(raw)) return 'enable';
  if (['disable', 'off', 'false', 'api'].includes(raw)) return 'disable';

  console.error(`Unknown command: ${raw}\n`);
  printHelp();
  process.exit(1);
}

function ensureEnvFile() {
  if (fs.existsSync(ENV)) return;

  if (fs.existsSync(ENV_DEV)) {
    fs.copyFileSync(ENV_DEV, ENV);
    console.log('Created .env from .env.dev');
    return;
  }

  console.error('No .env file found. Run: cp .env.dev .env');
  process.exit(1);
}

function readEnvValues(content) {
  const values = {};
  for (const line of content.split('\n')) {
    for (const key of FLAGS) {
      const match = line.match(new RegExp(`^\\s*${key}\\s*=\\s*(.*?)\\s*(?:#.*)?$`));
      if (match) values[key] = match[1].trim();
    }
  }
  return values;
}

/** Mirrors src/constants/apiMode.ts — assumes __DEV__ is true for local dev. */
function isDemoDataMode(values) {
  const useDemo = values.USE_DEMO_DATA === 'true';
  const useLocal = values.USE_LOCAL_BACKEND === 'true';
  return useDemo || !useLocal;
}

function applyPreset(content, preset) {
  const found = Object.fromEntries(FLAGS.map((key) => [key, false]));
  const lines = content.split('\n');

  const updated = lines.map((line) => {
    for (const key of FLAGS) {
      if (new RegExp(`^\\s*${key}\\s*=`).test(line)) {
        found[key] = true;
        return `${key}=${preset[key]}`;
      }
    }
    return line;
  });

  const missing = FLAGS.filter((key) => !found[key]);
  if (missing.length > 0) {
    const block = [
      '# Demo mode — toggled by scripts/setDemoMode.js',
      ...missing.map((key) => `${key}=${preset[key]}`),
      '',
    ];
    const apiSection = updated.findIndex((line) => /^#\s*API\b/i.test(line));
    if (apiSection >= 0) {
      updated.splice(apiSection, 0, ...block);
    } else {
      updated.unshift(...block);
    }
  }

  return updated.join('\n');
}

function printStatus(values) {
  const effectiveDemo = isDemoDataMode(values);
  console.log('Current .env flags:');
  for (const key of FLAGS) {
    console.log(`  ${key}=${values[key] ?? '(missing)'}`);
  }
  console.log('');
  console.log(
    effectiveDemo
      ? 'Effective mode (__DEV__): demo fixtures (isDemoDataMode = true)'
      : 'Effective mode (__DEV__): real API (isDemoDataMode = false)',
  );
  if (effectiveDemo) {
    console.log('  → No backend needed. Login accepts any 6-digit OTP.');
  } else {
    console.log('  → Start matrimony-api (npm run dev) and restart Metro: yarn start:reset');
  }
}

function main() {
  const command = parseCommand(process.argv[2]);
  ensureEnvFile();

  const content = fs.readFileSync(ENV, 'utf-8');
  const current = readEnvValues(content);

  if (command === 'status') {
    printStatus(current);
    return;
  }

  const preset = PRESETS[command];
  const next = readEnvValues(applyPreset(content, preset));

  if (current.USE_DEMO_DATA === next.USE_DEMO_DATA && current.USE_LOCAL_BACKEND === next.USE_LOCAL_BACKEND) {
    console.log(`Already set: ${preset.summary}`);
    printStatus(next);
    return;
  }

  fs.writeFileSync(ENV, applyPreset(content, preset), 'utf-8');
  console.log(`✅ ${preset.summary}`);
  printStatus(next);
  console.log('\nRestart Metro with cache reset so Babel picks up .env:');
  console.log('  yarn start:reset');
}

main();
