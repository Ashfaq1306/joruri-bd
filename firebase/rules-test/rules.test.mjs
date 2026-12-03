import fs from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, where, limit, updateDoc } from 'firebase/firestore';

const env = await initializeTestEnvironment({
  projectId: 'demo-joruri',
  firestore: { rules: fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8191 },
});
await env.withSecurityRulesDisabled(async (c) => {
  const db = c.firestore();
  await setDoc(doc(db, 'admins/owner@gmail.com'), { role: 'owner', email: 'owner@gmail.com' });
  await setDoc(doc(db, 'admins/editor@gmail.com'), { role: 'editor', email: 'editor@gmail.com' });
  await setDoc(doc(db, 'meta/content'), { version: 1 });
  await setDoc(doc(db, 'meta/app'), { latestVersionCode: 10 });
  await setDoc(doc(db, 'emergency_numbers/bd-999'), { number: '999', published: true });
  await setDoc(doc(db, 'announcements/a1'), { title: { en: 'Hi' }, published: true });
  await setDoc(doc(db, 'announcements/a2'), { title: { en: 'Draft' }, published: false });
  await setDoc(doc(db, 'donors/d1'), { name: 'X', shareConsent: true, hidden: false, bloodGroup: 'A+' });
});

const tok = (email, verified = true) => ({ email, email_verified: verified });
const owner = env.authenticatedContext('uidOwner', tok('Owner@gmail.com')).firestore();
const editor = env.authenticatedContext('uidEditor', tok('editor@gmail.com')).firestore();
const stranger = env.authenticatedContext('uidX', tok('x@gmail.com')).firestore();
const unverified = env.authenticatedContext('uidU', tok('owner@gmail.com', false)).firestore();
const anon = env.unauthenticatedContext().firestore();

const results = [];
async function t(name, p) { try { await p; results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name, e.message]); } }

