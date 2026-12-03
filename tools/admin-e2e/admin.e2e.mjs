// Drives the real admin panel (admin/index.html + ambulance-core.js + app.js)
// in jsdom against an in-memory fake of window.JoruriBackend. Nothing here
// talks to Firebase. Fictional test data only.
//   cd tools/admin-e2e && npm install && npm test
// The fixture is the bundled Emergency list as it was before the 2026-12
// split (11 hotlines + 33 ambulance providers), i.e. the live data today.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const ROOT = process.argv[2] || fileURLToPath(new URL('../..', import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const before = JSON.parse(fs.readFileSync(new URL('./fixtures/emergency_numbers_before_split.json', import.meta.url), 'utf8')).numbers;
const results = [];
async function step(name, fn) {
  try { await fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name, e.stack.split('\n').slice(0, 3).join(' | ')]); }
}

function fakeBackend({ denyAmbulances = false } = {}) {
  const db = {
    admins: { 'owner@example.org': { role: 'owner', email: 'owner@example.org' } },
    // Production today: 11 hotlines + 33 legacy ambulance records, all published.
    emergency_numbers: Object.fromEntries(before.map((n) => [n.id, { ...n, published: true }])),
    ambulances: {}, ambulance_notes: {}, guides: {}, announcements: {}, audit: {}, snapshots: {}, meta: { content: { version: 1 }, app: {} },
  };
  const denied = (col) => denyAmbulances && (col === 'ambulances' || col === 'ambulance_notes');
  const deny = () => { const e = new Error('Missing or insufficient permissions.'); e.code = 'permission-denied'; throw e; };
  const coll = (c) => (db[c] ??= {});
  let authCb; let auditN = 0;
  const B = {
    db, configured: true,
    onAuth: (cb) => { authCb = cb; setTimeout(() => cb(null), 0); return () => {}; },
    signInAs: (user) => authCb(user),
    signInWithGoogle: async () => {}, signIn: async () => {}, signOut: async () => authCb(null),
    role: async (user) => { const a = db.admins[(user.email || '').toLowerCase()]; return user.emailVerified && a ? a.role : null; },
    count: async (col, field, value) => Object.values(coll(col)).filter((d) => !field || d[field] === value).length,
    list: async (col) => { if (denied(col)) deny(); return Object.entries(coll(col)).map(([id, d]) => structuredClone({ ...d, id })); },
    get: async (col, id) => { if (denied(col)) deny(); const d = coll(col)[id]; return d ? structuredClone({ ...d, id }) : null; },
    set: async (col, id, data) => { if (denied(col)) deny(); coll(col)[id] = structuredClone(data); },
    merge: async (col, id, data) => { coll(col)[id] = { ...(coll(col)[id] || {}), ...structuredClone(data) }; },
    del: async (col, id) => { if (denied(col)) deny(); delete coll(col)[id]; },
    batchSet: async (col, items) => { if (denied(col)) deny(); for (const i of items) coll(col)[i.id] = structuredClone(i); },
    getMeta: async (id = 'content') => structuredClone(db.meta[id] || {}),
    publishSnapshots: async (lists) => {
      const m = db.meta.content; m.chunks ??= {}; m.stamps ??= {};
      for (const [col, items] of Object.entries(lists)) { db.snapshots[col] = structuredClone(items); m.chunks[col] = 1; m.stamps[col] = new Date().toISOString(); }
      m.version = (m.version || 0) + 1;
    },
    audit: async (e) => { db.audit['a' + ++auditN] = { ...e, at: new Date().toISOString(), by: 'owner@example.org' }; },
    listAudit: async () => Object.values(db.audit).reverse(),
  };
  return B;
}

