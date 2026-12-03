// Tests for admin/ambulance-core.js (Emergency ↔ Ambulance separation,
// legacy migration, validation). Run: node --test tools/ambulance/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const A = createRequire(import.meta.url)('../../admin/ambulance-core.js');
const seed = (f) => JSON.parse(fs.readFileSync(new URL(`../../apps/mobile/assets/seed/${f}`, import.meta.url), 'utf8'));
const adminJs = fs.readFileSync(new URL('../../admin/app.js', import.meta.url), 'utf8');
const districts = JSON.parse(adminJs.match(/^const LOC = (\{.*\});$/m)[1]).districts;
const TODAY = '2026-12-03';

const legacy = (over = {}) => ({
  id: 'amb-x', number: '01711544328', category: 'ambulance', districtId: 'dhaka',
  name: { en: 'Day-Night Ambulance Service', bn: 'ডে-নাইট' }, description: { en: 'd', bn: 'd' },
  address: { en: 'Dhaka', bn: 'ঢাকা' }, otherNumbers: ['01933342273', '10606'],
  verification: { status: 'unverified', sourceName: 'MedicsBD', sourceUrl: 'https://x', checkedOn: '2026-11-17', note: 'n' },
  published: true, ...over,
});

test('normDial: mobiles, land lines and hotlines; +880 and Bangla digits', () => {
  assert.equal(A.normDial('+880 1711-544328'), '01711544328');
  assert.equal(A.normDial('৮৮০১৭১১৫৪৪৩২৮'), '01711544328');
  assert.equal(A.normDial('10678'), '10678');
  assert.equal(A.normDial('999'), '999');
  assert.equal(A.normDial('02-223355555'), '02223355555');
  assert.equal(A.normDial('0171'), null);
  assert.equal(A.normDial('+44 20 7946 0000'), null);
  assert.equal(A.normDial(''), null);
});

test('the bundled Emergency list has only government hotlines, and 999 is in it', () => {
  const numbers = seed('emergency_numbers.json').numbers;
  assert.ok(numbers.some((n) => n.number === '999' && n.category === 'national'));
  assert.ok(numbers.some((n) => n.number === '102'));
  assert.equal(numbers.filter(A.isLegacyAmbulance).length, 0);
});

test('the bundled Ambulance list: every provider has a valid number, district and no duplicate', () => {
  const amb = seed('ambulances.json').ambulances;
  assert.ok(amb.length >= 30);
  const hotlines = seed('emergency_numbers.json').numbers;
  for (const a of amb) {
    assert.deepEqual(A.validate(a, amb, hotlines, districts), [], a.id);
    assert.ok(districts.some((d) => d.id === a.districtId && d.divisionId === a.divisionId), a.id);
    assert.ok(A.PROVIDER_TYPES.some(([v]) => v === a.providerType), a.id);
    assert.equal(a.published, undefined, 'seed records carry no publication flag');
  }
  assert.equal(new Set(amb.map((a) => a.id)).size, amb.length);
  // 999 is never an ambulance provider record.
  assert.ok(!amb.some((a) => A.phonesOf(a).includes('999')));
});

test('fromLegacy keeps every number, the source and the verification exactly', () => {
  const a = A.fromLegacy(legacy(), districts);
  assert.equal(a.id, 'amb-x');
  assert.equal(a.phone, '01711544328');
  assert.equal(a.altPhone, '01933342273');
  assert.deepEqual(a.otherPhones, ['10606']);
  assert.equal(a.divisionId, 'dhaka');
  assert.equal(a.providerType, 'private');
  assert.deepEqual(a.verification, legacy().verification);
  assert.equal(a.published, true);
  assert.equal(a.migratedFrom, 'emergency_numbers/amb-x');
  // Unpublished stays unpublished.
  assert.equal(A.fromLegacy(legacy({ published: false }), districts).published, false);
});

test('provider category is guessed from the name, never "government"', () => {
  assert.equal(A.guessProviderType('Labaid Hospital'), 'hospital');
  assert.equal(A.guessProviderType('Criticare EMS'), 'private');
  assert.equal(A.guessProviderType('Al-Markazul Islami ambulance service'), 'other');
  assert.equal(A.guessProviderType('Something'), 'other');
  assert.equal(A.guessProviderType('Government ambulance pool'), 'private');
});