// public phones
await t('anon reads meta/app', assertSucceeds(getDoc(doc(anon, 'meta/app'))));
await t('anon reads published announcements', assertSucceeds(getDocs(query(collection(anon, 'announcements'), where('published', '==', true)))));
await t('anon cannot list all announcements', assertFails(getDocs(collection(anon, 'announcements'))));
await t('anon reads snapshots', assertSucceeds(getDoc(doc(anon, 'snapshots/hospitals-0'))));
await t('anon cannot write snapshots', assertFails(setDoc(doc(anon, 'snapshots/hospitals-0'), { json: '[]' })));
await t('editor writes snapshots', assertSucceeds(setDoc(doc(editor, 'snapshots/hospitals-0'), { json: '[]' })));
await t('anon cannot write content', assertFails(setDoc(doc(anon, 'emergency_numbers/x'), { number: '1', published: true })));
await t('anon reads published police stations', assertSucceeds(getDocs(query(collection(anon, 'police_stations'), where('published', '==', true)))));
await t('anon cannot change a police station', assertFails(setDoc(doc(anon, 'police_stations/ps1'), { name: 'X', phone: '+8801700000000', published: true })));
await t('stranger cannot change a police station', assertFails(setDoc(doc(stranger, 'police_stations/ps1'), { name: 'X', phone: '+8801700000000', published: true })));
await t('editor writes a police station', assertSucceeds(setDoc(doc(editor, 'police_stations/ps1'), { name: 'Ramna', phone: '+8801320039492', published: true })));
await t('anon reads published fire stations', assertSucceeds(getDocs(query(collection(anon, 'fire_stations'), where('published', '==', true)))));
await t('anon cannot change a fire station', assertFails(setDoc(doc(anon, 'fire_stations/fs1'), { name: 'X', phone: '+8801700000000', published: true })));
await t('stranger cannot change a fire station', assertFails(setDoc(doc(stranger, 'fire_stations/fs1'), { name: 'X', phone: '+8801700000000', published: true })));
await t('editor writes a fire station', assertSucceeds(setDoc(doc(editor, 'fire_stations/fs1'), { name: 'Fatullah Fire Station', phone: '+8801901020838', published: true })));
await t('anon reads published medicine changes', assertSucceeds(getDocs(query(collection(anon, 'medicines'), where('published', '==', true)))));
await t('anon cannot change a medicine', assertFails(setDoc(doc(anon, 'medicines/m1'), { brand: 'X', published: true })));
await t('stranger cannot change a medicine', assertFails(setDoc(doc(stranger, 'medicines/m1'), { brand: 'X', published: true })));
await t('editor corrects a medicine price', assertSucceeds(setDoc(doc(editor, 'medicines/m1'), { brand: 'Napa', generic: 'Paracetamol', packs: [{ pack: '10 x 10', price: 1.2 }], replaces: 'k', published: true })));
await t('anon cannot list donors', assertFails(getDocs(query(collection(anon, 'donors'), where('shareConsent', '==', true), where('hidden', '==', false), limit(10)))));
// ambulance providers (2026-12)
await env.withSecurityRulesDisabled(async (c) => {
  const db = c.firestore();
  await setDoc(doc(db, 'ambulances/amb-pub'), { name: { en: 'Test Ambulance' }, phone: '01700000001', published: true });
  await setDoc(doc(db, 'ambulances/amb-draft'), { name: { en: 'Draft Ambulance' }, phone: '01700000002', published: false });
  await setDoc(doc(db, 'ambulance_notes/amb-pub'), { note: 'private' });
});
const amb = (over = {}) => ({ name: { en: 'Test Ambulance', bn: '' }, phone: '01700000003', published: false, verification: { status: 'unverified' }, ...over });
await t('anon reads published ambulances', assertSucceeds(getDocs(query(collection(anon, 'ambulances'), where('published', '==', true)))));
await t('anon reads one published ambulance', assertSucceeds(getDoc(doc(anon, 'ambulances/amb-pub'))));
await t('anon cannot read a draft ambulance', assertFails(getDoc(doc(anon, 'ambulances/amb-draft'))));
await t('anon cannot list all ambulances', assertFails(getDocs(collection(anon, 'ambulances'))));
await t('stranger cannot read a draft ambulance', assertFails(getDoc(doc(stranger, 'ambulances/amb-draft'))));
await t('anon cannot write an ambulance', assertFails(setDoc(doc(anon, 'ambulances/x'), amb())));
await t('stranger cannot write an ambulance', assertFails(setDoc(doc(stranger, 'ambulances/x'), amb())));
await t('stranger cannot publish a draft', assertFails(updateDoc(doc(stranger, 'ambulances/amb-draft'), { published: true })));
await t('stranger cannot delete an ambulance', assertFails(deleteDoc(doc(stranger, 'ambulances/amb-pub'))));
await t('unverified email cannot write an ambulance', assertFails(setDoc(doc(unverified, 'ambulances/x'), amb())));
await t('editor adds an ambulance', assertSucceeds(setDoc(doc(editor, 'ambulances/x'), amb())));
await t('editor adds a hotline-style short number (10678)', assertSucceeds(setDoc(doc(editor, 'ambulances/y'), amb({ phone: '10678' }))));
await t('editor publishes an ambulance', assertSucceeds(updateDoc(doc(editor, 'ambulances/x'), { published: true })));
await t('editor reads a draft ambulance', assertSucceeds(getDoc(doc(editor, 'ambulances/amb-draft'))));
await t('ambulance without a number refused', assertFails(setDoc(doc(editor, 'ambulances/z'), amb({ phone: '' }))));
await t('ambulance with a bad number refused', assertFails(setDoc(doc(editor, 'ambulances/z'), amb({ phone: '+44 20 7946 0000' }))));
await t('ambulance without a name refused', assertFails(setDoc(doc(editor, 'ambulances/z'), amb({ name: { en: '', bn: '' } }))));
await t('ambulance without publication flag refused', assertFails(setDoc(doc(editor, 'ambulances/z'), { name: { en: 'X' }, phone: '01700000004' })));
await t('ambulance with unknown verification status refused', assertFails(setDoc(doc(editor, 'ambulances/z'), amb({ verification: { status: 'approved' } }))));
await t('editor deletes an ambulance', assertSucceeds(deleteDoc(doc(editor, 'ambulances/y'))));
await t('anon cannot read admin notes', assertFails(getDoc(doc(anon, 'ambulance_notes/amb-pub'))));
await t('stranger cannot read admin notes', assertFails(getDoc(doc(stranger, 'ambulance_notes/amb-pub'))));
await t('stranger cannot write admin notes', assertFails(setDoc(doc(stranger, 'ambulance_notes/amb-pub'), { note: 'x' })));
await t('editor reads and writes admin notes', assertSucceeds(setDoc(doc(editor, 'ambulance_notes/amb-pub'), { note: 'Called 2026-12-03' })));
await t('editor deletes admin notes', assertSucceeds(deleteDoc(doc(editor, 'ambulance_notes/amb-pub'))));
// emergency hotlines unchanged
await t('anon reads published emergency numbers', assertSucceeds(getDocs(query(collection(anon, 'emergency_numbers'), where('published', '==', true)))));
await t('editor writes an emergency hotline', assertSucceeds(setDoc(doc(editor, 'emergency_numbers/bd-102'), { number: '102', published: true })));
// admin checks
await t('owner (mixed-case email) reads own admin entry', assertSucceeds(getDoc(doc(owner, 'admins/owner@gmail.com'))));
await t('stranger can check own (missing) admin entry', assertSucceeds(getDoc(doc(stranger, 'admins/x@gmail.com'))));
await t('stranger cannot read others admin entry', assertFails(getDoc(doc(stranger, 'admins/owner@gmail.com'))));
await t('stranger cannot write content', assertFails(setDoc(doc(stranger, 'emergency_numbers/x'), { number: '1' })));
await t('stranger cannot make self admin', assertFails(setDoc(doc(stranger, 'admins/x@gmail.com'), { role: 'owner', email: 'x@gmail.com' })));
await t('unverified email is not admin', assertFails(setDoc(doc(unverified, 'meta/content'), { version: 2 })));
await t('editor writes content', assertSucceeds(setDoc(doc(editor, 'hospitals/h1'), { name: 'H', published: true })));
await t('editor writes announcement', assertSucceeds(setDoc(doc(editor, 'announcements/a3'), { title: { en: 'x' }, published: true })));
await t('editor bumps meta/content', assertSucceeds(setDoc(doc(editor, 'meta/content'), { version: 2 })));
await t('editor lists admins', assertSucceeds(getDocs(collection(editor, 'admins'))));
await t('editor cannot add admins', assertFails(setDoc(doc(editor, 'admins/new@gmail.com'), { role: 'editor', email: 'new@gmail.com' })));
await t('owner adds admin', assertSucceeds(setDoc(doc(owner, 'admins/new@gmail.com'), { role: 'editor', email: 'new@gmail.com', addedBy: 'owner@gmail.com', addedAt: 'x' })));
await t('owner cannot add bad role', assertFails(setDoc(doc(owner, 'admins/bad@gmail.com'), { role: 'god', email: 'bad@gmail.com' })));
await t('owner cannot add upper-case id', assertFails(setDoc(doc(owner, 'admins/Bad@gmail.com'), { role: 'editor', email: 'x' })));
await t('owner removes admin', assertSucceeds(deleteDoc(doc(owner, 'admins/new@gmail.com'))));
await t('owner cannot remove self', assertFails(deleteDoc(doc(owner, 'admins/owner@gmail.com'))));
await t('editor writes audit', assertSucceeds(setDoc(doc(editor, 'audit/e1'), { action: 'edit', collection: 'x', docId: '', summary: '', at: 'now', by: 'editor@gmail.com' })));
await t('editor cannot change audit', assertFails(updateDoc(doc(editor, 'audit/e1'), { summary: 'changed' })));
// donors
await t('signed-in user lists consented donors', assertSucceeds(getDocs(query(collection(stranger, 'donors'), where('shareConsent', '==', true), where('hidden', '==', false), where('bloodGroup', 'in', ['A+']), limit(300)))));
await t('user creates own listing', assertSucceeds(setDoc(doc(stranger, 'donors/uidX'), { id: 'uidX', uid: 'uidX', source: 'app', name: 'Me', bloodGroup: 'O+', phone: '+8801712345678', districtId: 'dhaka', area: '', available: true, shareConsent: true, hidden: false, verified: false })));
await t('user cannot verify self', assertFails(updateDoc(doc(stranger, 'donors/uidX'), { verified: true })));
await t('editor hides a donor', assertSucceeds(updateDoc(doc(editor, 'donors/uidX'), { hidden: true })));
await t('user cannot un-hide self', assertFails(updateDoc(doc(stranger, 'donors/uidX'), { hidden: false })));
// "Delete my data": the owner removes everything, also a hidden listing
await t('owner deletes own hidden listing', assertSucceeds(deleteDoc(doc(stranger, 'donors/uidX'))));
await t('owner deletes missing listing', assertSucceeds(deleteDoc(doc(stranger, 'donors/uidX'))));
await t('user cannot delete another listing', assertFails(deleteDoc(doc(stranger, 'donors/d1'))));
// private profile with emergency contacts
const profile = { name: 'Me', phone: '+8801712345678', bloodGroup: 'O+', districtId: 'dhaka', area: '', donor: true, available: true, consent: false };
const contacts = [{ id: 'c1', name: 'Amma', phone: '+8801811000000' }];
await t('user saves profile with contacts', assertSucceeds(setDoc(doc(stranger, 'users/uidX'), { ...profile, contacts, updatedAt: '2026-11-21T00:00:00Z' })));
await t('too many contacts refused', assertFails(setDoc(doc(stranger, 'users/uidX'), { ...profile, contacts: [1, 2, 3, 4, 5, 6] })));
await t('unknown profile field refused', assertFails(setDoc(doc(stranger, 'users/uidX'), { ...profile, admin: true })));
const otherUser = env.authenticatedContext('uidY', tok('y@gmail.com')).firestore();
await t('other user cannot read profile', assertFails(getDoc(doc(otherUser, 'users/uidX'))));
await t('admin can read profile', assertSucceeds(getDoc(doc(editor, 'users/uidX'))));
await t('owner deletes profile', assertSucceeds(deleteDoc(doc(stranger, 'users/uidX'))));

await env.cleanup();
for (const r of results) console.log(r.join('  '));
console.log(results.filter((r) => r[0] === 'FAIL').length ? 'SOME FAILED' : `ALL ${results.length} PASSED`);
process.exit(results.some((r) => r[0] === 'FAIL') ? 1 : 0);