async function boot(opts) {
  const html = read('admin/index.html').replace('<script type="module" src="backend-firebase.js"></script>', '').replace('<script src="ambulance-core.js"></script>', '').replace('<script src="app.js"></script>', '');
  const dom = new JSDOM(html, { url: 'https://admin.test/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  const B = fakeBackend(opts);
  w.JoruriBackend = B;
  w.confirms = []; w.confirmAnswer = true;
  w.confirm = (m) => { w.confirms.push(m); return w.confirmAnswer; };
  w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}) });
  w.URL.createObjectURL = () => 'blob:x';
  w.eval(read('admin/ambulance-core.js'));
  w.eval(read('admin/app.js'));
  w.dispatchEvent(new w.Event('backend-ready'));
  await settle();
  return { w, B, doc: w.document };
}
const settle = async (n = 30) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const text = (doc) => doc.body.textContent.replace(/\s+/g, ' ');
const btn = (doc, label, root = doc) => [...root.querySelectorAll('button')].find((b) => b.textContent.trim() === label);
async function click(w, el) { assert.ok(el, 'button not found'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await settle(); }
async function go(w, view) { w.location.hash = '#' + view; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await settle(); }
function fill(w, form, values) {
  for (const [name, v] of Object.entries(values)) {
    const el = form.elements.namedItem(name); assert.ok(el, 'field ' + name);
    if (el.type === 'checkbox') el.checked = v; else el.value = v;
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
  }
}
async function submit(w, form) { form.dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true })); await settle(40); }
const editor = (doc) => doc.querySelector('#editor');
const rowsOf = (doc) => [...doc.querySelectorAll('.tablewrap tbody tr')];

const FICTIONAL = {
  'name.en': 'Test Rescue Ambulance (fictional)', 'name.bn': 'টেস্ট রেসকিউ অ্যাম্বুলেন্স', providerType: 'nonProfit',
  phone: '০১৭০০-০০০০০১', altPhone: '+880 1700 000002', districtId: 'sylhet', area: 'Zindabazar',
  'hours.en': '24 hours', 'coverage.en': 'Sylhet city', ambulanceTypes: 'AC, ICU',
  'verification.sourceName': 'Fictional test source', 'verification.sourceUrl': 'https://example.org/test', 'verification.checkedOn': '2026-12-03',
};

