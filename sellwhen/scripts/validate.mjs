// push 전에: node sellwhen/scripts/validate.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';

const dir = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const fail = (m) => { console.error('✗ ' + m); process.exitCode = 1; };

const c = JSON.parse(fs.readFileSync(path.join(dir, 'config.json'), 'utf8'));
if (c.schemaVersion !== 1) fail('config.schemaVersion 은 1');
for (const k of ['minVersion', 'recommendVersion']) if (!Number.isInteger(c[k]) || c[k] < 100) fail(`config.${k} 는 100 이상의 정수`);
if (c.minVersion > c.recommendVersion) fail('minVersion 이 recommendVersion 보다 크다');
if (!Array.isArray(c.bills)) fail('config.bills 는 배열');
for (const b of c.bills || []) {
  if (!b.title || !b.body) fail('bills 항목에 title · body 가 있어야 한다');
  if (b.url && !b.url.startsWith('https://')) fail('bills.url 은 https');
}

const r = JSON.parse(fs.readFileSync(path.join(dir, 'regulated.json'), 'utf8'));
if (r.schemaVersion !== 1 || !Array.isArray(r.areas) || r.areas.length < 40) fail('regulated.json 모양이 이상하다');
// 엔진이 받아들이는지(calc-kr 이 있는 맥북에서만)
const engine = path.join(os.homedir(), 'server/calc-kr/wip/regulated.js');
if (fs.existsSync(engine)) {
  const R = createRequire(import.meta.url)(engine);
  if (R.load(r) !== true) fail('엔진(Regulated.load)이 표를 거절했다');
  else console.log('엔진이 표를 받아들임 · 기준일 ' + R.LAST);
}
if (!process.exitCode) console.log('✓ sellwhen 통과');
