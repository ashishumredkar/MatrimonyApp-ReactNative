#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const EXAMPLE = path.resolve(__dirname, '../.env.example');
const ENV     = path.resolve(__dirname, '../.env');

if (!fs.existsSync(ENV)) { console.warn('⚠️  .env file not found. Copy .env.example and fill in values.'); process.exit(0); }

const exampleKeys = fs.readFileSync(EXAMPLE, 'utf-8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => l.split('=')[0].trim());
const envKeys     = fs.readFileSync(ENV, 'utf-8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => l.split('=')[0].trim());

const missing = exampleKeys.filter((k) => !envKeys.includes(k));
if (missing.length > 0) { console.warn(`⚠️  Missing .env keys: ${missing.join(', ')}`); }
else { console.log('✅ .env is complete'); }