test('emergencySnapshot: no duplicates, older apps keep their ambulance list', () => {
  const n999 = { id: 'bd-999', number: '999', category: 'national', published: true };
  const old = legacy();
  // Before migration: unchanged.
  assert.deepEqual(A.emergencySnapshot([n999, old], []), [n999, old]);
  // After migration: the legacy copy is replaced by the Ambulance version.
  const migrated = { ...A.fromLegacy(old, districts), name: { en: 'Renamed', bn: 'নতুন' } };
  const snap = A.emergencySnapshot([n999, old], [migrated]);
  assert.equal(snap.length, 2);
  assert.equal(snap[0].id, 'bd-999');
  assert.equal(snap[1].name.en, 'Renamed');
  assert.equal(snap[1].category, 'ambulance');
  assert.equal(snap[1].number, '01711544328');
  assert.deepEqual(snap[1].otherNumbers, ['01933342273', '10606']);
  // Unpublished on the Ambulance page → gone for older apps too.
  assert.deepEqual(A.emergencySnapshot([n999, old], [{ ...migrated, published: false }]), [n999]);
  // A provider without a district cannot be shown by older apps.
  assert.deepEqual(A.emergencySnapshot([n999], [{ ...migrated, districtId: undefined }]), [n999]);
});

test('validate: required fields, duplicates, hotlines stay in Emergency, no verified without evidence', () => {
  const hotlines = [{ id: 'bd-999', number: '999', category: 'national', name: { en: 'National Emergency Service' } }];
  const base = { id: 'n1', name: { en: 'Test Ambulance' }, phone: '01700000001', verification: { status: 'unverified' } };
  assert.deepEqual(A.validate(base, [], hotlines, districts), []);
  assert.match(A.validate({ ...base, name: {} }, [], hotlines, districts)[0], /name is required/);
  assert.match(A.validate({ ...base, phone: undefined }, [], hotlines, districts)[0], /number is required/);
  assert.match(A.validate({ ...base, phone: '999' }, [], hotlines, districts)[0], /government hotline/);
  const other = { id: 'o', name: { en: 'Other' }, phone: '01800000000', altPhone: '01700000001' };
  assert.match(A.validate(base, [other], hotlines, districts)[0], /already listed for "Other"/);
  assert.deepEqual(A.validate(base, [{ ...base }], hotlines, districts), [], 'editing itself is not a duplicate');
  const v = A.validate({ ...base, verification: { status: 'verified' } }, [], hotlines, districts);
  assert.equal(v.length, 2);
  assert.match(A.validate({ ...base, divisionId: 'khulna', districtId: 'dhaka' }, [], hotlines, districts)[0], /not in the chosen division/);
  assert.match(A.validate({ ...base, verification: { status: 'unverified', sourceUrl: 'javascript:alert(1)' } }, [], hotlines, districts)[0], /http/);
});

test('stats and recheck come from the records', () => {
  const items = [
    { published: true, verification: { status: 'verified', checkedOn: '2026-11-24' } },
    { published: true, verification: { status: 'verified', checkedOn: '2025-01-01' } },
    { published: false, verification: { status: 'verified' } },
    { published: false, verification: { status: 'unverified' } },
  ];
  assert.deepEqual(A.stats(items, TODAY), { total: 4, published: 2, drafts: 2, verified: 3, unverified: 1, recheck: 2 });
});

test('pendingMigration skips records already copied (same id or same number)', () => {
  const a = legacy({ id: 'amb-a' }); const b = legacy({ id: 'amb-b', number: '01811111111', otherNumbers: [] });
  const hot = { id: 'bd-999', number: '999', category: 'national' };
  assert.deepEqual(A.pendingMigration([hot, a, b], []).map((x) => x.id), ['amb-a', 'amb-b']);
  assert.deepEqual(A.pendingMigration([hot, a, b], [{ id: 'amb-a' }]).map((x) => x.id), ['amb-b']);
  assert.deepEqual(A.pendingMigration([hot, a, b], [{ id: 'new', phone: '01811111111' }]).map((x) => x.id), ['amb-a']);
});