// ---------------------------------------------------------------------------
{
  const { w, B, doc } = await boot();
  await step('signed out: login screen with Google sign-in', async () => {
    assert.match(text(doc), /Sign in with Google/);
  });
  await step('unauthorized Google account is refused', async () => {
    B.signInAs({ email: 'stranger@example.org', emailVerified: true, uid: 'u1' }); await settle();
    assert.match(text(doc), /Not an admin/);
    assert.equal(doc.querySelector('nav'), null);
  });
  await step('unverified e-mail of an admin is refused', async () => {
    B.signInAs({ email: 'owner@example.org', emailVerified: false, uid: 'u2' }); await settle();
    assert.match(text(doc), /Not an admin/);
  });
  await step('authorized admin: dashboard with Ambulance stat and migration to-do', async () => {
    B.signInAs({ email: 'owner@example.org', emailVerified: true, uid: 'u3' }); await settle(60);
    const t = text(doc);
    assert.match(t, /Emergency hotlines/);
    assert.match(t, /Ambulance providers/);
    assert.match(t, /33 ambulance provider\(s\) are still stored in the Emergency list/);
  });
  await step('navigation: Ambulance is its own menu item, next to Emergency', async () => {
    const nav = [...doc.querySelectorAll('nav .navbtn')].map((b) => b.dataset.view);
    assert.ok(nav.includes('ambulances'));
    assert.equal(nav.indexOf('ambulances'), nav.indexOf('emergency_numbers') + 1);
  });
  await step('before migration, "send to phones" changes nothing for phones', async () => {
    await go(w, 'dashboard');
    await click(w, btn(doc, '⟳ Send content to phones now'));
    await settle(60);
    assert.equal(B.db.meta.content.chunks.ambulances, undefined, 'no empty Ambulance list published');
    const em = B.db.snapshots.emergency_numbers;
    assert.equal(em.length, 44);
    assert.equal(em[0].number, '999');
  });
  await step('Emergency page: legacy notice, legacy filter, type column', async () => {
    await go(w, 'emergency_numbers');
    assert.match(text(doc), /Emergency \(government hotlines\)/);
    assert.match(text(doc), /33 ambulance provider record\(s\) are still stored here/);
    const sel = [...doc.querySelectorAll('.filters select')].find((s) => s.getAttribute('aria-label') === 'Records');
    sel.value = 'hotline'; sel.dispatchEvent(new w.Event('change')); await settle();
    assert.equal(rowsOf(doc).length, 11);
    sel.value = 'legacy'; sel.dispatchEvent(new w.Event('change')); await settle();
    assert.equal(rowsOf(doc).length, 33);
    assert.match(rowsOf(doc)[0].textContent, /legacy/);
    await click(w, btn(doc, 'Clear filters'));
  });
  await step('Ambulance page before migration: empty, statistics 0, copy card', async () => {
    await go(w, 'ambulances');
    const t = text(doc);
    assert.match(t, /Ambulance \(0\)/);
    assert.match(t, /Copy legacy records: 33 ambulance provider/);
    assert.match(t, /Total providers/);
  });
  await step('migration: preview, then copy 33, originals kept, no duplicates', async () => {
    await click(w, btn(doc, 'Review and copy…'));
    const dlg = doc.querySelector('.overlay');
    assert.equal(dlg.querySelectorAll('tbody tr').length, 33);
    await click(w, dlg.querySelector('#doMigrate')); await settle(80);
    assert.equal(Object.keys(B.db.ambulances).length, 33);
    assert.equal(Object.keys(B.db.emergency_numbers).length, 44, 'nothing deleted from Emergency');
    const ev = B.db.ambulances['amb-evercare-dhaka'];
    const old = before.find((n) => n.id === 'amb-evercare-dhaka');
    assert.equal(ev.phone, old.number); assert.deepEqual([ev.altPhone, ...ev.otherPhones], old.otherNumbers);
    assert.deepEqual(ev.verification, old.verification); assert.equal(ev.published, true); assert.equal(ev.divisionId, 'dhaka');
    const em = B.db.snapshots.emergency_numbers;
    assert.equal(new Set(em.map((n) => n.id)).size, em.length, 'no id twice in the Emergency list');
    assert.equal(em.length, 44, '11 hotlines + 33 providers for older apps');
    assert.equal(B.db.snapshots.ambulances.length, 33);
    assert.ok(Object.values(B.db.audit).some((a) => a.action === 'migrate' && a.collection === 'ambulances'));
    assert.match(text(doc), /Ambulance \(33\)/);
    assert.doesNotMatch(text(doc), /Copy legacy records/);
  });
  await step('migration is idempotent: nothing left to copy', async () => {
    const A = w.AmbulanceCore;
    assert.equal(A.pendingMigration(Object.values(B.db.emergency_numbers), Object.values(B.db.ambulances)).length, 0);
  });
  await step('statistics come from the records', async () => {
    const t = text(doc);
    const ver = Object.values(B.db.ambulances).filter((a) => a.verification.status === 'verified').length;
    assert.match(t, new RegExp(`${ver} ?Verified`));
    assert.match(t, new RegExp(`${33 - ver} ?Need verification`));
  });
  await step('add: 999 as a provider is refused (hotlines stay in Emergency)', async () => {
    await click(w, doc.querySelector('#add'));
    fill(w, editor(doc), { 'name.en': 'Not a provider', phone: '999' });
    await submit(w, editor(doc));
    assert.match(editor(doc).textContent, /government hotline/);
    assert.equal(Object.keys(B.db.ambulances).length, 33);
    doc.querySelector('.overlay').remove();
  });
  await step('add: a number already listed for another provider is refused', async () => {
    await click(w, doc.querySelector('#add'));
    fill(w, editor(doc), { 'name.en': 'Copy of Labaid', phone: '01713330088' });
    await submit(w, editor(doc));
    assert.match(editor(doc).textContent, /already listed for "Labaid Hospital"/);
    doc.querySelector('.overlay').remove();
  });
  await step('add: verified needs a source and a date; invalid numbers refused', async () => {
    await click(w, doc.querySelector('#add'));
    fill(w, editor(doc), { 'name.en': 'X', phone: '0171', 'verification.status': 'verified' });
    await submit(w, editor(doc));
    assert.match(editor(doc).textContent, /not a number that can be dialled/);
    fill(w, editor(doc), { phone: '01700000099' });
    await submit(w, editor(doc));
    assert.match(editor(doc).textContent, /needs a source/);
    assert.match(editor(doc).textContent, /needs the date/);
    doc.querySelector('.overlay').remove();
  });
  await step('add a fictional provider: saved as a draft, not on phones, admin note kept private', async () => {
    await click(w, doc.querySelector('#add'));
    const f = editor(doc);
    assert.equal(f.elements.namedItem('published').checked, false, 'new providers start as drafts');
    assert.equal(f.elements.namedItem('providerType').value, '', 'no category is assumed');
    fill(w, f, FICTIONAL);
    assert.equal(f.elements.namedItem('divisionId').value, 'sylhet', 'division follows the district');
    f.querySelector('textarea[name="__privateNote"]').value = 'Owner asked us not to publish the night number.';
    await submit(w, f);
    const a = B.db.ambulances['amb-test-rescue-ambulance-fictional'];
    assert.ok(a, 'saved');
    assert.equal(a.phone, '01700000001'); assert.equal(a.altPhone, '01700000002');
    assert.equal(a.divisionId, 'sylhet'); assert.equal(a.published, false);
    assert.deepEqual(a.ambulanceTypes, ['AC', 'ICU']);
    assert.equal(a.address, undefined, 'empty bilingual fields not stored');
    assert.equal(JSON.stringify(a).includes('night number'), false, 'note not in the public record');
    assert.match(B.db.ambulance_notes['amb-test-rescue-ambulance-fictional'].note, /night number/);
    assert.ok(!B.db.snapshots.ambulances.some((x) => x.id === a.id), 'draft not sent to phones');
  });
  await step('search by provider name and by phone number (any format)', async () => {
    for (const q of ['Test Rescue', '01700000001', '+8801700000001', '০১৭০০০০০০০১', '01700-000002']) {
      const s = doc.querySelector('#search'); s.value = q; s.dispatchEvent(new w.Event('input')); await settle();
      assert.equal(rowsOf(doc).length, 1, q);
      assert.match(rowsOf(doc)[0].textContent, /Test Rescue Ambulance/, q);
    }
    const s = doc.querySelector('#search'); s.value = ''; s.dispatchEvent(new w.Event('input')); await settle();
  });
  await step('filters: division, district, category, verification, publication', async () => {
    const sel = (label) => [...doc.querySelectorAll('.filters select')].find((s) => s.getAttribute('aria-label') === label);
    const pick = async (label, v) => { const s = sel(label); s.value = v; s.dispatchEvent(new w.Event('change')); await settle(); };
    await pick('Publication', 'no'); assert.equal(rowsOf(doc).length, 1);
    await pick('Publication', '');
    await pick('Division', 'khulna'); assert.equal(rowsOf(doc).length, 4);
    assert.ok([...sel('District').options].every((o) => !o.value || ['khulna', 'bagerhat', 'chuadanga', 'jashore', 'jhenaidah', 'kushtia', 'magura', 'meherpur', 'narail', 'satkhira'].includes(o.value)), 'districts of the division only');
    await pick('District', 'khulna'); assert.equal(rowsOf(doc).length, 4);
    await click(w, btn(doc, 'Clear filters'));
    await pick('Category', 'private'); assert.equal(rowsOf(doc).length, 6);
    await click(w, btn(doc, 'Clear filters'));
    await pick('Verification', 'verified');
    assert.ok(rowsOf(doc).every((r) => /verified/.test(r.textContent)));
    await click(w, btn(doc, 'Clear filters'));
    assert.equal(rowsOf(doc).length, 34);
  });
  await step('view complete details, including the private note', async () => {
    const row = rowsOf(doc).find((r) => /Test Rescue/.test(r.textContent));
    await click(w, btn(doc, 'View', row)); await settle();
    const t = doc.querySelector('.overlay').textContent;
    assert.match(t, /Non-profit/); assert.match(t, /Sylhet/); assert.match(t, /Fictional test source/); assert.match(t, /night number/);
    assert.ok(doc.querySelector('.overlay a[href="https://example.org/test"]'));
    doc.querySelector('.overlay').remove();
  });
  await step('publish: confirmation, then on phones (and for older apps)', async () => {
    const row = rowsOf(doc).find((r) => /Test Rescue/.test(r.textContent));
    await click(w, btn(doc, 'Publish', row)); await settle(40);
    assert.match(w.confirms.at(-1), /Publish "Test Rescue/);
    assert.equal(B.db.ambulances['amb-test-rescue-ambulance-fictional'].published, true);
    assert.ok(B.db.snapshots.ambulances.some((x) => x.id === 'amb-test-rescue-ambulance-fictional'));
    const legacy = B.db.snapshots.emergency_numbers.find((x) => x.id === 'amb-test-rescue-ambulance-fictional');
    assert.equal(legacy.category, 'ambulance'); assert.equal(legacy.number, '01700000001');
    assert.ok(!JSON.stringify(B.db.snapshots).includes('night number'), 'admin note never sent to phones');
  });
  await step('edit: change the name; phones get the new name', async () => {
    const row = rowsOf(doc).find((r) => /Test Rescue/.test(r.textContent));
    await click(w, btn(doc, 'Edit', row)); await settle();
    const f = editor(doc);
    assert.match(f.querySelector('textarea[name="__privateNote"]').value, /night number/);
    fill(w, f, { 'name.en': 'Test Rescue Ambulance (renamed)' });
    await submit(w, f);
    assert.equal(B.db.ambulances['amb-test-rescue-ambulance-fictional'].name.en, 'Test Rescue Ambulance (renamed)');
    assert.equal(B.db.snapshots.ambulances.find((x) => x.id === 'amb-test-rescue-ambulance-fictional').name.en, 'Test Rescue Ambulance (renamed)');
  });
  await step('unpublish: gone from phones, kept as draft', async () => {
    const row = rowsOf(doc).find((r) => /Test Rescue/.test(r.textContent));
    await click(w, btn(doc, 'Unpublish', row)); await settle(40);
    assert.ok(!B.db.snapshots.ambulances.some((x) => x.id === 'amb-test-rescue-ambulance-fictional'));
    assert.ok(!B.db.snapshots.emergency_numbers.some((x) => x.id === 'amb-test-rescue-ambulance-fictional'));
    assert.ok(B.db.ambulances['amb-test-rescue-ambulance-fictional']);
  });
  await step('delete asks first; "Cancel" keeps it', async () => {
    w.confirmAnswer = false;
    const row = rowsOf(doc).find((r) => /Test Rescue/.test(r.textContent));
    await click(w, btn(doc, 'Delete', row)); await settle(20);
    assert.match(w.confirms.at(-1), /Delete "Test Rescue/);
    assert.ok(B.db.ambulances['amb-test-rescue-ambulance-fictional']);
    w.confirmAnswer = true;
  });
  await step('delete: record and its private note removed, logged', async () => {
    const row = rowsOf(doc).find((r) => /Test Rescue/.test(r.textContent));
    await click(w, btn(doc, 'Delete', row)); await settle(40);
    assert.equal(B.db.ambulances['amb-test-rescue-ambulance-fictional'], undefined);
    assert.equal(B.db.ambulance_notes['amb-test-rescue-ambulance-fictional'], undefined);
    const actions = Object.values(B.db.audit).filter((a) => a.collection === 'ambulances').map((a) => a.action);
    for (const a of ['migrate', 'add', 'publish', 'edit', 'unpublish', 'delete']) assert.ok(actions.includes(a), a);
  });
  await step('Emergency: duplicate hotline and ambulance provider numbers are refused; 999 stays', async () => {
    await go(w, 'emergency_numbers');
    await click(w, doc.querySelector('#add'));
    fill(w, editor(doc), { number: '999', 'name.en': 'Second 999' });
    await submit(w, editor(doc));
    assert.match(editor(doc).textContent, /already on this page/);
    fill(w, editor(doc), { number: '01713330088', 'name.en': 'Labaid' });
    await submit(w, editor(doc));
    assert.match(editor(doc).textContent, /booking number of the ambulance provider/);
    doc.querySelector('.overlay').remove();
    assert.equal(B.db.emergency_numbers['bd-999'].published, true);
    assert.equal(B.db.snapshots.emergency_numbers[0].number, '999');
    assert.doesNotMatch(editor(doc)?.textContent || '', /District/);
  });
  await step('Emergency: add a fictional government helpline with agency and hours', async () => {
    await click(w, doc.querySelector('#add'));
    const f = editor(doc);
    assert.equal(f.elements.namedItem('districtId'), null, 'no district field: hotlines are national');
    fill(w, f, { number: '12345', category: 'government', 'name.en': 'Fictional test helpline', 'agency.en': 'Test Ministry', 'hours.en': '9am-5pm' });
    await submit(w, f);
    const n = B.db.emergency_numbers['bd-12345'];
    assert.equal(n.agency.en, 'Test Ministry'); assert.equal(n.hours.en, '9am-5pm'); assert.equal(n.published, true);
    assert.ok(B.db.snapshots.emergency_numbers.some((x) => x.id === 'bd-12345'));
    // Clean up the fictional record.
    const row = rowsOf(doc).find((r) => /Fictional test helpline/.test(r.textContent));
    await click(w, btn(doc, 'Delete', row)); await settle(40);
    assert.equal(B.db.emergency_numbers['bd-12345'], undefined);
  });
  await step('dashboard after migration: no copy to-do; stats', async () => {
    await go(w, 'dashboard'); await settle(40);
    assert.doesNotMatch(text(doc), /still stored in the Emergency list/);
    assert.match(text(doc), /33 published/);
  });
  await step('backup includes ambulances and admin notes', async () => {
    await go(w, 'import');
    let blob; w.Blob = class { constructor(parts) { blob = parts.join(''); } };
    await click(w, btn(doc, '⭳ Download backup')); await settle(40);
    const j = JSON.parse(blob);
    assert.equal(j.ambulances.length, 33); assert.ok(Array.isArray(j.ambulance_notes));
  });
}

// ---------------------------------------------------------------------------
{
  const { w, B, doc } = await boot({ denyAmbulances: true });
  B.signInAs({ email: 'owner@example.org', emailVerified: true, uid: 'u3' }); await settle(60);
  await step('rules not deployed yet: dashboard says so, Emergency publishing keeps working', async () => {
    assert.match(text(doc), /The Ambulance list cannot be read/);
    await click(w, btn(doc, '⟳ Send content to phones now')); await settle(60);
    assert.equal(B.db.meta.content.chunks.ambulances, undefined);
    assert.equal(B.db.snapshots.emergency_numbers.length, 44);
  });
  await step('rules not deployed yet: Ambulance page explains what to do', async () => {
    await go(w, 'ambulances');
    assert.match(text(doc), /security rules in firebase\/firestore.rules must be deployed/);
  });
}

for (const r of results) console.log(r.join('  '));
const failed = results.filter((r) => r[0] === 'FAIL').length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
