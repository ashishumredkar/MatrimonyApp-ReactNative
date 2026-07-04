#!/usr/bin/env node
/**
 * Validates that all hi/ and mr/ locale files have the same top-level keys as en/.
 */
const fs = require('fs');
const path = require('path');

const EN_DIR  = path.resolve(__dirname, '../src/utils/i18n/locales/en');
const LANGS   = ['hi', 'mr'];
const NS_FILES = fs.readdirSync(EN_DIR).filter((f) => f.endsWith('.json'));

let errors = 0;

for (const nsFile of NS_FILES) {
  const enKeys = Object.keys(JSON.parse(fs.readFileSync(path.join(EN_DIR, nsFile), 'utf-8')));
  for (const lang of LANGS) {
    const langPath = path.resolve(__dirname, `../src/utils/i18n/locales/${lang}/${nsFile}`);
    if (!fs.existsSync(langPath)) {
      console.error(`❌ Missing: ${lang}/${nsFile}`);
      errors++;
      continue;
    }
    const langKeys = Object.keys(JSON.parse(fs.readFileSync(langPath, 'utf-8')));
    const missing = enKeys.filter((k) => !langKeys.includes(k));
    const extra   = langKeys.filter((k) => !enKeys.includes(k));
    if (missing.length > 0) { console.error(`❌ ${lang}/${nsFile} missing keys: ${missing.join(', ')}`); errors++; }
    if (extra.length > 0)   { console.warn(`⚠️  ${lang}/${nsFile} extra keys: ${extra.join(', ')}`); }
  }
}

if (errors === 0) { console.log('✅ All translation files are valid'); process.exit(0); }
else { console.error(`\n${errors} error(s) found.`); process.exit(1); }
