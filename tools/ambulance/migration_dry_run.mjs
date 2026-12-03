// READ-ONLY preview of the Emergency → Ambulance migration. Never writes.
//
//   node tools/ambulance/migration_dry_run.mjs --backup joruri-backup-2026-12-03.json
//        a backup from the admin website (Import & backup → Download backup)
//   node tools/ambulance/migration_dry_run.mjs --live
//        reads Firestore with the Firebase CLI login (read only)
//   node tools/ambulance/migration_dry_run.mjs --seed tools/admin-e2e/fixtures/emergency_numbers_before_split.json
//        a bundled-seed style file ({numbers: [...]})
//
// Prints which records stay in Emergency (government hotlines), which would be
// copied to Ambulance (with the proposed provider category), which are already
// there, and checks that nothing would be lost or duplicated. The copy itself
// is done on the admin website (Ambulance → "Review and copy…") after approval;
// see firebase/MIGRATION-ambulances.md.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const A = createRequire(import.meta.url)('../../admin/ambulance-core.js');
const adminJs = fs.readFileSync(new URL('../../admin/app.js', import.meta.url), 'utf8');
const districts = JSON.parse(adminJs.match(/^const LOC = (\{.*\});$/m)[1]).districts;
const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1] ?? true; };

let numbers; let ambulances;
if (arg('--backup')) {
  const j = JSON.parse(fs.readFileSync(arg('--backup'), 'utf8'));
  numbers = j.emergency_numbers; ambulances = Array.isArray(j.ambulances) ? j.ambulances : [];
} else if (arg('--seed')) {
  numbers = JSON.parse(fs.readFileSync(arg('--seed'), 'utf8')).numbers.map((n) => ({ published: true, ...n }));
  ambulances = [];
} else if (arg('--live')) {
  const { listAll } = await import('../lib/firestore.mjs');
  numbers = await listAll('emergency_numbers');
  try { ambulances = await listAll('ambulances'); } catch (e) { console.log(`(ambulances not readable: ${e.message})`); ambulances = []; }
} else {
  console.log('Usage: --backup <file> | --seed <file> | --live   (read only)');
  process.exit(2);
}

const hotlines = numbers.filter((n) => !A.isLegacyAmbulance(n));
const legacy = numbers.filter(A.isLegacyAmbulance);
const pending = A.pendingMigration(numbers, ambulances);
const copies = pending.map((n) => A.fromLegacy(n, districts));

console.log(`Emergency records: ${numbers.length}`);
console.log(`  stay in Emergency (government hotlines): ${hotlines.length}`);
for (const n of hotlines) console.log(`    ${n.number.padEnd(12)} ${n.name?.en}${n.published ? '' : '  [hidden]'}`);
console.log(`  legacy ambulance records: ${legacy.length} (already on the Ambulance page: ${legacy.length - pending.length})`);
console.log(`\nWould copy to Ambulance: ${copies.length} (originals stay in Emergency)`);
for (const a of copies) {
  console.log(`    ${a.phone.padEnd(12)} ${(a.providerType || '').padEnd(9)} ${a.districtId.padEnd(11)} ${a.verification?.status === 'verified' ? 'verified ' : 'unverified'} ${a.published ? '' : '[hidden] '}${a.name.en}`);
}

// Checks: every number kept, verification kept, no duplicate ids or numbers.
const problems = [];
for (const n of pending) {
  const a = copies.find((c) => c.id === n.id);
  const before = [n.number, ...(n.otherNumbers || [])].map(A.normDial);
  if (JSON.stringify(A.phonesOf(a)) !== JSON.stringify([...new Set(before)])) problems.push(`${n.id}: numbers differ`);
  if (JSON.stringify(a.verification) !== JSON.stringify(n.verification || { status: 'unverified' })) problems.push(`${n.id}: verification differs`);
  if (a.published !== n.published) problems.push(`${n.id}: publication differs`);
  for (const p of A.validate(a, [...ambulances, ...copies], hotlines, districts)) problems.push(`${n.id}: ${p}`);
}
const ids = [...ambulances, ...copies].map((a) => a.id);
if (new Set(ids).size !== ids.length) problems.push('duplicate ids after the copy');
const snapshot = A.emergencySnapshot(numbers.filter((n) => n.published), [...ambulances, ...copies]);
if (new Set(snapshot.map((n) => n.id)).size !== snapshot.length) problems.push('a record would appear twice for older apps');
if (!snapshot.some((n) => n.number === '999')) problems.push('999 missing from the Emergency list');

console.log(`\nOlder apps (≤ 1.10) after the copy: ${snapshot.length} entries in their Emergency list (was ${numbers.filter((n) => n.published).length}).`);
console.log(problems.length ? `\nPROBLEMS (${problems.length}):\n  ${problems.join('\n  ')}` : '\nChecks passed: every number, source, verification and publication flag is kept; no duplicates; 999 stays in Emergency.');
process.exit(problems.length ? 1 : 0);
