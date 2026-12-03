// JORURI BD admin website. Talks only to window.JoruriBackend.
// Every content change raises a version number; phones download the new
// content the next time they are online.
'use strict';

const LOC = {"divisions": [{"id": "barishal", "en": "Barishal", "bn": "বরিশাল"}, {"id": "chattogram", "en": "Chattogram", "bn": "চট্টগ্রাম"}, {"id": "dhaka", "en": "Dhaka", "bn": "ঢাকা"}, {"id": "khulna", "en": "Khulna", "bn": "খুলনা"}, {"id": "mymensingh", "en": "Mymensingh", "bn": "ময়মনসিংহ"}, {"id": "rajshahi", "en": "Rajshahi", "bn": "রাজশাহী"}, {"id": "rangpur", "en": "Rangpur", "bn": "রংপুর"}, {"id": "sylhet", "en": "Sylhet", "bn": "সিলেট"}], "districts": [{"id": "barguna", "divisionId": "barishal", "en": "Barguna", "bn": "বরগুনা"}, {"id": "barishal", "divisionId": "barishal", "en": "Barishal", "bn": "বরিশাল"}, {"id": "bhola", "divisionId": "barishal", "en": "Bhola", "bn": "ভোলা"}, {"id": "jhalokati", "divisionId": "barishal", "en": "Jhalokati", "bn": "ঝালকাঠি"}, {"id": "patuakhali", "divisionId": "barishal", "en": "Patuakhali", "bn": "পটুয়াখালী"}, {"id": "pirojpur", "divisionId": "barishal", "en": "Pirojpur", "bn": "পিরোজপুর"}, {"id": "bandarban", "divisionId": "chattogram", "en": "Bandarban", "bn": "বান্দরবান"}, {"id": "brahmanbaria", "divisionId": "chattogram", "en": "Brahmanbaria", "bn": "ব্রাহ্মণবাড়িয়া"}, {"id": "chandpur", "divisionId": "chattogram", "en": "Chandpur", "bn": "চাঁদপুর"}, {"id": "chattogram", "divisionId": "chattogram", "en": "Chattogram", "bn": "চট্টগ্রাম"}, {"id": "cumilla", "divisionId": "chattogram", "en": "Cumilla", "bn": "কুমিল্লা"}, {"id": "coxs-bazar", "divisionId": "chattogram", "en": "Cox's Bazar", "bn": "কক্সবাজার"}, {"id": "feni", "divisionId": "chattogram", "en": "Feni", "bn": "ফেনী"}, {"id": "khagrachhari", "divisionId": "chattogram", "en": "Khagrachhari", "bn": "খাগড়াছড়ি"}, {"id": "lakshmipur", "divisionId": "chattogram", "en": "Lakshmipur", "bn": "লক্ষ্মীপুর"}, {"id": "noakhali", "divisionId": "chattogram", "en": "Noakhali", "bn": "নোয়াখালী"}, {"id": "rangamati", "divisionId": "chattogram", "en": "Rangamati", "bn": "রাঙ্গামাটি"}, {"id": "dhaka", "divisionId": "dhaka", "en": "Dhaka", "bn": "ঢাকা"}, {"id": "faridpur", "divisionId": "dhaka", "en": "Faridpur", "bn": "ফরিদপুর"}, {"id": "gazipur", "divisionId": "dhaka", "en": "Gazipur", "bn": "গাজীপুর"}, {"id": "gopalganj", "divisionId": "dhaka", "en": "Gopalganj", "bn": "গোপালগঞ্জ"}, {"id": "kishoreganj", "divisionId": "dhaka", "en": "Kishoreganj", "bn": "কিশোরগঞ্জ"}, {"id": "madaripur", "divisionId": "dhaka", "en": "Madaripur", "bn": "মাদারীপুর"}, {"id": "manikganj", "divisionId": "dhaka", "en": "Manikganj", "bn": "মানিকগঞ্জ"}, {"id": "munshiganj", "divisionId": "dhaka", "en": "Munshiganj", "bn": "মুন্সিগঞ্জ"}, {"id": "narayanganj", "divisionId": "dhaka", "en": "Narayanganj", "bn": "নারায়ণগঞ্জ"}, {"id": "narsingdi", "divisionId": "dhaka", "en": "Narsingdi", "bn": "নরসিংদী"}, {"id": "rajbari", "divisionId": "dhaka", "en": "Rajbari", "bn": "রাজবাড়ী"}, {"id": "shariatpur", "divisionId": "dhaka", "en": "Shariatpur", "bn": "শরীয়তপুর"}, {"id": "tangail", "divisionId": "dhaka", "en": "Tangail", "bn": "টাঙ্গাইল"}, {"id": "bagerhat", "divisionId": "khulna", "en": "Bagerhat", "bn": "বাগেরহাট"}, {"id": "chuadanga", "divisionId": "khulna", "en": "Chuadanga", "bn": "চুয়াডাঙ্গা"}, {"id": "jashore", "divisionId": "khulna", "en": "Jashore", "bn": "যশোর"}, {"id": "jhenaidah", "divisionId": "khulna", "en": "Jhenaidah", "bn": "ঝিনাইদহ"}, {"id": "khulna", "divisionId": "khulna", "en": "Khulna", "bn": "খুলনা"}, {"id": "kushtia", "divisionId": "khulna", "en": "Kushtia", "bn": "কুষ্টিয়া"}, {"id": "magura", "divisionId": "khulna", "en": "Magura", "bn": "মাগুরা"}, {"id": "meherpur", "divisionId": "khulna", "en": "Meherpur", "bn": "মেহেরপুর"}, {"id": "narail", "divisionId": "khulna", "en": "Narail", "bn": "নড়াইল"}, {"id": "satkhira", "divisionId": "khulna", "en": "Satkhira", "bn": "সাতক্ষীরা"}, {"id": "jamalpur", "divisionId": "mymensingh", "en": "Jamalpur", "bn": "জামালপুর"}, {"id": "mymensingh", "divisionId": "mymensingh", "en": "Mymensingh", "bn": "ময়মনসিংহ"}, {"id": "netrokona", "divisionId": "mymensingh", "en": "Netrokona", "bn": "নেত্রকোনা"}, {"id": "sherpur", "divisionId": "mymensingh", "en": "Sherpur", "bn": "শেরপুর"}, {"id": "bogura", "divisionId": "rajshahi", "en": "Bogura", "bn": "বগুড়া"}, {"id": "chapainawabganj", "divisionId": "rajshahi", "en": "Chapainawabganj", "bn": "চাঁপাইনবাবগঞ্জ"}, {"id": "joypurhat", "divisionId": "rajshahi", "en": "Joypurhat", "bn": "জয়পুরহাট"}, {"id": "naogaon", "divisionId": "rajshahi", "en": "Naogaon", "bn": "নওগাঁ"}, {"id": "natore", "divisionId": "rajshahi", "en": "Natore", "bn": "নাটোর"}, {"id": "pabna", "divisionId": "rajshahi", "en": "Pabna", "bn": "পাবনা"}, {"id": "rajshahi", "divisionId": "rajshahi", "en": "Rajshahi", "bn": "রাজশাহী"}, {"id": "sirajganj", "divisionId": "rajshahi", "en": "Sirajganj", "bn": "সিরাজগঞ্জ"}, {"id": "dinajpur", "divisionId": "rangpur", "en": "Dinajpur", "bn": "দিনাজপুর"}, {"id": "gaibandha", "divisionId": "rangpur", "en": "Gaibandha", "bn": "গাইবান্ধা"}, {"id": "kurigram", "divisionId": "rangpur", "en": "Kurigram", "bn": "কুড়িগ্রাম"}, {"id": "lalmonirhat", "divisionId": "rangpur", "en": "Lalmonirhat", "bn": "লালমনিরহাট"}, {"id": "nilphamari", "divisionId": "rangpur", "en": "Nilphamari", "bn": "নীলফামারী"}, {"id": "panchagarh", "divisionId": "rangpur", "en": "Panchagarh", "bn": "পঞ্চগড়"}, {"id": "rangpur", "divisionId": "rangpur", "en": "Rangpur", "bn": "রংপুর"}, {"id": "thakurgaon", "divisionId": "rangpur", "en": "Thakurgaon", "bn": "ঠাকুরগাঁও"}, {"id": "habiganj", "divisionId": "sylhet", "en": "Habiganj", "bn": "হবিগঞ্জ"}, {"id": "moulvibazar", "divisionId": "sylhet", "en": "Moulvibazar", "bn": "মৌলভীবাজার"}, {"id": "sunamganj", "divisionId": "sylhet", "en": "Sunamganj", "bn": "সুনামগঞ্জ"}, {"id": "sylhet", "divisionId": "sylhet", "en": "Sylhet", "bn": "সিলেট"}]};
const ALIASES = {"chittagong": "chattogram", "comilla": "cumilla", "barisal": "barishal", "jessore": "jashore", "bogra": "bogura", "chapai nawabganj": "chapainawabganj", "nawabganj": "chapainawabganj", "coxsbazar": "coxs-bazar", "cox bazar": "coxs-bazar", "jhalakathi": "jhalokati", "jhalakati": "jhalokati", "maulvibazar": "moulvibazar", "netrakona": "netrokona", "lakshmipur": "lakshmipur", "laxmipur": "lakshmipur", "khagrachari": "khagrachhari", "rangamati": "rangamati", "jhenaidaha": "jhenaidah", "narshingdi": "narsingdi"};
const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const NUMBER_CATEGORIES = ['national', 'police', 'fire', 'ambulance', 'health', 'womenChildren', 'government', 'disaster'];
const GUIDE_ICONS = ['heart', 'stroke', 'unconscious', 'choking', 'bleeding', 'burn', 'fracture', 'electric', 'drowning', 'snake',
  'animal', 'poison', 'seizure', 'road', 'fire', 'gas', 'collapse', 'flood', 'cyclone', 'earthquake', 'lightning', 'landslide', 'storm', 'heat', 'cold'];
// Collections the phones download (each save raises meta/content.version).
const CONTENT = ['emergency_numbers', 'ambulances', 'guides', 'hospitals', 'pharmacies', 'medicines', 'police_stations', 'fire_stations', 'announcements'];
// Shared rules for the Ambulance section (admin/ambulance-core.js, loaded first).
const AC = window.AmbulanceCore;
const PROVIDER_LABEL = Object.fromEntries(AC.PROVIDER_TYPES);
// Admin-only notes about an ambulance provider. Kept out of the provider
// record because published records can be read by anyone.
const AMBULANCE_NOTES = 'ambulance_notes';
const ICONS = {
  alerts: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
  dashboard: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  announcements: 'M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm11.5 3c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z',
  ambulances: 'M17 5H3c-1.1 0-2 .89-2 2v9h2c0 1.65 1.34 3 3 3s3-1.35 3-3h5.5c0 1.65 1.34 3 3 3s3-1.35 3-3H23v-5l-6-6zM3 11V7h4v4H3zm3 6.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM13 11H9V7h4v4zm5 6.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM15 11V7h1l4 4h-5z',
  emergency_numbers: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
  hospitals: 'M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z',
  pharmacies: 'M21 5h-2.64l1.14-3.14L17.15 1l-1.46 4H3v2l2 6-2 6v2h18v-2l-2-6 2-6V5zm-5 9h-3v3h-2v-3H8v-2h3V9h2v3h3v2z',
  medicines: 'M4.22 11.29l7.07-7.07a5 5 0 0 1 7.07 7.07l-7.07 7.07a5 5 0 0 1-7.07-7.07zm1.41 1.42a3 3 0 0 0 4.24 4.24l3.54-3.54-4.24-4.24-3.54 3.54z',
  police_stations: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 6h2v2h2v2h-2v2h-2v-2H9V9h2V7z',
  fire_stations: 'M19.48 12.35c-1.57-4.08-7.16-4.3-5.81-10.23.1-.44-.37-.78-.75-.55C9.29 3.71 6.68 8 8.87 13.62c.18.46-.36.89-.75.59-1.81-1.37-2-3.34-1.84-4.75.06-.52-.62-.77-.91-.34C4.69 10.16 4 11.84 4 14.37c.38 5.6 5.11 7.32 6.81 7.54 2.43.31 5.06-.14 6.95-1.87 2.08-1.93 2.84-5.01 1.72-7.69zm-9.28 5.03c1.44-.35 2.18-1.39 2.38-2.31.33-1.43-.96-2.83-.09-5.09.33 1.87 3.27 3.04 3.27 5.08.08 2.53-2.66 4.7-5.56 2.32z',
  guides: 'M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z',
  donors: 'M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8z',
  app: 'M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14zm-1-6h-3V8h-2v5H8l4 4 4-4z',
  admins: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z',
  import: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  audit: 'M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z',
};
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'ico'); svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICONS[name] || ''); svg.append(p);
  return svg;
}

/* ---------- small helpers (DOM built with text nodes: no HTML injection) ---------- */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = !!v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}
const $ = (sel) => document.querySelector(sel);
const getPath = (o, path) => path.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
function setPath(o, path, v) { const ks = path.split('.'); let cur = o; ks.slice(0, -1).forEach((k) => { cur[k] = cur[k] && typeof cur[k] === 'object' ? cur[k] : {}; cur = cur[k]; }); cur[ks.at(-1)] = v; }
function clean(o) { // Firestore rejects undefined
  if (Array.isArray(o)) return o.map(clean);
  if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, clean(v)]));
  return o;
}
const slug = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const today = () => new Date().toISOString().slice(0, 10);
function toast(msg, bad) { const t = h('div', { class: 'toast' + (bad ? ' bad' : '') }, msg); document.body.append(t); setTimeout(() => t.remove(), 3500); }

/* ---------- same rules as packages/core (BdPhone, BloodGroup, BdLocations) ---------- */
function cleanDigits(s) { let o = ''; for (const ch of String(s || '')) { const u = ch.charCodeAt(0); if (u >= 48 && u <= 57) o += ch; else if (u >= 0x09E6 && u <= 0x09EF) o += String.fromCharCode(48 + u - 0x09E6); else if (u === 43 && o === '') o += ch; } return o; }
function normMobile(s) { let d = cleanDigits(s); if (d.startsWith('+880')) d = '0' + d.slice(4); else if (d.startsWith('880')) d = '0' + d.slice(3); return /^01[3-9]\d{8}$/.test(d) ? '+88' + d : null; }
function normContact(s) { const m = normMobile(s); if (m) return m; const d = cleanDigits(s); const c = d.replace('+', '').length; return c < 6 || c > 15 ? null : d; }
function parseGroup(s) {
  let v = String(s || '').toUpperCase().replace(/\s+/g, '').replace('\u2212', '-');
  v = v.replace('POSITIVE', '+').replace('NEGATIVE', '-').replace('POS', '+').replace('NEG', '-').replace('VE', '');
  return GROUPS.includes(v) ? v : null;
}
function findDistrict(input) {
  const raw = String(input || '').trim(); const key = raw.toLowerCase().replace(/'/g, '');
  if (!key) return null;
  const id = ALIASES[key] || key.replace(/[^a-z\u0980-\u09FF]+/g, '-');
  return LOC.districts.find((d) => d.id === id || d.bn === raw || d.en.toLowerCase().replace(/'/g, '') === key) || null;
}
const yes = (v) => ['yes', 'y', 'true', '1', 'হ্যাঁ', 'হা'].includes(String(v || '').trim().toLowerCase());
const districtName = (id) => (LOC.districts.find((d) => d.id === id) || {}).en || id || '';
const divisionName = (id) => (LOC.divisions.find((d) => d.id === id) || {}).en || id || '';

const LEVELS = { info: 'Info (green)', warning: 'Warning (amber)', urgent: 'Urgent (red, cannot be closed)' };
const isExpired = (d) => !!d.endsAt && d.endsAt < today();

/* ---------- what can be edited ---------- */
const bi = (k, label, multi) => ({ k, label, type: multi ? 'bi-multi' : 'bi' });
const SCHEMAS = {
  emergency_numbers: {
    title: 'Emergency (government hotlines)', idFrom: (d) => 'bd-' + slug(d.number),
    intro: 'Government emergency hotlines and official government helplines only: 999, Fire Service 102, 109, 1098, 16263, 1090 and the like. '
      + 'An ambulance provider\'s own booking number (a hospital, private or non-profit ambulance, or a government ambulance pool) belongs on the Ambulance page, not here. '
      + '999 stays here even though it can send an ambulance.',
    view: true, toggle: true,
    top: () => legacyAmbulanceNotice(),
    columns: [['Number', (d) => d.number], ['Name', (d) => d.name?.en],
      ['Type', (d) => AC.isLegacyAmbulance(d) ? '⚠ Ambulance provider (legacy, see Ambulance page)' : d.category],
      ['Agency', (d) => d.agency?.en || ''],
      ['Checked', (d) => d.verification?.status === 'verified' ? '✔ verified' : '⚠ not yet'], ['Checked on', (d) => d.verification?.checkedOn || ''],
      ['On phones', (d) => d.published ? 'Yes' : 'Hidden']],
    filters: [
      { k: 'kind', label: 'Records', options: () => [['hotline', 'Government hotlines'], ['legacy', 'Legacy ambulance records']],
        test: (d, v) => (v === 'legacy') === AC.isLegacyAmbulance(d) },
      { k: 'category', label: 'Service', options: () => NUMBER_CATEGORIES.map((c) => [c, c]), test: (d, v) => d.category === v },
      { k: 'agency', label: 'Agency', options: (items) => [...new Set(items.map((d) => d.agency?.en).filter(Boolean))].sort().map((a) => [a, a]),
        test: (d, v) => d.agency?.en === v },
      { k: 'verification', label: 'Checked', options: () => [['verified', 'Verified'], ['unverified', 'Not verified']], test: (d, v) => (d.verification?.status || 'unverified') === v },
      { k: 'published', label: 'On phones', options: () => [['yes', 'Published'], ['no', 'Hidden']], test: (d, v) => !!d.published === (v === 'yes') },
    ],
    validate: (d) => validateHotline(d),
    stripEmpty: ['agency', 'hours'],
    fields: [
      { k: 'number', label: 'Hotline number to dial (e.g. 999, 102, 16263)', required: true },
      { k: 'category', label: 'Service', type: 'select', options: NUMBER_CATEGORIES },
      { k: 'alsoCovers', label: 'Also shown under (comma separated: police, fire, ambulance). 999 covers all three.', type: 'csv' },
      bi('name', 'Hotline / service name'), bi('agency', 'Responsible government agency (e.g. Bangladesh Police)'), bi('description', 'Description', true),
      bi('hours', 'Operating hours (only if verified, e.g. 24 hours)'),
      { k: 'otherNumbers', label: 'Other numbers of the same hotline (comma separated)', type: 'csv' },
      { k: 'verification.status', label: 'Checked by a person?', type: 'select', options: ['unverified', 'verified'] },
      { k: 'verification.sourceName', label: 'Source name (e.g. Bangladesh Police website)' },
      { k: 'verification.sourceUrl', label: 'Source link' },
      { k: 'verification.checkedOn', label: 'Last verified on', type: 'date' },
      { k: 'verification.note', label: 'Note' },
      { k: 'published', label: 'Show on phones', type: 'checkbox', default: true },
    ],
  },
  ambulances: {
    title: 'Ambulance', idFrom: (d) => 'amb-' + (slug(d.name?.en) || d.phone || Date.now().toString(36)),
    intro: 'Ambulance service providers and their own booking/contact numbers: government ambulance services, hospital ambulances, private and non-profit ambulances. '
      + 'Government emergency hotlines (999, 102 …) are NOT added here; they stay on the Emergency page. '
      + 'A new provider starts as a draft: tick "Published" once it is ready. Unverified providers show a "not yet verified" label in the app.',
    view: true, toggle: true, privateNote: { col: AMBULANCE_NOTES, label: 'Admin notes (only admins see these; never sent to phones)' },
    top: (items) => ambulanceTop(items),
    columns: [['Name', (d) => d.name?.en || d.name?.bn], ['Category', (d) => PROVIDER_LABEL[d.providerType] || '—'],
      ['Number', (d) => AC.phonesOf(d).join(', ')], ['District', (d) => d.districtId ? districtName(d.districtId) : (d.divisionId ? divisionName(d.divisionId) + ' (division)' : '—')],
      ['Checked', (d) => d.verification?.status === 'verified' ? (AC.needsRecheck(d, today()) ? '✔ verified · ⟳ recheck' : '✔ verified') : '⚠ not yet'],
      ['Last verified', (d) => d.verification?.checkedOn || ''], ['On phones', (d) => d.published ? 'Published' : 'Draft']],
    filters: [
      { k: 'division', label: 'Division', options: () => LOC.divisions.map((d) => [d.id, d.en]), test: (d, v) => d.divisionId === v },
      { k: 'district', label: 'District', options: (items, f) => LOC.districts.filter((d) => !f.division || d.divisionId === f.division).map((d) => [d.id, d.en]),
        test: (d, v) => d.districtId === v },
      { k: 'providerType', label: 'Category', options: () => AC.PROVIDER_TYPES, test: (d, v) => d.providerType === v },
      { k: 'verification', label: 'Verification', options: () => [['verified', 'Verified'], ['unverified', 'Needs verification'], ['recheck', 'Needs recheck']],
        test: (d, v) => (v === 'recheck' ? AC.needsRecheck(d, today()) : (d.verification?.status || 'unverified') === v) },
      { k: 'published', label: 'Publication', options: () => [['yes', 'Published'], ['no', 'Draft']], test: (d, v) => !!d.published === (v === 'yes') },
    ],
    validate: (d) => validateAmbulance(d),
    beforeSave: (d) => { const dist = LOC.districts.find((x) => x.id === d.districtId); if (dist) d.divisionId = dist.divisionId; },
    stripEmpty: ['description', 'address', 'coverage', 'hours'],
    fields: [
      bi('name', 'Ambulance service / provider name *'),
      { k: 'providerType', label: 'Provider category', type: 'select', options: [['', '— not known —'], ...AC.PROVIDER_TYPES] },
      { k: 'ambulanceTypes', label: 'Ambulance types, if known (comma separated, e.g. AC, Non-AC, ICU, Freezer)', type: 'csv' },
      bi('description', 'Service description', true),
      { k: 'phone', label: 'Primary ambulance booking/contact number', type: 'dial', required: true },
      { k: 'altPhone', label: 'Alternative contact number', type: 'dial' },
      { k: 'otherPhones', label: 'Additional numbers, if needed (comma separated)', type: 'dial-csv' },
      { k: 'divisionId', label: 'Division (set automatically from the district)', type: 'division' },
      { k: 'districtId', label: 'District (empty for a provider that serves a whole division or the country)', type: 'district' },
      { k: 'upazila', label: 'Upazila / thana' }, { k: 'area', label: 'Area / locality' },
      bi('address', 'Full address'), bi('coverage', 'Service coverage area (e.g. Dhaka city, all of Khulna division)'),
      bi('hours', 'Operating hours (only if known)'),
      { k: 'open24h', label: 'Open 24 hours (only if confirmed)', type: 'checkbox' },
      { k: 'verification.sourceName', label: 'Source name (e.g. hospital website, phone call on 2026-12-03)' },
      { k: 'verification.sourceUrl', label: 'Source link / reference' },
      { k: 'verification.checkedOn', label: 'Last verified on', type: 'date' },
      { k: 'verification.status', label: 'Verification status', type: 'select', options: [['unverified', 'Not verified yet'], ['verified', 'Verified (confirmed by a person, with a source and date)']] },
      { k: 'verification.note', label: 'How it was verified (shown with the source)' },
      { k: 'published', label: 'Published (show on phones). Leave unticked to keep it as a draft.', type: 'checkbox', default: false },
    ],
  },
  hospitals: {
    title: 'Hospitals, tests & prices', idFrom: (d) => slug(d.name) || 'h-' + Date.now(),
    columns: [['Name', (d) => d.name], ['Type', (d) => d.kind || ''], ['District', (d) => districtName(d.districtId)], ['Area', (d) => d.area],
      ['Phone', (d) => d.phone], ['Tests', (d) => (d.tests || []).length || (d.feeChart ? 'Govt fee chart' : 0)], ['On phones', (d) => d.published ? 'Yes' : 'Hidden']],
    fields: [
      { k: 'name', label: 'Hospital name (English)', required: true },
      { k: 'nameBn', label: 'Hospital name (বাংলা)' },
      { k: 'kind', label: 'Type (e.g. Upazila Health Complex, Private Hospital / Clinic)' },
      { k: 'kindBn', label: 'Type in Bangla' },
      { k: 'government', label: 'Government hospital', type: 'checkbox' },
      { k: 'districtId', label: 'District', type: 'district', required: true },
      { k: 'area', label: 'Area / upazila' }, { k: 'address', label: 'Address' },
      { k: 'phone', label: 'Main phone', type: 'phone' },
      { k: 'otherPhones', label: 'Other numbers (comma separated)', type: 'csv' },
      { k: 'emergencyPhone', label: 'Emergency phone', type: 'phone' },
      { k: 'email', label: 'Email' }, { k: 'website', label: 'Website' },
      { k: 'lat', label: 'Map latitude (e.g. 23.7258)', type: 'decimal' }, { k: 'lng', label: 'Map longitude (e.g. 90.3973)', type: 'decimal' },
      { k: 'beds', label: 'Beds', type: 'number' },
      { k: 'emergency', label: 'Emergency department', type: 'checkbox' },
      { k: 'open24h', label: 'Open 24 hours', type: 'checkbox' },
      { k: 'bloodBank', label: 'Blood bank', type: 'checkbox' },
      { k: 'ambulance', label: 'Ambulance', type: 'checkbox' },
      { k: 'icu', label: 'ICU', type: 'checkbox' },
      { k: 'tests', label: 'Tests and prices: one per line → Test name | other names separated by ; | price in taka | note', type: 'tests' },
      { k: 'pricesCheckedOn', label: 'Prices checked on', type: 'date' },
      { k: 'source', label: 'Source of these details (e.g. DGHS Facility Registry, phone call on 2026-11-03)' },
      { k: 'verified', label: 'Checked by a person', type: 'checkbox' },
      { k: 'published', label: 'Show on phones', type: 'checkbox', default: true },
    ],
  },
  pharmacies: {
    title: 'Pharmacies', idFrom: () => 'p-' + Date.now().toString(36),
    intro: 'The app has every licensed pharmacy from the DGDA register built in (117,274 shops). Use "Find a shop in the DGDA register" to correct a shop (add its phone number, mark it open 24 hours) or hide it (closed, wrong). Your changes and the shops you add are listed below; deleting one of your changes brings back the DGDA entry as it was.',
    finder: () => pharmacyFinder(),
    columns: [['Name', (d) => d.name], ['District', (d) => districtName(d.districtId)], ['Area', (d) => d.area], ['Phone', (d) => d.phone || ''],
      ['Licence', (d) => d.licence || ''], ['24 h', (d) => d.open24h ? 'Yes' : ''],
      ['On phones', (d) => d.published ? (d.licence ? 'Yes (replaces DGDA entry)' : 'Yes') : (d.licence ? 'Hidden (DGDA entry hidden too)' : 'Hidden')]],
    fields: [
      { k: 'name', label: 'Pharmacy name', required: true },
      { k: 'districtId', label: 'District', type: 'district', required: true },
      { k: 'area', label: 'Area / upazila' }, { k: 'address', label: 'Address' },
      { k: 'phone', label: 'Phone (optional: without one the app offers directions)', type: 'phone' },
      { k: 'open24h', label: 'Open 24 hours', type: 'checkbox' },
      { k: 'licence', label: 'DGDA drug licence no. (if it matches a shop in the built-in DGDA list, this entry replaces it)' },
      { k: 'validUpto', label: 'Licence valid until (optional)', type: 'date' },
      { k: 'source', label: 'Source (e.g. DGDA register, phone call on 2026-11-06)' },
      { k: 'verified', label: 'Checked by a person', type: 'checkbox' },
      { k: 'published', label: 'Show on phones (untick to hide this shop in the app, including its DGDA register entry)', type: 'checkbox', default: true },
    ],
  },
  medicines: {
    title: 'Medicines & prices', idFrom: (d) => 'm-' + slug(d.brand + ' ' + (d.strength || '')) + '-' + Date.now().toString(36).slice(-5),
    intro: 'The app has every medicine from the DGDA price list built in (38,834 brands with the approved maximum retail price). Use "Find a medicine in the DGDA list" to correct a price or detail, or hide an entry. "+ Add" adds a medicine DGDA does not list. Your changes are listed below; deleting one brings back the DGDA entry as it was. Phones get every change within seconds.',
    finder: () => medicineFinder(),
    columns: [['Brand', (d) => d.brand], ['Generic', (d) => d.generic], ['Strength', (d) => d.strength || ''], ['Form', (d) => d.form || ''],
      ['Company', (d) => d.company || ''], ['Price per unit', (d) => packsText(d.packs)],
      ['Change', (d) => d.replaces ? (d.hideOnly ? 'Hides a DGDA entry' : 'Corrects a DGDA entry') : 'Added by you'],
      ['On phones', (d) => d.published ? 'Yes' : 'Hidden']],
    fields: [
      { k: 'brand', label: 'Brand name (e.g. Napa)', required: true },
      { k: 'generic', label: 'Generic name (e.g. Paracetamol)', required: true },
      { k: 'strength', label: 'Strength (e.g. 500 mg, 120 mg/5 ml)' },
      { k: 'form', label: 'Form (e.g. Tablet, Syrup, Injection)' },
      { k: 'company', label: 'Company' },
      { k: 'dar', label: 'DGDA registration (DAR) no.' },
      { k: 'packs', label: 'Pack sizes and price per unit in taka: one per line → pack | price (e.g. 10 x 10 in Blister Pack | 1.20). Empty = the app says "no published price"', type: 'packs' },
      { k: 'checkedOn', label: 'Price checked on (the app shows "checked by the Joruri BD team" with this date)', type: 'date' },
      { k: 'source', label: 'Source (e.g. DGDA price list, company price sheet, pack label)' },
      { k: 'published', label: 'Show on phones (untick to hide this medicine in the app, including its DGDA entry)', type: 'checkbox', default: true },
    ],
  },
  police_stations: {
    title: 'Police stations (thanas)', idFrom: (d) => 'ps-' + (d.districtId || 'x') + '-' + (slug(d.name) || Date.now().toString(36)),
    intro: 'Every thana with the officer in charge (OC) number, shown under Police in the app. Built from the RAB list of OC numbers (October 2024) and the DMP website; refresh with tools/police-import. When an OC number changes, edit it here: phones update within seconds.',
    columns: [['Name', (d) => d.name], ['বাংলা', (d) => d.nameBn || ''], ['District', (d) => districtName(d.districtId)], ['Unit', (d) => d.unit || 'District police'],
      ['OC number', (d) => d.phone], ['Checked', (d) => d.checkedOn || ''], ['On phones', (d) => d.published ? 'Yes' : 'Hidden']],
    fields: [
      { k: 'name', label: 'Name (English), e.g. Ramna Model Thana', required: true },
      { k: 'nameBn', label: 'Name (বাংলা), e.g. রমনা মডেল থানা' },
      { k: 'districtId', label: 'District', type: 'district', required: true },
      { k: 'unit', label: 'Metropolitan unit (empty for district police), e.g. Dhaka Metropolitan Police (DMP)' },
      { k: 'unitBn', label: 'Metropolitan unit in Bangla' },
      { k: 'phone', label: 'Officer in charge (OC) mobile', type: 'phone', required: true },
      { k: 'otherPhones', label: 'Other numbers: duty officer, land line (comma separated)', type: 'csv' },
      { k: 'address', label: 'Address' }, { k: 'email', label: 'E-mail' },
      { k: 'lat', label: 'Map latitude (optional)', type: 'decimal' }, { k: 'lng', label: 'Map longitude (optional)', type: 'decimal' },
      { k: 'open24h', label: 'Open 24 hours', type: 'checkbox', default: true },
      { k: 'source', label: 'Source of the number (e.g. RAB list Oct 2024, phone call on 2026-11-04)' },
      { k: 'sourceUrl', label: 'Source link' },
      { k: 'checkedOn', label: 'Number checked on', type: 'date' },
      { k: 'verified', label: 'Checked by a person (called or confirmed with the police)', type: 'checkbox' },
      { k: 'published', label: 'Show on phones', type: 'checkbox', default: true },
    ],
  },
  fire_stations: {
    title: 'Fire stations', idFrom: (d) => 'fs-' + (d.districtId || 'x') + '-' + (slug(d.name) || Date.now().toString(36)),
    intro: 'Every fire station and Fire Service office with its number, shown under Fire Service in the app. Built from the Fire Service and Civil Defence lists for the eight divisions (November 2026); refresh with tools/fire-import. Rows marked "Check" had a misprinted number: the app shows them without a number ("call 999 or 102") until you enter the right one here.',
    columns: [['Name', (d) => d.name], ['বাংলা', (d) => d.nameBn || ''], ['District', (d) => districtName(d.districtId)], ['Type', (d) => d.office ? 'Office' : 'Station'],
      ['Number', (d) => d.phone || '—'], ['Check', (d) => d.needsCheck ? '⚠ ' + d.needsCheck : ''], ['On phones', (d) => d.published ? 'Yes' : 'Hidden']],
    fields: [
      { k: 'name', label: 'Name (English), e.g. Fatullah Fire Station', required: true },
      { k: 'nameBn', label: 'Name (বাংলা), e.g. ফতুল্লা ফায়ার স্টেশন' },
      { k: 'districtId', label: 'District', type: 'district', required: true },
      { k: 'office', label: 'This is an office (Deputy/Assistant Director), not a fire station', type: 'checkbox' },
      { k: 'phone', label: 'Number (mobile or land line). Empty = the app says "number being checked, call 999 or 102"', type: 'phone' },
      { k: 'otherPhones', label: 'Other numbers (comma separated)', type: 'csv' },
      { k: 'needsCheck', label: 'Needs check: why the number is missing or doubtful (clear this once the number is confirmed)' },
      { k: 'address', label: 'Address' }, { k: 'email', label: 'E-mail' },
      { k: 'lat', label: 'Map latitude (optional)', type: 'decimal' }, { k: 'lng', label: 'Map longitude (optional)', type: 'decimal' },
      { k: 'open24h', label: 'Open 24 hours', type: 'checkbox', default: true },
      { k: 'source', label: 'Source of the number (e.g. FSCD Dhaka division list Nov 2026, phone call on 2026-11-06)' },
      { k: 'checkedOn', label: 'Number checked on', type: 'date' },
      { k: 'verified', label: 'Checked by a person (called the station)', type: 'checkbox' },
      { k: 'published', label: 'Show on phones', type: 'checkbox', default: true },
    ],
  },
  guides: {
    title: 'First aid & disaster guides', idFrom: (d) => slug(d.title?.en) || 'g-' + Date.now(),
    columns: [['Title', (d) => d.title?.en], ['Type', (d) => d.kind], ['Review', (d) => d.reviewStatus], ['On phones', (d) => d.published ? 'Yes' : 'Hidden']],
    fields: [
      bi('title', 'Title'),
      { k: 'kind', label: 'Type', type: 'select', options: ['firstAid', 'disaster'] },
      { k: 'icon', label: 'Icon', type: 'select', options: GUIDE_ICONS },
      { k: 'reviewStatus', label: 'Review status (approved = checked by a doctor)', type: 'select', options: ['draft', 'approved', 'pending'] },
      { k: 'prepare', label: 'Disaster guides: get ready before it comes (one per line)', type: 'bi-lines' },
      { k: 'doNow', label: 'What to do now (one step per line)', type: 'bi-lines' },
      { k: 'doNot', label: 'What not to do (one per line)', type: 'bi-lines' },
      { k: 'after', label: 'Disaster guides: after it has passed (one per line)', type: 'bi-lines' },
      { k: 'getHelp', label: 'When to get professional help (one per line)', type: 'bi-lines' },
      bi('whoToContact', 'Who to contact', true),
      { k: 'callNumbers', label: 'Call buttons (comma separated, e.g. 999)', type: 'csv' },
      { k: 'sources', label: 'Sources (one link per line)', type: 'lines' },
      { k: 'published', label: 'Show on phones', type: 'checkbox', default: true },
    ],
  },
  announcements: {
    title: 'Announcements', idFrom: () => 'n-' + Date.now().toString(36),
    intro: 'Short notices shown at the top of the app\'s home screen (e.g. flood warning, blood camp, new feature). Phones receive them within seconds when online, and keep them for offline use.',
    columns: [['Title', (d) => d.title?.en || d.title?.bn], ['Level', (d) => LEVELS[d.level] || 'Info'],
      ['Shown', (d) => [d.startsAt && 'from ' + d.startsAt, d.endsAt && 'until ' + d.endsAt].filter(Boolean).join(' ') || 'always'],
      ['On phones', (d) => d.published ? (isExpired(d) ? 'Ended' : 'Yes') : 'Hidden']],
    fields: [
      bi('title', 'Title'),
      bi('body', 'Message', true),
      { k: 'level', label: 'Level', type: 'select', options: Object.entries(LEVELS) },
      { k: 'linkUrl', label: 'Button link (optional): https://…, tel:999 or app:/blood' },
      bi('linkLabel', 'Button text (optional)'),
      { k: 'startsAt', label: 'Show from (optional)', type: 'date' },
      { k: 'endsAt', label: 'Show until (optional, last day shown)', type: 'date' },
      { k: 'published', label: 'Show on phones', type: 'checkbox', default: true },
    ],
  },
  donors: {
    title: 'Blood donors', live: true, idFrom: () => 'a-' + Date.now().toString(36),
    columns: [['Name', (d) => d.name], ['Group', (d) => d.bloodGroup], ['Phone', (d) => d.phone], ['District', (d) => districtName(d.districtId)],
      ['From', (d) => d.source === 'app' ? 'App sign-up' : 'Admin'], ['Status', (d) => [d.available ? 'available' : 'not available', d.verified ? 'checked' : '', d.hidden ? 'HIDDEN' : ''].filter(Boolean).join(', ')]],
    fields: [
      { k: 'name', label: 'Name', required: true },
      { k: 'bloodGroup', label: 'Blood group', type: 'select', options: GROUPS, required: true },
      { k: 'phone', label: 'Mobile number', type: 'mobile', required: true },
      { k: 'districtId', label: 'District', type: 'district', required: true },
      { k: 'area', label: 'Area' },
      { k: 'available', label: 'Available to donate now', type: 'checkbox', default: true },
      { k: 'lastDonation', label: 'Last donation', type: 'date' },
      { k: 'verified', label: 'Checked by an admin (shows a ✔ badge)', type: 'checkbox' },
      { k: 'hidden', label: 'Hide from the app (e.g. after a complaint)', type: 'checkbox' },
      { k: 'shareConsent', label: 'This person agreed to have their number shown (required)', type: 'checkbox', required: true },
    ],
  },
};

/* ---------- state ---------- */
const B = () => window.JoruriBackend;
const state = { user: null, role: null, view: (location.hash || '#dashboard').slice(1), data: {}, search: '', filters: {} };
const isOwner = () => state.role === 'owner';

async function load(col, force) {
  if (!force && state.data[col]) return state.data[col];
  state.data[col] = await B().list(col);
  return state.data[col];
}
/** The ambulances list, or null when the database refuses it (rules for the
 * new collection not deployed yet). Callers then behave as before the split. */
async function loadAmbulancesSafe(force) {
  try { return await load('ambulances', force); }
  catch (e) { console.warn('ambulances not readable (deploy firebase/firestore.rules?)', e); return null; }
}
async function afterContentChange(action, col, id, summary) {
  // Older apps read ambulance providers from the Emergency list, so a change
  // on the Ambulance page also rebuilds that list (AC.emergencySnapshot).
  if (col === 'ambulances') await publishContent(false, ['ambulances', 'emergency_numbers']);
  else if (CONTENT.includes(col)) await publishContent(false, [col]);
  await B().audit({ action, collection: col, docId: id || '', summary: summary || '' });
}
/** 999 first, then by category, short codes before full numbers (apps up to 1.2.0 show this order as is). */
function sortNumbers(list) {
  const rank = (n) => NUMBER_CATEGORIES.indexOf(n.category) * 10 + (String(n.number || '').length > 6 ? 1 : 0);
  return [...list].sort((a, b) => rank(a) - rank(b) || String(a.number).localeCompare(String(b.number), 'en', { numeric: true }));
}
/** Rebuilds the packed copies phones download, from the lists on this page. */
async function publishContent(fresh, cols = CONTENT) {
  const lists = {};
  for (const col of cols) {
    if (col === 'ambulances') {
      const all = await loadAmbulancesSafe(fresh);
      // Not readable, or nothing on the Ambulance page yet and never
      // published: phones keep using the ambulance records of the Emergency
      // list. Publishing an empty Ambulance list now would empty the app's
      // Ambulance screen before the legacy records are copied.
      if (all === null) continue;
      if (!all.length && !(await B().getMeta('content')).chunks?.ambulances) continue;
      lists.ambulances = all.filter((x) => x.published);
      continue;
    }
    const all = await load(col, fresh);
    lists[col] = all.filter((x) => x.published);
    // A hidden correction of a built-in medicine is sent as "hide that DGDA row".
    if (col === 'medicines') lists[col] = all.filter((x) => x.published || x.replaces).map((x) => (x.published ? x : { id: x.id, replaces: x.replaces, hidden: true }));
    // A hidden pharmacy with a licence hides the DGDA register shop too (own list: older apps ignore it).
    if (col === 'pharmacies') lists.pharmacy_hides = all.filter((x) => !x.published && x.licence).map((x) => ({ id: x.id, licence: x.licence, districtId: x.districtId }));
  }
  if (lists.emergency_numbers) {
    // Government hotlines, plus the published ambulance providers in the old
    // shape for apps up to 1.10 (newer apps leave those out of Emergency).
    lists.emergency_numbers = sortNumbers(AC.emergencySnapshot(lists.emergency_numbers, (await loadAmbulancesSafe(fresh)) || []));
  }
  await B().publishSnapshots(lists);
}

/* ---------- Emergency ↔ Ambulance ---------- */
async function validateHotline(d) {
  const problems = [];
  const dial = AC.normDial(d.number);
  if (!dial) problems.push('Hotline number: not a valid number to dial.');
  const others = (await load('emergency_numbers')).filter((n) => n.id !== d.id && !AC.isLegacyAmbulance(n));
  const same = others.find((n) => AC.normDial(n.number) === dial);
  if (dial && same) problems.push(`${dial} is already on this page ("${same.name?.en || same.id}"). Edit that record instead of adding a duplicate.`);
  const amb = (await loadAmbulancesSafe()) || [];
  const provider = amb.find((a) => AC.phonesOf(a).includes(dial));
  if (dial && provider) problems.push(`${dial} is the booking number of the ambulance provider "${provider.name?.en || provider.id}". Ambulance provider numbers stay on the Ambulance page.`);
  const v = d.verification || {};
  if (v.sourceUrl && !/^https?:\/\/\S+$/i.test(v.sourceUrl)) problems.push('Source link must start with http:// or https://');
  if (v.status === 'verified' && !v.sourceName && !v.sourceUrl) problems.push('A verified hotline needs a source (name or link).');
  if (v.status === 'verified' && !v.checkedOn) problems.push('A verified hotline needs the date it was last verified.');
  return problems;
}
async function validateAmbulance(d) {
  const amb = (await loadAmbulancesSafe()) || [];
  return AC.validate(d, amb, await load('emergency_numbers'), LOC.districts);
}
/** On the Emergency page: legacy ambulance records still stored here. */
async function legacyAmbulanceNotice() {
  const numbers = await load('emergency_numbers');
  const legacy = numbers.filter(AC.isLegacyAmbulance);
  if (!legacy.length) return null;
  const amb = await loadAmbulancesSafe();
  const pending = amb ? AC.pendingMigration(numbers, amb).length : legacy.length;
  return h('div', { class: 'card warnbox' },
    h('b', {}, `${legacy.length} ambulance provider record(s) are still stored here from before the Ambulance page existed.`),
    h('p', {}, pending
      ? `${pending} of them are not on the Ambulance page yet. Open Ambulance → "Copy legacy records" to copy them (nothing is deleted). Until then the app shows them on its Ambulance screen, never among the government hotlines.`
      : 'All of them are already on the Ambulance page; edit them there. These copies are kept for now and are never shown twice (see firebase/MIGRATION-ambulances.md before removing them).'),
    h('button', { class: 'link', onclick: () => { state.filters.emergency_numbers = { kind: 'legacy' }; render(); } }, 'Show these records'));
}
/** Top of the Ambulance page: statistics and the copy of legacy records. */
async function ambulanceTop(items) {
  const st = AC.stats(items, today());
  const stat = (label, n, patch) => h('button', { class: 'stat', onclick: () => { state.filters.ambulances = { ...patch }; render(); } }, h('b', {}, n), h('span', {}, label));
  const numbers = await load('emergency_numbers');
  const pending = AC.pendingMigration(numbers, items);
  return h('div', {},
    h('div', { class: 'stats' },
      stat('Total providers', st.total, {}), stat('Published', st.published, { published: 'yes' }), stat('Drafts', st.drafts, { published: 'no' }),
      stat('Verified', st.verified, { verification: 'verified' }), stat('Need verification', st.unverified, { verification: 'unverified' }),
      stat('Need rechecking', st.recheck, { verification: 'recheck' })),
    h('p', { class: 'hint' }, `"Need rechecking" = verified more than ${AC.RECHECK_AFTER_DAYS} days ago, or verified without a date.`),
    pending.length ? migrationCard(pending) : null);
}
function migrationCard(pending) {
  return h('div', { class: 'card warnbox' },
    h('h3', {}, `Copy legacy records: ${pending.length} ambulance provider(s) are still in the Emergency list`),
    h('p', {}, 'Before the Ambulance page existed, ambulance providers were stored with the emergency numbers. Copy them here to manage them on this page. '
      + 'Copying keeps every number, source, verification and publication status, never deletes the originals, and never creates duplicates (records already here, by id or number, are skipped). '
      + 'Phones keep showing each provider once.'),
    h('button', { class: 'primary', onclick: () => openMigration(pending) }, 'Review and copy…'));
}
function openMigration(pending) {
  const rows = pending.map((n) => ({ n, a: AC.fromLegacy(n, LOC.districts) }));
  const box = h('div', { class: 'editor' },
    h('h2', {}, `Copy ${rows.length} legacy record(s) to Ambulance`),
    h('p', { class: 'hint' }, 'Check the proposed category of each provider (from its name: hospital, clinic → Hospital-based; ambulance company → Private; otherwise Other). You can change it after copying.'),
    h('div', { class: 'tablewrap' }, h('table', {},
      h('thead', {}, h('tr', {}, ['Name', 'Numbers', 'District', 'Proposed category', 'Checked', 'On phones'].map((x) => h('th', {}, x)))),
      h('tbody', {}, rows.map(({ a }) => h('tr', {}, h('td', {}, a.name.en || a.name.bn), h('td', {}, AC.phonesOf(a).join(', ')), h('td', {}, districtName(a.districtId)),
        h('td', {}, PROVIDER_LABEL[a.providerType]), h('td', {}, a.verification?.status === 'verified' ? '✔ ' + (a.verification.checkedOn || '') : '⚠ not yet'),
        h('td', {}, a.published ? 'Published' : 'Hidden')))))),
    h('div', { class: 'row' },
      h('button', { type: 'button', onclick: () => dialog.remove() }, 'Cancel'),
      h('button', { class: 'primary', id: 'doMigrate', onclick: run }, `Copy ${rows.length} record(s)`)));
  const dialog = h('div', { class: 'overlay', onmousedown: (e) => { if (e.target === dialog) dialog.remove(); } }, box);
  async function run() {
    if (!confirm(`Copy ${rows.length} record(s) from Emergency to Ambulance? The originals stay where they are.`)) return;
    const btn = box.querySelector('#doMigrate'); btn.disabled = true; btn.textContent = 'Copying…';
    try {
      // Read both lists again from the server so nothing is copied twice.
      const amb = (await loadAmbulancesSafe(true));
      if (amb === null) throw new Error('The database refused the Ambulance list. Deploy firebase/firestore.rules first (firebase/MIGRATION-ambulances.md).');
      const todo = AC.pendingMigration(await load('emergency_numbers', true), amb).map((n) => ({ ...AC.fromLegacy(n, LOC.districts), updatedAt: new Date().toISOString() }));
      if (todo.length) await B().batchSet('ambulances', todo);
      state.data.ambulances = [...amb, ...todo];
      await afterContentChange('migrate', 'ambulances', '', `${todo.length} copied from emergency_numbers (originals kept)`);
      dialog.remove(); toast(`${todo.length} record(s) copied. Phones will update automatically.`); render();
    } catch (err) { console.error(err); toast('Could not copy: ' + (err.message || err), true); btn.disabled = false; btn.textContent = `Copy ${rows.length} record(s)`; }
  }
  document.body.append(dialog);
}

/* ---------- screens ---------- */
const NAV = [
  ['', 'Overview'], ['dashboard', 'Dashboard'], ['alerts', 'Disaster alerts'], ['announcements', 'Announcements'], ['app', 'App & updates'],
  ['', 'Content on phones'], ['emergency_numbers', 'Emergency (hotlines)'], ['ambulances', 'Ambulance'], ['hospitals', 'Hospitals & tests'],
  ['pharmacies', 'Pharmacies'], ['medicines', 'Medicines & prices'], ['police_stations', 'Police stations'], ['fire_stations', 'Fire stations'], ['guides', 'Guides'],
  ['', 'People'], ['donors', 'Blood donors'], ['admins', 'Admins'],
  ['', 'Tools'], ['import', 'Import & backup'], ['audit', 'Activity log'],
];
const VIEWS = new Set(NAV.map(([v]) => v).filter(Boolean));
function shell(content) {
  const close = () => document.body.classList.remove('menu-open');
  return h('div', { class: 'layout' },
    h('aside', { class: 'side' },
      h('div', { class: 'brand' }, h('img', { src: 'logo.png', alt: '' }), h('div', {}, h('b', {}, 'Joruri BD'), h('small', {}, 'Admin panel'))),
      h('nav', {}, NAV.map(([v, label]) => v
        ? h('button', { class: 'navbtn' + (state.view === v ? ' on' : ''), 'data-view': v, onclick: () => { close(); go(v); } }, icon(v), h('span', {}, label))
        : h('div', { class: 'navhead' }, label))),
      h('div', { class: 'who' },
        h('small', {}, state.user?.email || ''),
        h('span', { class: 'badge ' + (isOwner() ? 'owner' : '') }, isOwner() ? 'Owner' : 'Editor'),
        h('button', { class: 'link', onclick: () => B().signOut() }, 'Sign out'))),
    h('div', { class: 'scrim', onclick: close }),
    h('main', { class: 'main' },
      h('div', { class: 'topbar' }, h('button', { class: 'menu', 'aria-label': 'Menu', onclick: () => document.body.classList.add('menu-open') }, '☰'),
        h('b', {}, 'Joruri BD Admin')),
      content));
}
function go(view) {
  state.view = VIEWS.has(view) ? view : 'dashboard'; state.search = '';
  if (location.hash !== '#' + state.view) history.replaceState(null, '', '#' + state.view);
  render();
}
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (v !== state.view && VIEWS.has(v)) go(v); });

async function render() {
  const root = $('#app');
  if (!B()) { root.replaceChildren(h('p', { class: 'center' }, 'Loading…')); return; }
  if (!B().configured) { root.replaceChildren(setupScreen()); return; }
  if (!state.user) { root.replaceChildren(loginScreen()); return; }
  if (state.adminError) { root.replaceChildren(accessCheckFailedScreen()); return; }
  if (!state.role) { root.replaceChildren(notAdminScreen()); return; }
  if (!VIEWS.has(state.view)) state.view = 'dashboard';
  const view = state.view;
  root.replaceChildren(shell(h('div', { class: 'loading' }, h('span', { class: 'spinner' }), 'Loading…')));
  try {
    const content = view === 'dashboard' ? await dashboard()
      : view === 'import' ? importScreen()
        : view === 'audit' ? await auditScreen()
          : view === 'app' ? await appScreen()
          : view === 'alerts' ? await alertsScreen()
            : view === 'admins' ? await adminsScreen()
              : await listScreen(view);
    if (state.view !== view) return; // the person moved on while this loaded
    root.replaceChildren(shell(content));
  } catch (e) {
    console.error(e);
    const denied = /permission/i.test(String(e.message || e));
    root.replaceChildren(shell(h('div', { class: 'card bad' }, 'Could not load: ' + (e.message || e),
      denied ? h('p', {}, 'The database refused this page. If it is new (e.g. Ambulance), the security rules in firebase/firestore.rules must be deployed first: see firebase/MIGRATION-ambulances.md.') : null)));
  }
}

function setupScreen() {
  return h('div', { class: 'login card' }, h('h1', {}, 'Almost ready'),
    h('p', {}, 'Paste your Firebase web settings into admin/firebase-config.js, then deploy again. See SETUP_ONLINE.md, step 7.'));
}
function loginScreen() {
  const msg = h('p', { class: 'err', id: 'loginError' });
  const google = async () => {
    msg.textContent = '';
    try { await B().signInWithGoogle(); }
    catch (err) {
      console.error(err);
      if (err && (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request')) return;
      msg.textContent = err && err.code === 'auth/unauthorized-domain'
        ? 'This website address is not in Authentication → Settings → Authorized domains.'
        : 'Google sign-in did not work. Check that the Google provider is enabled (SETUP_ONLINE.md).';
    }
  };
  const email = h('input', { type: 'email', id: 'email', placeholder: 'admin@example.com', autocomplete: 'username' });
  const pw = h('input', { type: 'password', id: 'password', autocomplete: 'current-password' });
  const submit = async (ev) => {
    ev.preventDefault(); msg.textContent = '';
    try { await B().signIn(email.value.trim(), pw.value); } catch (err) { msg.textContent = 'Wrong email or password.'; console.error(err); }
  };
  return h('div', { class: 'login card' },
    h('img', { src: 'logo.png', alt: 'Joruri', class: 'logo' }), h('h1', {}, 'Joruri BD admin'),
    h('button', { class: 'primary', id: 'googleLogin', onclick: google }, 'Sign in with Google'),
    h('p', { class: 'hint center' }, 'Only Google accounts on the admin list can open the panel.'),
    msg,
    h('details', {}, h('summary', {}, 'Use email and password instead'),
      h('form', { onsubmit: submit, class: 'stack' },
        h('label', {}, 'Email', email), h('label', {}, 'Password', pw),
        h('button', { type: 'submit', id: 'login' }, 'Sign in with email'))));
}
function uidBox() {
  return h('div', { class: 'card' },
    h('p', {}, 'Signed in as ', h('b', {}, state.user.email || '(no email)')),
    h('p', {}, 'Your User UID:'), h('p', {}, h('code', { id: 'uid' }, state.user.uid)),
    h('button', { onclick: () => navigator.clipboard && navigator.clipboard.writeText(state.user.uid).then(() => toast('UID copied')) }, 'Copy UID'));
}
function notAdminScreen() {
  return h('div', { class: 'login card' }, h('h1', {}, 'Not an admin'),
    h('p', {}, 'This Google account is not on the admin list. Ask an owner to add your Gmail address on the Admins page of this panel, then sign in again.'),
    uidBox(), h('button', { onclick: () => B().signOut() }, 'Sign out'));
}
function accessCheckFailedScreen() {
  const locked = /permission/i.test(state.adminError || '');
  return h('div', { class: 'login card' }, h('h1', {}, locked ? 'Database is locked' : 'Could not check admin access'),
    locked
      ? h('p', {}, 'The database refused to check the admin list. Make sure the rules in firebase/firestore.rules are deployed (firebase deploy --only firestore:rules).')
      : h('p', {}, 'The admin list could not be read (' + state.adminError + '). Check the internet connection and try again.'),
    uidBox(),
    h('div', { class: 'row' }, h('button', { onclick: () => location.reload() }, 'Try again'), h('button', { onclick: () => B().signOut() }, 'Sign out')));
}

async function dashboard() {
  // Big lists are only counted on the server; small ones are read.
  const [meta, appMeta, allNumbers, ambulances, guides, notices, nHosp, nGovHosp, nPharm, nPharm24, nDonors, nAppDonors, nPolice, nFire, nFireCheck, nMed, latestRelease] = await Promise.all([
    B().getMeta('content'), B().getMeta('app'), load('emergency_numbers'), loadAmbulancesSafe(), load('guides'), load('announcements'),
    B().count('hospitals'), B().count('hospitals', 'government', true), B().count('pharmacies'), B().count('pharmacies', 'open24h', true),
    B().count('donors'), B().count('donors', 'source', 'app'), B().count('police_stations'),
    B().count('fire_stations'), B().count('fire_stations', 'phone', ''), B().count('medicines'), latestGithubRelease()]);
  const stat = (label, n, view, sub) => h('button', { class: 'stat', onclick: () => go(view) }, icon(view), h('b', {}, n), h('span', {}, label), sub ? h('small', {}, sub) : null);
  const numbers = allNumbers.filter((n) => !AC.isLegacyAmbulance(n)); // government hotlines
  const unverified = numbers.filter((n) => n.verification?.status !== 'verified').length;
  const amb = ambulances ? AC.stats(ambulances, today()) : null;
  const pendingAmb = ambulances ? AC.pendingMigration(allNumbers, ambulances).length : allNumbers.filter(AC.isLegacyAmbulance).length;
  const empty = guides.filter((g) => !(g.doNow?.en || []).length && !(g.doNow?.bn || []).length).length;
  const liveNotices = notices.filter((n) => n.published && !isExpired(n)).length;
  const todo = [
    nHosp === 0 && ['hospitals', 'No hospitals yet: the Hospitals screen in the app is empty. Add them one by one or import the spreadsheet.'],
    nPharm === 0 && ['pharmacies', 'The app has 117,274 licensed pharmacies from the DGDA register built in. On Pharmacies, find a shop to add its phone number, mark it open 24 hours or hide it.'],
    nDonors === 0 && ['donors', 'No blood donors yet. Add donors who agreed to share their number, or import the spreadsheet.'],
    empty && ['guides', `${empty} guide(s) have no steps yet; the app shows them as "being written".`],
    unverified && ['emergency_numbers', `${unverified} government hotline(s) are not marked as checked; the app shows a "not yet verified" label.`],
    ambulances === null && ['ambulances', 'The Ambulance list cannot be read: deploy firebase/firestore.rules (see firebase/MIGRATION-ambulances.md). Until then the app keeps using the ambulance records of the Emergency list.'],
    pendingAmb > 0 && ['ambulances', `${pendingAmb} ambulance provider(s) are still stored in the Emergency list. Open Ambulance and use "Copy legacy records".`],
    amb && amb.unverified > 0 && ['ambulances', `${amb.unverified} ambulance provider(s) need verification (call them, then record the source and date).`],
    amb && amb.recheck > 0 && ['ambulances', `${amb.recheck} verified ambulance provider(s) need rechecking (last checked more than ${AC.RECHECK_AFTER_DAYS} days ago).`],
    !appMeta.latestVersionCode && ['app', 'No app release is published yet, so phones are not told about updates.'],
    // Happened with 1.2.0: released on GitHub, but phones were never told.
    latestRelease && appMeta.latestVersionCode && latestRelease.code > appMeta.latestVersionCode && ['app', `Version ${latestRelease.name} (build ${latestRelease.code}) is on GitHub, but phones are still told ${appMeta.latestVersionName || ''} (build ${appMeta.latestVersionCode}) is the newest. Open App & updates, press "Use latest release", then Save.`],
    nPolice === 0 && ['police_stations', 'No police stations in the database yet; the app uses its built-in list.'],
    nFire === 0 && ['fire_stations', 'No fire stations in the database yet; the app uses its built-in list.'],
    nFireCheck > 0 && ['fire_stations', `${nFireCheck} fire station(s) or office(s) have no number because it was misprinted in the Fire Service list. Call to confirm, then enter the number (rows marked ⚠ Check).`],
  ].filter(Boolean);
  return h('div', {},
    h('div', { class: 'head' }, h('h1', {}, 'Dashboard'),
      h('button', { class: 'primary', onclick: pushNow, title: 'Makes every phone re-download the content now' }, '⟳ Send content to phones now')),
    h('div', { class: 'stats' },
      stat('Announcements', liveNotices, 'announcements', `${notices.length} total`),
      stat('Emergency hotlines', numbers.length, 'emergency_numbers', unverified ? `${unverified} not checked yet` : 'all checked'),
      stat('Ambulance providers', amb ? amb.total : '—', 'ambulances', amb ? `${amb.published} published · ${amb.unverified} to verify` : 'not readable yet'),
      stat('Hospitals', nHosp, 'hospitals', `${nGovHosp} government`),
      stat('Pharmacies', '117,274', 'pharmacies', `DGDA register · ${nPharm} changed or added by you · ${nPharm24} open 24 h`),
      stat('Medicines & prices', '38,834', 'medicines', `DGDA price list · ${nMed} changed or added by you`),
      stat('Police stations', nPolice, 'police_stations', 'with OC numbers'),
      stat('Fire stations', nFire, 'fire_stations', nFireCheck ? `${nFireCheck} number(s) to check` : 'stations and offices'),
      stat('Guides', guides.length, 'guides', `${guides.filter((g) => g.reviewStatus === 'approved').length} doctor-approved`),
      stat('Blood donors', nDonors, 'donors', `${nAppDonors} signed up in the app`),
      stat('App version', appMeta.latestVersionName || '—', 'app', appMeta.latestVersionCode ? `build ${appMeta.latestVersionCode}` : 'not published')),
    todo.length ? h('div', { class: 'card' }, h('h3', {}, 'To do'),
      h('ul', { class: 'todo' }, todo.map(([v, t]) => h('li', {}, h('button', { class: 'link', onclick: () => go(v) }, t))))) : null,
    h('div', { class: 'card' }, h('h3', {}, 'How phones get your changes'),
      h('p', {}, `Every save raises the content version (now ${meta.version || 0}${meta.updatedAt ? ', last change ' + fmtTime(meta.updatedAt) : ''}). Phones that are online receive the change within seconds; phones that are offline get it the next time they connect. Everything is kept on the phone, so it keeps working without internet.`),
      h('p', { class: 'hint' }, 'Blood donors are not copied to phones: signed-in users see the live list directly.')));
}
const fmtTime = (iso) => { try { return new Date(iso).toLocaleString(); } catch { return iso; } };
async function pushNow() {
  try {
    toast('Reading everything and sending it to phones…');
    for (const col of CONTENT) delete state.data[col];
    await publishContent(true);
    await B().audit({ action: 'push', collection: 'meta', docId: 'content', summary: 'Sent content to phones' });
    toast('Done. Online phones will refresh within seconds.'); render();
  } catch (err) { console.error(err); toast('Could not send: ' + (err.message || err), true); }
}

/** Search text as typed, plus its digits (Bangla digits, +880 …) so a phone number is found however it is written. */
function searchKeys(q) {
  const t = String(q || '').trim().toLowerCase();
  if (!t) return [];
  const keys = [t];
  const digits = asciiDigits(t).replace(/[\s-]/g, '');
  if (digits !== t && /^\+?\d{3,}$/.test(digits)) keys.push(digits);
  const dial = AC.normDial(t);
  if (dial) keys.push(dial, dial.replace(/^0/, '+880'));
  return [...new Set(keys)];
}
async function listScreen(col) {
  const schema = SCHEMAS[col];
  const items = await load(col);
  // Sorted once by the first column (was computed but never used before).
  const sorted = [...items].sort((a, b) => String(schema.columns[0][1](a) || '').localeCompare(String(schema.columns[0][1](b) || '')));
  const search = h('input', { type: 'search', placeholder: schema.filters ? 'Search name or number…' : 'Search…', value: state.search, id: 'search' });
  search.addEventListener('input', () => { state.search = search.value; limit = PAGE; renderList(); });
  const filters = state.filters[col] || (state.filters[col] = {});
  const filterBar = h('div', { class: 'filters' });
  const PAGE = 300; let limit = PAGE;
  function renderFilters() {
    if (!schema.filters) return;
    filterBar.replaceChildren(...schema.filters.map((f) => {
      const sel = h('select', { 'aria-label': f.label }, h('option', { value: '' }, `${f.label}: all`),
        f.options(items, filters).map(([v, l]) => h('option', { value: v, selected: filters[f.k] === v ? 'selected' : null }, l)));
      sel.addEventListener('change', () => {
        filters[f.k] = sel.value;
        // A district outside the chosen division no longer applies.
        if (f.k === 'division' && filters.district && !LOC.districts.some((d) => d.id === filters.district && d.divisionId === sel.value)) filters.district = '';
        limit = PAGE; renderFilters(); renderList();
      });
      return sel;
    }), Object.values(filters).some(Boolean) ? h('button', { class: 'link', onclick: () => { state.filters[col] = {}; render(); } }, 'Clear filters') : '');
  }
  const tableWrap = h('div', { class: 'tablewrap' });
  const countLine = h('p', { class: 'hint' });
  function renderList() {
    const keys = searchKeys(state.search);
    const matching = sorted.filter((d) => {
      if (keys.length) { const hay = JSON.stringify(d).toLowerCase(); if (!keys.some((k) => hay.includes(k))) return false; }
      return (schema.filters || []).every((f) => !filters[f.k] || f.test(d, filters[f.k]));
    });
    const shown = matching.slice(0, limit);
    countLine.textContent = matching.length === items.length ? '' : `${matching.length} of ${items.length} match the search and filters.`;
    tableWrap.replaceChildren(...[h('table', {},
      h('thead', {}, h('tr', {}, schema.columns.map(([t]) => h('th', {}, t)), h('th', {}))),
      h('tbody', {}, shown.length ? shown.map((d) => h('tr', { class: d.hidden || d.published === false ? 'muted' : '' },
        schema.columns.map(([, f]) => h('td', {}, f(d) ?? '')),
        h('td', { class: 'actions' },
          schema.view ? h('button', { onclick: () => viewItem(col, d) }, 'View') : null,
          h('button', { onclick: () => openForm(col, d) }, 'Edit'),
          schema.toggle ? h('button', { onclick: () => togglePublished(col, d) }, d.published ? 'Unpublish' : 'Publish') : null,
          h('button', { class: 'danger', onclick: () => remove(col, d) }, 'Delete'))))
        : h('tr', {}, h('td', { colspan: schema.columns.length + 1, class: 'center' }, items.length ? 'Nothing matches the search and filters.' : 'Nothing here yet.')))),
      matching.length > shown.length ? h('p', { class: 'hint center' }, `Showing ${shown.length} of ${matching.length}. `,
        h('button', { onclick: () => { limit += PAGE; renderList(); } }, `Show ${Math.min(PAGE, matching.length - shown.length)} more`)) : null].filter(Boolean));
  }
  renderFilters();
  renderList();
  if (schema.finder) search.placeholder = 'Search your changes…';
  const top = schema.top ? await schema.top(items) : null;
  return h('div', {},
    h('div', { class: 'head' }, h('h1', {}, schema.title, ' ', h('small', {}, `(${items.length})`)),
      schema.finder ? null : search, h('button', { class: 'primary', id: 'add', onclick: () => openForm(col, null) }, '+ Add')),
    schema.intro ? h('p', { class: 'hint' }, schema.intro) : null,
    top,
    schema.finder ? schema.finder() : null,
    schema.finder ? h('div', { class: 'head' }, h('h2', { style: 'margin:0;flex:1' }, 'Your changes and additions ', h('small', {}, `(${items.length})`)), search) : null,
    schema.live ? h('p', { class: 'hint' }, 'Donor changes show in the app immediately for signed-in users. Donors who signed up in the app manage their own details; you can mark them checked or hide them.') : null,
    schema.filters ? filterBar : null, countLine,
    tableWrap);
}

async function togglePublished(col, d) {
  const label = labelOf(d);
  if (!confirm(d.published ? `Unpublish "${label}"? Phones remove it on their next update.` : `Publish "${label}"? Phones show it on their next update.`)) return;
  try {
    await quickSave(col, { ...d, published: !d.published, updatedAt: new Date().toISOString() }, d.published ? 'unpublish' : 'publish');
    toast('Saved. Phones will update automatically.'); render();
  } catch (err) { console.error(err); toast('Could not save: ' + (err.message || err), true); }
}

/** Every field of one record, read-only, with its source link and admin note. */
async function viewItem(col, d) {
  const schema = SCHEMAS[col];
  const show = (f, v) => {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return null;
    if (f.type === 'checkbox') return v ? 'Yes' : 'No';
    if (f.type === 'district') return districtName(v);
    if (f.type === 'division') return divisionName(v);
    if (f.type === 'select') { const o = f.options.find((x) => (Array.isArray(x) ? x[0] : x) === v); return Array.isArray(o) ? o[1] : v; }
    if (Array.isArray(v)) return v.join(', ');
    if (typeof v === 'object') return [v.en, v.bn].filter(Boolean).join(' · ') || null;
    if (/^https?:\/\//i.test(String(v))) return h('a', { href: v, target: '_blank', rel: 'noopener noreferrer' }, v);
    return String(v);
  };
  const rows = schema.fields.map((f) => [f.label.replace(/ \*$/, ''), show(f, getPath(d, f.k))]).filter(([, v]) => v != null);
  rows.push(['Record id', d.id], ['Last changed', d.updatedAt ? fmtTime(d.updatedAt) : '—']);
  if (d.migratedFrom) rows.push(['Copied from', d.migratedFrom]);
  const noteCell = h('span', { class: 'hint' }, schema.privateNote ? 'Loading…' : '');
  if (schema.privateNote) {
    rows.push([schema.privateNote.label, noteCell]);
    B().get(schema.privateNote.col, d.id).then((n) => { noteCell.textContent = n?.note || '—'; }).catch(() => { noteCell.textContent = 'Could not load'; });
  }
  const box = h('div', { class: 'editor' }, h('h2', {}, labelOf(d)),
    h('table', { class: 'details' }, h('tbody', {}, rows.map(([k, v]) => h('tr', {}, h('th', {}, k), h('td', {}, v))))),
    h('div', { class: 'row' }, h('button', { onclick: () => dialog.remove() }, 'Close'),
      h('button', { class: 'primary', onclick: () => { dialog.remove(); openForm(col, d); } }, 'Edit')));
  const dialog = h('div', { class: 'overlay', onmousedown: (e) => { if (e.target === dialog) dialog.remove(); } }, box);
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') dialog.remove(); });
  document.body.append(dialog);
}

/* ---------- edit form ---------- */
function field(f, value) {
  const name = f.k;
  const wrap = (input) => h('label', { class: 'field' + (f.type === 'checkbox' ? ' check' : '') }, f.type === 'checkbox' ? [input, f.label] : [f.label + (f.required ? ' *' : ''), input]);
  switch (f.type) {
    case 'checkbox': return wrap(h('input', { type: 'checkbox', name, checked: value ?? f.default ?? false }));
    case 'select': return wrap(h('select', { name }, f.options.map((o) => {
      const [v, label] = Array.isArray(o) ? o : [o, o];
      return h('option', { value: v, selected: v === value ? 'selected' : null }, label);
    })));
    case 'number': return wrap(h('input', { type: 'number', name, min: f.min ?? 0, step: 1, value: value ?? '' }));
    case 'decimal': return wrap(h('input', { type: 'number', name, step: 'any', value: value ?? '' }));
    case 'district': {
      const sel = h('select', { name }, h('option', { value: '' }, '— choose —'),
        LOC.divisions.map((dv) => h('optgroup', { label: dv.en }, LOC.districts.filter((d) => d.divisionId === dv.id).map((d) => h('option', { value: d.id, selected: d.id === value ? 'selected' : null }, `${d.en} · ${d.bn}`)))));
      return wrap(sel);
    }
    case 'division': return wrap(h('select', { name }, h('option', { value: '' }, '— none —'),
      LOC.divisions.map((d) => h('option', { value: d.id, selected: d.id === value ? 'selected' : null }, `${d.en} · ${d.bn}`))));
    case 'dial': return wrap(h('input', { name, value: value ?? '', inputmode: 'tel', placeholder: 'e.g. 01711-544328 or 10678' }));
    case 'dial-csv': return wrap(h('input', { name, value: (value || []).join(', '), inputmode: 'tel' }));
    case 'date': return wrap(h('input', { type: 'date', name, value: value || '' }));
    case 'csv': return wrap(h('input', { name, value: (value || []).join(', ') }));
    case 'lines': return wrap(h('textarea', { name, rows: 3 }, (value || []).join('\n')));
    case 'packs': return wrap(h('textarea', { name, rows: 4, class: 'mono' }, (value || []).map((p) => `${p.pack} | ${p.price}`).join('\n')));
    case 'tests': return wrap(h('textarea', { name, rows: 8, class: 'mono' },
      (value || []).map((t) => [t.name, (t.aliases || []).join('; '), t.priceBdt ?? '', t.note || ''].join(' | ').replace(/( \| )+$/, '')).join('\n')));
    case 'bi': case 'bi-multi': {
      const tag = f.type === 'bi' ? 'input' : 'textarea';
      const mk = (lang) => h(tag, { name: `${name}.${lang}`, value: tag === 'input' ? (value?.[lang] || '') : null, rows: 3, lang }, tag === 'textarea' ? (value?.[lang] || '') : null);
      return h('div', { class: 'field bi' }, h('span', {}, f.label), h('div', { class: 'two' }, h('label', {}, 'English', mk('en')), h('label', {}, 'বাংলা', mk('bn'))));
    }
    case 'bi-lines': {
      const mk = (lang) => h('textarea', { name: `${name}.${lang}`, rows: 5, lang }, (value?.[lang] || []).join('\n'));
      return h('div', { class: 'field bi' }, h('span', {}, f.label), h('div', { class: 'two' }, h('label', {}, 'English', mk('en')), h('label', {}, 'বাংলা', mk('bn'))));
    }
    default: return wrap(h('input', { name, value: value ?? '' }));
  }
}

function readForm(form, schema) {
  const out = {}; const problems = [];
  const val = (n) => form.elements.namedItem(n);
  for (const f of schema.fields) {
    const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);
    let v;
    switch (f.type) {
      case 'checkbox': v = val(f.k).checked; break;
      case 'decimal': { const raw = val(f.k).value.trim(); v = raw === '' ? undefined : Number(raw); if (raw && !Number.isFinite(v)) problems.push(`${f.label}: not a number`); break; }
      case 'number': { const raw = val(f.k).value.trim(); v = raw === '' ? undefined : Number(raw); if (raw && !Number.isInteger(v)) problems.push(`${f.label}: must be a whole number`); break; }
      case 'csv': v = val(f.k).value.split(',').map((x) => x.trim()).filter(Boolean); break;
      case 'lines': v = lines(val(f.k).value); break;
      case 'bi': case 'bi-multi': v = { en: val(`${f.k}.en`).value.trim(), bn: val(`${f.k}.bn`).value.trim() }; break;
      case 'bi-lines': v = { en: lines(val(`${f.k}.en`).value), bn: lines(val(`${f.k}.bn`).value) }; break;
      case 'tests': v = lines(val(f.k).value).map((line, i) => {
        const [name, aliases = '', price = '', note = ''] = line.split('|').map((x) => x.trim());
        const p = cleanDigits(price).replace('+', '');
        if (!name) problems.push(`Tests line ${i + 1} has no test name`);
        return clean({ name, aliases: aliases.split(';').map((a) => a.trim()).filter(Boolean), priceBdt: p ? Number(p) : undefined, note: note || undefined });
      }); break;
      case 'packs': v = lines(val(f.k).value).map((line, i) => {
        const cut = line.lastIndexOf('|');
        const pack = (cut < 0 ? '' : line.slice(0, cut)).trim(); const raw = asciiDigits(cut < 0 ? line : line.slice(cut + 1)).replace(/[^0-9.]/g, '');
        const price = Number(raw);
        if (!raw || !Number.isFinite(price)) problems.push(`Pack line ${i + 1}: "${line}" has no price (write: pack | price)`);
        return { pack, price };
      }); break;
      case 'dial': { const raw = val(f.k).value.trim(); v = raw ? AC.normDial(raw) || undefined : undefined; if (raw && !v) problems.push(`${f.label}: "${raw}" is not a number that can be dialled in Bangladesh`); break; }
      case 'dial-csv': v = val(f.k).value.split(',').map((x) => x.trim()).filter(Boolean).map((raw) => { const n = AC.normDial(raw); if (!n) problems.push(`${f.label}: "${raw}" is not a valid number`); return n; }).filter(Boolean); break;
      case 'phone': { const raw = val(f.k).value.trim(); v = raw ? normContact(raw) : undefined; if (raw && !v) problems.push(`${f.label}: "${raw}" is not a valid number`); break; }
      case 'mobile': { const raw = val(f.k).value.trim(); v = normMobile(raw) || undefined; if (raw && !v) problems.push(`${f.label}: "${raw}" is not a valid Bangladeshi mobile`); break; }
      default: v = val(f.k).value.trim() || undefined;
    }
    const empty = v === undefined || v === '' || v === false || (typeof v === 'object' && !Array.isArray(v) && !Object.values(v).some((x) => (Array.isArray(x) ? x.length : x)));
    if (f.required && empty) problems.push(`${f.label.replace(' *', '')} is required`);
    setPath(out, f.k, v);
  }
  return { data: clean(out), problems };
}

/** existing: the item being edited; prefill: values for a new item (e.g. a DGDA entry being corrected). */
function openForm(col, existing, prefill) {
  const schema = SCHEMAS[col];
  const form = h('form', { class: 'editor', id: 'editor' });
  const errs = h('div', { class: 'err', role: 'alert' });
  // Admin-only note, stored in its own collection (never sent to phones).
  const noteBox = schema.privateNote ? h('textarea', { name: '__privateNote', rows: 3 }) : null;
  let noteLoaded = null;
  if (noteBox && existing) {
    B().get(schema.privateNote.col, existing.id).then((n) => { noteLoaded = n; if (n?.note && !noteBox.value) noteBox.value = n.note; })
      .catch((e) => console.warn('admin note not readable', e));
  }
  form.append(...[h('h2', {}, existing ? 'Edit' : prefill ? 'Correct' : 'Add', ' · ', schema.title),
    existing?.source === 'app' ? h('p', { class: 'hint' }, 'Signed up in the app: name, phone and blood group come from the person. You can mark them checked or hide them.') : null,
    prefill?.note ? h('p', { class: 'hint' }, prefill.note) : null,
    ...schema.fields.map((f) => field(f, existing ? getPath(existing, f.k) : prefill && getPath(prefill, f.k) !== undefined ? getPath(prefill, f.k) : f.default)),
    noteBox ? h('label', { class: 'field' }, schema.privateNote.label, noteBox) : null,
    errs,
    h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => dialog.remove() }, 'Cancel'), h('button', { class: 'primary', type: 'submit', id: 'save' }, 'Save'))].filter(Boolean));
  const dialog = h('div', { class: 'overlay', onmousedown: (e) => { if (e.target === dialog) dialog.remove(); } }, form);
  form.addEventListener('keydown', (e) => { if (e.key === 'Escape') dialog.remove(); });
  // Choosing a district fills in its division.
  const distSel = form.elements.namedItem('districtId'); const divSel = form.elements.namedItem('divisionId');
  if (distSel && divSel) distSel.addEventListener('change', () => { const d = LOC.districts.find((x) => x.id === distSel.value); if (d) divSel.value = d.divisionId; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('#save');
    if (btn.disabled) return; // already saving
    const fail = (list) => { errs.replaceChildren(...list.map((p) => h('div', {}, '• ' + p))); btn.disabled = false; btn.textContent = 'Save'; };
    const read = readForm(form, schema);
    const data = read.data; let problems = read.problems;
    if (problems.length) return fail(problems);
    if (schema.beforeSave) schema.beforeSave(data);
    if (schema.validate) {
      btn.disabled = true; btn.textContent = 'Checking…';
      try { problems = await schema.validate({ ...(existing || {}), ...data, id: existing?.id }); }
      catch (err) { console.error(err); problems = ['Could not check for duplicates: ' + (err.message || err)]; }
      if (problems.length) return fail(problems);
    }
    let id = existing?.id || prefill?.id || schema.idFrom(data);
    // A new item must never overwrite another one that happens to get the
    // same ID (e.g. two hospitals with the same name in different districts).
    if (!existing && (state.data[col] || []).some((x) => x.id === id)) id = `${id}-${Date.now().toString(36).slice(-5)}`;
    const doc = clean({ ...(prefill || {}), ...(existing || {}), ...data, note: undefined, hideOnly: undefined, id, updatedAt: new Date().toISOString() });
    // A field emptied in the form is removed (otherwise the old value came back).
    for (const f of schema.fields) if (!f.k.includes('.') && !(f.k in data)) delete doc[f.k];
    // Empty Bangla/English pairs are not stored (the app treats them as "not known").
    for (const k of schema.stripEmpty || []) { const v = doc[k]; if (v && typeof v === 'object' && !String(v.en || '').trim() && !String(v.bn || '').trim()) delete doc[k]; }
    // A number entered for a row that had none: the "needs check" note is done.
    if (existing && !existing.phone && doc.phone && doc.needsCheck === existing.needsCheck) delete doc.needsCheck;
    if (col === 'fire_stations' && !doc.phone) doc.phone = ''; // counted on the dashboard as "to check"
    if (col === 'donors' && !existing) doc.source = 'admin';
    if (col === 'hospitals') doc.demo = false;
    btn.disabled = true; btn.textContent = 'Saving…';
    try {
      await B().set(col, id, doc);
      if (noteBox) {
        const text = noteBox.value.trim();
        if (text) await B().set(schema.privateNote.col, id, { note: text, updatedAt: new Date().toISOString(), by: state.user?.email || '' });
        else if (noteLoaded) await B().del(schema.privateNote.col, id);
      }
      const list = state.data[col] || (state.data[col] = []); const i = list.findIndex((x) => x.id === id);
      if (i >= 0) list[i] = doc; else list.push(doc);
      await afterContentChange(existing ? 'edit' : 'add', col, id, labelOf(doc));
      dialog.remove(); toast('Saved. Phones will update automatically.'); render();
    } catch (err) { console.error(err); errs.textContent = 'Could not save: ' + (err.message || err); btn.disabled = false; btn.textContent = 'Save'; }
  });
  document.body.append(dialog);
  form.querySelector('input,select,textarea')?.focus();
}

const labelOf = (d) => d.name?.en || d.title?.en || d.name || d.brand || d.number || d.id || '';
async function remove(col, d) {
  const label = labelOf(d);
  const restores = d.replaces || (col === 'pharmacies' && d.licence);
  if (!confirm(restores ? `Delete your change to "${label}"? The app goes back to the DGDA entry as it was (if the DGDA list has it).` : `Delete "${label}"? Phones will remove it on their next update.`)) return;
  try {
    await B().del(col, d.id);
    if (SCHEMAS[col]?.privateNote) await B().del(SCHEMAS[col].privateNote.col, d.id).catch((e) => console.warn(e));
    state.data[col] = (state.data[col] || []).filter((x) => x.id !== d.id);
    await afterContentChange('delete', col, d.id, String(label));
    toast('Deleted.'); render();
  } catch (err) { console.error(err); toast('Could not delete: ' + (err.message || err), true); }
}

/* ---------- the DGDA lists built into the app ---------- */
// Copied next to this page by tools/admin-data/copy.mjs (runs before every hosting deploy).
const fetched = {};
function fetchJson(path) {
  return fetched[path] ??= fetch(path).then((r) => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); })
    .catch((e) => { delete fetched[path]; throw e; });
}
const asciiDigits = (s) => String(s || '').replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09E6));
/** Same formula as Medicine.key in packages/core. */
const medicineKey = (m) => [m.dar, m.brand, m.strength, m.form, m.company].join('|');
const packsText = (packs) => (packs || []).map((p) => `৳${p.price}${p.pack ? ' (' + p.pack + ')' : ''}`).join('; ') || '—';
let builtInMedicineRows = null;
async function builtInMedicines() {
  if (builtInMedicineRows) return builtInMedicineRows;
  const j = await fetchJson('data/medicines.json');
  builtInMedicineRows = j.medicines.map((r) => {
    const m = { brand: r[0], generic: r[1], strength: r[2], form: r[3], company: j.companies[r[4]] ?? '', dar: r[5],
      packs: (r[6] || []).map(([pack, price]) => ({ pack, price })) };
    return { ...m, key: medicineKey(m), brandL: m.brand.toLowerCase(), genericL: m.generic.toLowerCase() };
  });
  return builtInMedicineRows;
}
const statusCell = (change) => !change ? 'DGDA entry' : change.published ? '✎ Changed by you' : 'Hidden';
async function quickSave(col, doc, action) {
  await B().set(col, doc.id, doc);
  const list = state.data[col] || (state.data[col] = []); const i = list.findIndex((x) => x.id === doc.id);
  if (i >= 0) list[i] = doc; else list.push(doc);
  await afterContentChange(action, col, doc.id, labelOf(doc));
}
async function quickDelete(col, d) {
  await B().del(col, d.id);
  state.data[col] = (state.data[col] || []).filter((x) => x.id !== d.id);
  await afterContentChange('delete', col, d.id, labelOf(d));
}
/** Hide a DGDA entry, or show it again (a hide-only change is removed; an edited one is published again). */
async function toggleHidden(col, change, newHide) {
  try {
    if (!change) await quickSave(col, clean({ ...newHide(), note: undefined, hideOnly: true, published: false, updatedAt: new Date().toISOString() }), 'hide');
    else if (!change.published && change.hideOnly) await quickDelete(col, change);
    else await quickSave(col, { ...change, published: !change.published, updatedAt: new Date().toISOString() }, change.published ? 'hide' : 'show');
    toast('Saved. Phones will update automatically.'); render();
  } catch (err) { console.error(err); toast('Could not save: ' + (err.message || err), true); }
}
function finderCard(title, controls, out) {
  return h('div', { class: 'card' }, h('h3', {}, title), h('div', { class: 'row', style: 'justify-content:flex-start;margin:0 0 10px' }, controls), out);
}
const hideButton = (change, onclick) => h('button', { class: change && !change.published ? '' : 'danger', onclick }, change && !change.published ? 'Show again' : 'Hide');

function medicineFinder() {
  const input = h('input', { type: 'search', placeholder: 'Brand or generic name, e.g. Napa or paracetamol', style: 'max-width:420px' });
  const out = h('div', {}, h('p', { class: 'hint' }, 'Type at least 2 letters. The list (4.7 MB) loads the first time you search.'));
  let timer;
  async function run() {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) return;
    out.replaceChildren(h('div', { class: 'loading' }, h('span', { class: 'spinner' }), 'Loading the DGDA list…'));
    let rows;
    try { rows = await builtInMedicines(); } catch (err) { out.replaceChildren(h('p', { class: 'err' }, 'Could not load the DGDA list: ' + err.message)); return; }
    if (input.value.trim().toLowerCase() !== q) return; // the person kept typing
    const changes = new Map((state.data.medicines || []).filter((d) => d.replaces).map((d) => [d.replaces, d]));
    const rank = (m) => (m.brandL.startsWith(q) ? 0 : m.brandL.includes(q) ? 1 : 2);
    const found = rows.filter((m) => m.brandL.includes(q) || m.genericL.includes(q))
      .sort((a, b) => rank(a) - rank(b) || a.brand.length - b.brand.length || a.brand.localeCompare(b.brand));
    const shown = found.slice(0, 100);
    out.replaceChildren(h('div', { class: 'tablewrap' }, h('table', {},
      h('thead', {}, h('tr', {}, ['Brand', 'Generic', 'Strength', 'Form', 'Company', 'Price per unit (DGDA)', 'Status', ''].map((x) => h('th', {}, x)))),
      h('tbody', {}, shown.length ? shown.map((m) => {
        const change = changes.get(m.key);
        const prefill = () => ({ brand: m.brand, generic: m.generic, strength: m.strength, form: m.form, company: m.company, dar: m.dar, packs: m.packs,
          replaces: m.key, source: 'DGDA price list', checkedOn: today(), published: true,
          note: 'Correcting a DGDA entry: the app shows your version instead of the original. Delete your change later to go back to the DGDA entry.' });
        return h('tr', { class: change && !change.published ? 'muted' : '' },
          h('td', {}, m.brand || '—'), h('td', {}, m.generic), h('td', {}, m.strength), h('td', {}, m.form), h('td', {}, m.company),
          h('td', {}, packsText(m.packs)), h('td', {}, statusCell(change)),
          h('td', { class: 'actions' },
            h('button', { onclick: () => (change ? openForm('medicines', change) : openForm('medicines', null, prefill())) }, 'Edit'),
            hideButton(change, () => toggleHidden('medicines', change, () => ({ ...prefill(), checkedOn: undefined, id: SCHEMAS.medicines.idFrom(m) })))));
      }) : h('tr', {}, h('td', { colspan: 8, class: 'center' }, 'No medicine found. Use "+ Add" to add it.'))))),
    found.length > shown.length ? h('p', { class: 'hint center' }, `Showing ${shown.length} of ${found.length}. Type more to narrow it down.`) : '');
  }
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 250); });
  return finderCard('Find a medicine in the DGDA list', [input], out);
}

function pharmacyFinder() {
  const district = h('select', { style: 'max-width:260px' }, h('option', { value: '' }, '— choose a district —'),
    LOC.divisions.map((dv) => h('optgroup', { label: dv.en }, LOC.districts.filter((d) => d.divisionId === dv.id).map((d) => h('option', { value: d.id }, `${d.en} · ${d.bn}`)))));
  const input = h('input', { type: 'search', placeholder: 'Shop name, area, address or licence no.', style: 'max-width:340px' });
  const out = h('div', {}, h('p', { class: 'hint' }, 'Choose a district, then type part of the shop\'s name or address.'));
  let timer;
  async function run() {
    const did = district.value; const q = input.value.trim().toLowerCase();
    if (!did) return;
    out.replaceChildren(h('div', { class: 'loading' }, h('span', { class: 'spinner' }), 'Loading…'));
    let rows;
    try { rows = (await fetchJson(`data/pharmacies/${did}.json`)).pharmacies; } catch (err) { out.replaceChildren(h('p', { class: 'err' }, 'Could not load the register: ' + err.message)); return; }
    if (district.value !== did || input.value.trim().toLowerCase() !== q) return;
    const changes = new Map((state.data.pharmacies || []).filter((d) => d.licence).map((d) => [d.licence.trim().toLowerCase(), d]));
    const found = rows.filter((p) => !q || [p.name, p.area, p.address, p.licence].join(' ').toLowerCase().includes(q));
    const shown = found.slice(0, 100);
    out.replaceChildren(h('div', { class: 'tablewrap' }, h('table', {},
      h('thead', {}, h('tr', {}, ['Shop', 'Area', 'Address', 'Licence', 'Valid until', 'Status', ''].map((x) => h('th', {}, x)))),
      h('tbody', {}, shown.length ? shown.map((p) => {
        const change = p.licence ? changes.get(p.licence.trim().toLowerCase()) : null;
        const prefill = () => ({ id: 'p-' + p.id, name: p.name, districtId: did, area: p.area, address: p.address, licence: p.licence, validUpto: p.validUpto,
          source: 'DGDA register', published: true,
          note: 'Correcting a DGDA register shop: the app shows your version instead (e.g. with a phone number). Delete your change later to go back to the register entry.' });
        return h('tr', { class: change && !change.published ? 'muted' : '' },
          h('td', {}, p.name), h('td', {}, p.area || ''), h('td', {}, p.address || ''), h('td', {}, p.licence || '—'), h('td', {}, p.validUpto || ''),
          h('td', {}, statusCell(change)),
          h('td', { class: 'actions' }, p.licence
            ? [h('button', { onclick: () => (change ? openForm('pharmacies', change) : openForm('pharmacies', null, prefill())) }, 'Edit'),
              hideButton(change, () => toggleHidden('pharmacies', change, prefill))]
            : h('small', { class: 'hint' }, 'no licence no.')));
      }) : h('tr', {}, h('td', { colspan: 7, class: 'center' }, 'No shop found. Use "+ Add" to add it.'))))),
    h('p', { class: 'hint center' }, found.length > shown.length
      ? `Showing ${shown.length} of ${found.length} in ${districtName(did)}. Type to narrow it down.` : `${found.length} shop(s) in ${districtName(did)}.`));
  }
  district.addEventListener('change', run);
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 250); });
  return finderCard('Find a shop in the DGDA register', [district, input], out);
}

/* ---------- import ---------- */
function parseCsv(text) {
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  const rows = []; let row = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; rows.push(row); row = []; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const header = (rows.shift() || []).map((x) => x.trim().toLowerCase().replace(/ /g, '_'));
  return rows.filter((r) => r.some((x) => x.trim())).map((r) => Object.fromEntries(header.map((k, i) => [k, (r[i] || '').trim()])));
}
const readFile = (file) => new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = fail; r.readAsText(file, 'utf-8'); });

function fromDonorRows(rows) {
  const items = []; const problems = []; const seen = new Set();
  rows.forEach((r, i) => {
    const line = i + 2; const g = parseGroup(r.blood_group); const p = normMobile(r.phone); const d = findDistrict(r.district);
    const why = [!r.name && 'no name', !g && `blood group "${r.blood_group}"`, !p && `phone "${r.phone}"`, !d && `district "${r.district}"`, !yes(r.consent) && 'consent is not "yes"'].filter(Boolean);
    if (why.length) return problems.push(`Row ${line}: ${why.join('; ')}`);
    if (seen.has(p)) return problems.push(`Row ${line}: same phone as an earlier row`);
    seen.add(p);
    items.push(clean({ id: 'a-' + p.slice(1), name: r.name, bloodGroup: g, phone: p, districtId: d.id, area: r.area || '', available: !r.available || yes(r.available),
      lastDonation: /^\d{4}-\d{2}-\d{2}$/.test(r.last_donation || '') ? r.last_donation : undefined, verified: yes(r.verified), hidden: false, shareConsent: true, source: 'admin' }));
  });
  return { items, problems };
}
function fromPlaceRows(rows, kind) {
  const items = []; const problems = [];
  rows.forEach((r, i) => {
    const line = i + 2; const d = findDistrict(r.district); const p = normContact(r.phone);
    const why = [!r.name && 'no name', !d && `district "${r.district}"`, !p && `phone "${r.phone}"`, kind === 'hospitals' && !r.id && 'no id'].filter(Boolean);
    if (why.length) return problems.push(`Row ${line}: ${why.join('; ')}`);
    const base = { name: r.name, districtId: d.id, area: r.area || '', address: r.address || '', phone: p, open24h: yes(r.open_24h), verified: yes(r.verified), published: true };
    items.push(clean(kind === 'hospitals'
      ? { ...base, id: slug(r.id), emergencyPhone: normContact(r.emergency_phone) || undefined, emergency: yes(r.emergency), bloodBank: yes(r.blood_bank),
        ambulance: yes(r.ambulance), icu: yes(r.icu), pricesCheckedOn: r.prices_checked_on || undefined, tests: [], demo: false }
      : { ...base, id: 'p-' + slug(r.name + '-' + d.id) }));
  });
  return { items, problems };
}
function attachTests(hospitals, rows, problems) {
  const byId = Object.fromEntries(hospitals.map((x) => [x.id, x]));
  rows.forEach((r, i) => {
    const h0 = byId[slug(r.hospital_id)];
    if (!h0) return problems.push(`Tests row ${i + 2}: hospital_id "${r.hospital_id}" is not in the hospitals file`);
    if (!r.test) return problems.push(`Tests row ${i + 2}: no test name`);
    const p = cleanDigits(r.price).replace('+', '');
    h0.tests.push(clean({ name: r.test, aliases: (r.aliases || '').split('|').map((a) => a.trim()).filter(Boolean), priceBdt: p ? Number(p) : undefined, note: r.note || undefined }));
  });
}
function fromSeedJson(json) {
  const out = [];
  const add = (col, list, extra) => list && out.push({ col, items: list.map((x) => clean({ ...x, ...extra, demo: undefined })) });
  add('emergency_numbers', json.numbers, { published: true });
  add('ambulances', json.ambulances, { published: true });
  add('guides', json.guides, { published: true });
  add('hospitals', json.hospitals, { published: true });
  add('pharmacies', json.pharmacies, { published: true });
  add('police_stations', json.policeStations, { published: true });
  add('fire_stations', json.fireStations, { published: true });
  add('donors', json.donors && json.donors.filter((d) => d.shareConsent), { source: 'admin', hidden: false });
  return out;
}

function importScreen() {
  const preview = h('div', { id: 'preview' });
  let pending = []; // [{col, items}]
  const show = (batches, problems) => {
    pending = batches.filter((b) => b.items.length);
    preview.replaceChildren(
      pending.length ? h('div', { class: 'card ok' }, h('b', {}, 'Ready to import:'), h('ul', {}, pending.map((b) => h('li', {}, `${b.items.length} → ${SCHEMAS[b.col].title}`))),
        h('p', { class: 'hint' }, 'Items with the same ID are replaced; everything else stays.'),
        h('button', { class: 'primary', id: 'doImport', onclick: run }, 'Import now')) : h('p', {}, 'Nothing to import.'),
      problems.length ? h('div', { class: 'card bad' }, h('b', {}, `${problems.length} row(s) skipped — fix them in the spreadsheet and choose the file again:`), h('ul', {}, problems.slice(0, 200).map((p) => h('li', {}, p)))) : null);
  };
  async function run() {
    const btn = $('#doImport'); btn.disabled = true; btn.textContent = 'Importing…';
    try {
      for (const b of pending) {
        await B().batchSet(b.col, b.items.map((x) => ({ ...x, updatedAt: new Date().toISOString() })));
        await B().audit({ action: 'import', collection: b.col, docId: '', summary: `${b.items.length} items` });
        delete state.data[b.col];
      }
      const changed = pending.map((b) => b.col).filter((c) => CONTENT.includes(c));
      if (changed.length) await publishContent(true, [...new Set(changed)]);
      toast('Imported. Phones will update automatically.'); go('dashboard');
    } catch (err) { console.error(err); toast('Import failed: ' + (err.message || err), true); btn.disabled = false; btn.textContent = 'Import now'; }
  }
  const picker = (id, label, accept, multiple, handler) => {
    const input = h('input', { type: 'file', id, accept, multiple: multiple || null });
    input.addEventListener('change', async () => { try { await handler([...input.files]); } catch (e) { console.error(e); toast('Could not read the file: ' + e.message, true); } });
    return h('label', { class: 'field' }, label, input);
  };
  async function backup() {
    const out = { exportedAt: new Date().toISOString(), meta: { content: await B().getMeta('content'), app: await B().getMeta('app') } };
    for (const col of [...CONTENT, 'donors', AMBULANCE_NOTES]) {
      try { out[col] = await B().list(col); } catch (e) { out[col] = { error: String(e.message || e) }; }
    }
    const blob = new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `joruri-backup-${today()}.json` });
    document.body.append(a); a.click(); a.remove();
    toast('Backup downloaded.');
  }
  return h('div', {},
    h('h1', {}, 'Import & backup'),
    h('div', { class: 'card' }, h('h3', {}, 'Backup'),
      h('p', {}, 'Download everything (content, announcements, donors, app settings) as one JSON file. Keep a copy before big changes.'),
      h('button', { class: 'primary', onclick: () => backup().catch((e) => toast('Backup failed: ' + e.message, true)) }, '⭳ Download backup')),
    h('div', { class: 'card' }, h('h3', {}, '1 · Start from the app\'s built-in data'),
      h('p', {}, 'Choose the files from apps/mobile/assets/seed/: emergency_numbers.json, ambulances.json, guides.json, and (optional) hospitals.json, pharmacies.json, police_stations.json, fire_stations.json, donors.json. Do not import the *_demo files.'),
      picker('seedFiles', 'Seed JSON files', '.json', true, async (files) => {
        const batches = []; const problems = [];
        for (const f of files) {
          if (/_demo/.test(f.name)) { problems.push(`${f.name}: demo data skipped`); continue; }
          try { batches.push(...fromSeedJson(JSON.parse(await readFile(f)))); } catch (e) { problems.push(`${f.name}: not valid JSON`); }
        }
        show(batches, problems);
      })),
    h('div', { class: 'card' }, h('h3', {}, '2 · Spreadsheets (saved as CSV UTF-8)'),
      h('p', {}, 'Same columns as the templates in apps/mobile/tool/.'),
      picker('donorCsv', 'Blood donors (donors_template.csv)', '.csv', false, async ([f]) => { const r = fromDonorRows(parseCsv(await readFile(f))); show([{ col: 'donors', items: r.items }], r.problems); }),
      picker('pharmacyCsv', 'Pharmacies (pharmacies_template.csv)', '.csv', false, async ([f]) => { const r = fromPlaceRows(parseCsv(await readFile(f)), 'pharmacies'); show([{ col: 'pharmacies', items: r.items }], r.problems); }),
      picker('hospitalCsv', 'Hospitals + tests: choose BOTH files together (hospitals_template.csv and hospital_tests_template.csv)', '.csv', true, async (files) => {
        const hf = files.find((f) => !/test/i.test(f.name)); const tf = files.find((f) => /test/i.test(f.name));
        if (!hf) return show([], ['Choose the hospitals file (and the tests file) together']);
        const r = fromPlaceRows(parseCsv(await readFile(hf)), 'hospitals');
        if (tf) attachTests(r.items, parseCsv(await readFile(tf)), r.problems);
        show([{ col: 'hospitals', items: r.items }], r.problems);
      })),
    preview);
}

async function auditScreen() {
  const entries = await B().listAudit();
  return h('div', {}, h('h1', {}, 'Activity log'), h('p', { class: 'hint' }, 'Every change made on this website. It cannot be edited or deleted.'),
    h('div', { class: 'tablewrap' }, h('table', {},
      h('thead', {}, h('tr', {}, ['When', 'Who', 'What', 'Where', 'Item'].map((x) => h('th', {}, x)))),
      h('tbody', {}, entries.map((e) => h('tr', {}, h('td', {}, (e.at || '').replace('T', ' ').slice(0, 16)), h('td', {}, e.by), h('td', {}, e.action),
        h('td', {}, SCHEMAS[e.collection]?.title || e.collection), h('td', {}, e.summary || e.docId)))))));
}

/* ---------- app & updates (meta/app) ---------- */
// APKs are GitHub releases of the (public) source repository.
const RELEASES_REPO = 'Ashfaq1306/joruri-bd';
/** {name, code} of the newest GitHub release (tag v1.2.0-build13), or null. */
async function latestGithubRelease() {
  try {
    const r = await fetch(`https://api.github.com/repos/${RELEASES_REPO}/releases/latest`, { cache: 'no-store' });
    const m = r.ok ? /^v?(.+)-build(\d+)$/.exec((await r.json()).tag_name || '') : null;
    return m ? { name: m[1], code: Number(m[2]) } : null;
  } catch { return null; }
}
const APP_FIELDS = [
  { k: 'latestVersionName', label: 'Latest version name (e.g. 1.2.0)' },
  { k: 'latestVersionCode', label: 'Latest build number (the number after + in pubspec.yaml, e.g. 12)', type: 'number' },
  { k: 'minVersionCode', label: 'Oldest build still allowed (phones below this see an urgent "update now" message; 0 = none)', type: 'number' },
  { k: 'apkUrl', label: 'Download link for most phones (64-bit)' },
  { k: 'apkUrlArm32', label: 'Download link for older phones (32-bit)' },
  // The app downloads the update itself and installs it only if the file matches.
  { k: 'apkSha256', label: 'SHA-256 of the 64-bit APK (filled by "Use latest release"; empty = not checked)' },
  { k: 'apkSha256Arm32', label: 'SHA-256 of the 32-bit APK' },
  bi('notes', 'What is new (shown in the update message)', true),
  { k: 'showDraftGuides', label: 'Show first-aid guides that a doctor has not approved yet (with a warning)', type: 'checkbox', default: true },
  { k: 'showUnverifiedContent', label: 'Show emergency numbers that are not marked as checked (with a label)', type: 'checkbox', default: true },
];
async function appScreen() {
  const current = await B().getMeta('app');
  const form = h('form', { class: 'card stack' });
  const errs = h('div', { class: 'err' });
  const rel = h('div', { class: 'card ok' }, 'Checking the latest published release…');
  let latest = null;
  fetch(`https://api.github.com/repos/${RELEASES_REPO}/releases/latest`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((r) => {
    if (!r) { rel.replaceChildren('No release published yet (run the release script).'); return; }
    const m = /<!-- joruri (\{.*\}) -->/.exec(r.body || '');
    const info = m ? JSON.parse(m[1]) : {};
    const code = info.versionCode || Number((/build(\d+)$/.exec(r.tag_name) || [])[1]) || 0;
    const sha = (n) => ((r.assets || []).find((a) => a.name === n)?.digest || '').replace(/^sha256:/, '');
    latest = { versionName: info.versionName || r.tag_name, versionCode: code, notes: info.notes || {},
      sha: sha('joruri-bd.apk'), shaArm32: sha('joruri-bd-arm32.apk'),
      dl: `https://github.com/${RELEASES_REPO}/releases/download/${r.tag_name}` };
    const live = (current.latestVersionCode || 0) >= code;
    rel.className = 'card ' + (live ? 'ok' : 'bad');
    rel.replaceChildren(
      h('b', {}, `Latest published release: ${latest.versionName} (build ${code}) · ${fmtTime(r.published_at)}`),
      h('p', {}, live ? 'Phones already know about this version.' : 'Phones have NOT been told about this version yet.'),
      live ? null : h('button', { type: 'button', class: 'primary', onclick: fill }, 'Use latest release'),
      ' ', h('a', { href: r.html_url, target: '_blank', rel: 'noopener' }, 'See on GitHub'));
  }).catch(() => rel.replaceChildren('Could not reach GitHub to check releases.'));
  function fill() {
    const set = (k, v) => { const el = form.elements.namedItem(k); if (el && v != null) el.value = v; };
    set('latestVersionName', latest.versionName); set('latestVersionCode', latest.versionCode);
    // This release's own files, so the SHA-256 always matches.
    set('apkUrl', `${latest.dl}/joruri-bd.apk`); set('apkUrlArm32', `${latest.dl}/joruri-bd-arm32.apk`);
    set('apkSha256', latest.sha); set('apkSha256Arm32', latest.shaArm32);
    set('notes.en', latest.notes.en || ''); set('notes.bn', latest.notes.bn || '');
    toast('Filled in. Press Save to tell every phone.');
    form.querySelector('#saveApp').focus();
  }
  form.append(...APP_FIELDS.map((f) => field(f, getPath(current, f.k) ?? f.default)), errs,
    h('div', { class: 'row' }, h('button', { class: 'primary', type: 'submit', id: 'saveApp' }, 'Save')));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { data, problems } = readForm(form, { fields: APP_FIELDS });
    if (problems.length) { errs.replaceChildren(...problems.map((p) => h('div', {}, '• ' + p))); return; }
    const doc = { latestVersionCode: 0, minVersionCode: 0, ...data, updatedAt: new Date().toISOString() };
    try {
      await B().set('meta', 'app', clean(doc));
      await B().audit({ action: 'edit', collection: 'meta', docId: 'app', summary: `App ${doc.latestVersionName || ''} (${doc.latestVersionCode})` });
      toast('Saved. Phones see it within seconds.');
    } catch (err) { console.error(err); errs.textContent = 'Could not save: ' + (err.message || err); }
  });
  return h('div', {},
    h('h1', {}, 'App & updates'),
    h('div', { class: 'card' }, h('h3', {}, 'How app updates reach phones'),
      h('ol', {},
        h('li', {}, 'A developer raises the version in pubspec.yaml and runs the release script (apps/mobile/tool/release.ps1 on Windows, release.sh on Linux). It builds the app and publishes it on GitHub; the ', h('a', { href: 'download/', target: '_blank' }, 'download page'), ' always offers the newest one.'),
        h('li', {}, 'Here, press "Use latest release" and Save.'),
        h('li', {}, 'Every phone with an older version downloads the update inside the app (by itself on Wi-Fi) and shows "Install update": one tap. Content changes (numbers, hospitals, guides, announcements) never need an app update.'))),
    rel,
    form);
}


/* ---------- disaster alerts ---------- */
// meta/alerts: "official" (JSON, written every 10 minutes by the alert
// watcher on GitHub Actions: BMD warnings + USGS earthquakes) and "team"
// (JSON, written here). Phones follow the document live; the watcher sends
// push notifications for new serious alerts (team ones included).
const HAZARDS = { cyclone: 'Cyclone', flood: 'Flood', rain: 'Heavy rain', storm: 'Storm / lightning', heat: 'Heat wave', cold: 'Cold wave',
  fog: 'Dense fog', landslide: 'Landslide', earthquake: 'Earthquake', tsunami: 'Tsunami', other: 'Other' };
const ALERT_LEVELS = { advisory: 'Advisory (blue, no notification)', watch: 'Be alert (yellow)', warning: 'Warning (orange)', emergency: 'Emergency (red)' };
const WATCHER_URL = 'https://github.com/Ashfaq1306/joruri-bd/actions/workflows/alerts.yml';
const parseJsonList = (s) => { try { const v = JSON.parse(s || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const alertArea = (a) => (a.nationwide ? 'Whole country' : `${(a.districts || []).length} districts${a.divisions?.length ? ' (' + a.divisions.join(', ') + ')' : ''}`);
const localInput = (iso) => { if (!iso) return ''; const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

async function alertsScreen() {
  const meta = await B().getMeta('alerts');
  const pushedDoc = await B().getMeta('alertsPushed');
  const sent = (() => { try { return JSON.parse(pushedDoc.ids || '{}'); } catch { return {}; } })();
  const official = parseJsonList(meta.official);
  let team = parseJsonList(meta.team);
  const now = new Date();
  const checked = meta.officialAt ? new Date(meta.officialAt) : null;
  const late = !checked || now - checked > 30 * 60 * 1000;
  const active = (a) => new Date(a.expires || (Date.parse(a.sent) + 24 * 3600e3)) > now;

  const status = h('div', { class: 'card ' + (late ? 'bad' : 'ok') },
    h('b', {}, checked ? `Official sources last checked ${fmtTime(meta.officialAt)}` : 'The alert watcher has not run yet.'),
    h('p', {}, late
      ? 'The watcher should run every 10 minutes. Open GitHub Actions to see why it stopped (meanwhile phones read BMD and USGS themselves while the app is open).'
      : 'BMD and USGS are checked every 10 minutes; new serious alerts are sent to phones in the districts they cover.'),
    h('a', { href: WATCHER_URL, target: '_blank', rel: 'noopener' }, 'Alert watcher on GitHub ("Run workflow" checks now)'));

  const row = (a, actions) => h('tr', { class: active(a) ? '' : 'muted' },
    h('td', {}, (ALERT_LEVELS[a.level] || a.level).split(' (')[0]),
    h('td', {}, HAZARDS[a.hazard] || a.hazard),
    h('td', {}, a.headline?.en || a.headline?.bn || ''),
    h('td', {}, alertArea(a)),
    h('td', {}, a.expires ? fmtTime(a.expires) : '24 h'),
    h('td', {}, sent[a.id] ? '✓ ' + fmtTime(sent[a.id]) : (a.push === false || a.level === 'advisory' ? 'No' : active(a) ? 'Waiting' : '—')),
    h('td', { class: 'actions' }, ...(actions || [])));
  const head = () => h('thead', {}, h('tr', {}, ['Level', 'Hazard', 'Headline', 'Area', 'Until', 'Notification sent', ''].map((t) => h('th', {}, t))));

  async function saveTeam(next, summary) {
    await B().merge('meta', 'alerts', { team: JSON.stringify(next), teamAt: new Date().toISOString() });
    await B().audit({ action: 'edit', collection: 'meta', docId: 'alerts', summary });
    team = next;
    toast('Saved. Open apps show it within seconds; notifications go out at the next check (within about 10 minutes).');
    render();
  }

  function openAlertForm(existing) {
    const a = existing || { level: 'warning', hazard: 'flood', push: true, districts: [], divisions: [] };
    const form = h('form', { class: 'editor' });
    const dlg = h('div', { class: 'overlay', onmousedown: (e) => { if (e.target === dlg) dlg.remove(); } }, form);
    form.addEventListener('keydown', (e) => { if (e.key === 'Escape') dlg.remove(); });
    const sel = (name, options, value) => h('select', { name }, Object.entries(options).map(([k, v]) => { const o = h('option', { value: k }, v); o.selected = k === value; return o; }));
    const bi2 = (k, label, rows) => h('div', { class: 'stack' },
      h('label', {}, label + ' (English)', h('textarea', { name: k + '.en', rows }, a[k]?.en || '')),
      h('label', {}, label + ' (বাংলা)', h('textarea', { name: k + '.bn', rows }, a[k]?.bn || '')));
    const districtBoxes = LOC.divisions.map((div) => {
      const mine = LOC.districts.filter((d) => d.divisionId === div.id);
      const boxes = mine.map((d) => h('label', { style: 'display:inline-block;margin:2px 12px 2px 0' },
        h('input', { type: 'checkbox', name: 'district', value: d.id, checked: (a.districts || []).includes(d.id) }), ' ', d.en));
      const all = h('input', { type: 'checkbox', name: 'division', value: div.id, checked: (a.divisions || []).includes(div.id) });
      const open = (a.divisions || []).includes(div.id) || mine.some((d) => (a.districts || []).includes(d.id));
      return h('details', { open }, h('summary', {}, div.en), h('label', {}, all, ' ', h('b', {}, `All of ${div.en} division`)), h('div', {}, ...boxes));
    });
    const errs = h('div', { class: 'err' });
    form.append(
      h('h2', {}, existing ? 'Edit alert' : 'New alert'),
      h('label', {}, 'Hazard', sel('hazard', HAZARDS, a.hazard)),
      h('label', {}, 'Level', sel('level', ALERT_LEVELS, a.level)),
      bi2('headline', 'Headline', 2),
      bi2('instruction', 'What people must do', 3),
      bi2('description', 'Details (optional)', 3),
      h('label', {}, h('input', { type: 'checkbox', name: 'nationwide', checked: !!a.nationwide }), ' Whole country'),
      h('div', {}, h('b', {}, 'Or choose divisions / districts'), ...districtBoxes),
      h('label', {}, 'Ends (date and time)', h('input', { type: 'datetime-local', name: 'expires', required: true, value: localInput(a.expires) })),
      h('label', {}, 'Official notice link (optional, e.g. FFWC or the district administration)', h('input', { name: 'web', value: a.web || '' })),
      h('label', {}, h('input', { type: 'checkbox', name: 'push', checked: a.push !== false }), ' Send a phone notification (levels "Be alert" and above)'),
      errs,
      h('div', { class: 'row' }, h('button', { class: 'primary', type: 'submit' }, 'Save'), h('button', { type: 'button', onclick: () => dlg.remove() }, 'Cancel')));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = (n) => form.elements.namedItem(n);
      const pick = (n) => [...form.querySelectorAll(`input[name=${n}]:checked`)].map((x) => x.value);
      const divisions = pick('division');
      const districts = [...new Set([...pick('district'), ...LOC.districts.filter((d) => divisions.includes(d.divisionId)).map((d) => d.id)])];
      const doc = {
        id: a.id || 'team-' + Date.now(), source: 'team', hazard: v('hazard').value, level: v('level').value,
        headline: { en: v('headline.en').value.trim(), bn: v('headline.bn').value.trim() },
        instruction: { en: v('instruction.en').value.trim(), bn: v('instruction.bn').value.trim() },
        description: { en: v('description.en').value.trim(), bn: v('description.bn').value.trim() },
        nationwide: v('nationwide').checked, divisions, districts,
        sent: a.sent || new Date().toISOString(), expires: v('expires').value ? new Date(v('expires').value).toISOString() : '',
        web: v('web').value.trim(), push: v('push').checked,
      };
      const problems = [];
      if (!doc.headline.en && !doc.headline.bn) problems.push('Write a headline (Bangla and English if you can).');
      if (!doc.nationwide && !districts.length) problems.push('Choose the whole country, divisions or districts.');
      if (!doc.expires || new Date(doc.expires) <= new Date()) problems.push('The end time must be in the future.');
      if (doc.web && !/^https?:\/\//.test(doc.web)) problems.push('The link must start with https://');
      if (problems.length) { errs.replaceChildren(...problems.map((p) => h('div', {}, '• ' + p))); return; }
      dlg.remove();
      try {
        await saveTeam([...team.filter((x) => x.id !== doc.id), doc], `${existing ? 'Edited' : 'New'} alert: ${doc.headline.en || doc.headline.bn}`);
      } catch (err) { console.error(err); toast('Could not save: ' + (err.message || err), true); }
    });
    document.body.append(dlg);
  }

  const end = (a) => saveTeam(team.map((x) => (x.id === a.id ? { ...x, expires: new Date().toISOString() } : x)), `Ended alert: ${a.headline?.en || a.id}`);
  const del = (a) => { if (confirm('Delete this alert?')) saveTeam(team.filter((x) => x.id !== a.id), `Deleted alert: ${a.headline?.en || a.id}`); };

  return h('div', {},
    h('div', { class: 'head' }, h('h1', {}, 'Disaster alerts'), h('button', { class: 'primary', onclick: () => openAlertForm(null) }, '+ New alert')),
    h('p', { class: 'hint' }, 'Weather and cyclone warnings (Bangladesh Meteorological Department) and earthquakes (USGS) arrive by themselves. Use "New alert" for warnings that have no feed: river floods from FFWC/BWDB, evacuation orders from the district administration, landslide warnings, or a correction.'),
    status,
    h('h2', {}, 'Your alerts'),
    h('div', { class: 'tablewrap' }, h('table', {}, head(), h('tbody', {}, team.length
      ? [...team].sort((x, y) => String(y.sent).localeCompare(String(x.sent))).map((a) => row(a, [
        h('button', { onclick: () => openAlertForm(a) }, 'Edit'),
        active(a) ? h('button', { onclick: () => end(a) }, 'End now') : null,
        h('button', { class: 'danger', onclick: () => del(a) }, 'Delete')].filter(Boolean)))
      : h('tr', {}, h('td', { colspan: 7, class: 'center' }, 'None.'))))),
    h('h2', {}, 'Official alerts (automatic)'),
    h('div', { class: 'tablewrap' }, h('table', {}, head(), h('tbody', {}, official.length
      ? official.map((a) => row(a, a.web ? [h('a', { href: a.web, target: '_blank', rel: 'noopener' }, 'Source')] : []))
      : h('tr', {}, h('td', { colspan: 7, class: 'center' }, 'No active official alerts right now.'))))));
}

/* ---------- admins ---------- */
async function adminsScreen() {
  const admins = (await B().list('admins')).sort((a, b) => (a.email || a.id).localeCompare(b.email || b.id));
  const me = (state.user.email || '').toLowerCase();
  const email = h('input', { type: 'email', placeholder: 'friend@gmail.com', required: true, id: 'newAdmin' });
  const role = h('select', {}, h('option', { value: 'editor' }, 'Editor: can change content and donors'), h('option', { value: 'owner' }, 'Owner: also manages admins'));
  const add = async (e) => {
    e.preventDefault();
    const id = email.value.trim().toLowerCase();
    if (!/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(id)) { toast('Enter a valid e-mail address', true); return; }
    try {
      await B().set('admins', id, { role: role.value, email: id, addedBy: me, addedAt: new Date().toISOString() });
      await B().audit({ action: 'add', collection: 'admins', docId: id, summary: `${id} as ${role.value}` });
      toast(`${id} can now sign in with Google.`); render();
    } catch (err) { console.error(err); toast('Could not add: ' + (err.message || err), true); }
  };
  const remove = async (a) => {
    if (!confirm(`Remove ${a.email || a.id} from the admins?`)) return;
    try {
      await B().del('admins', a.id);
      await B().audit({ action: 'delete', collection: 'admins', docId: a.id, summary: a.email || a.id });
      toast('Removed.'); render();
    } catch (err) { console.error(err); toast('Could not remove: ' + (err.message || err), true); }
  };
  return h('div', {},
    h('h1', {}, 'Admins'),
    h('p', { class: 'hint' }, 'People listed here can sign in to this panel with their Google account. Everyone else is refused, even if they sign in.'),
    h('div', { class: 'tablewrap' }, h('table', {},
      h('thead', {}, h('tr', {}, ['Google account', 'Role', 'Added by', 'Added'].map((x) => h('th', {}, x)), h('th', {}))),
      h('tbody', {}, admins.map((a) => h('tr', {},
        h('td', {}, a.email || a.id, (a.email || a.id) === me ? h('span', { class: 'badge' }, 'you') : null),
        h('td', {}, a.role === 'owner' ? 'Owner' : 'Editor'), h('td', {}, a.addedBy || ''), h('td', {}, (a.addedAt || '').slice(0, 10)),
        h('td', { class: 'actions' }, isOwner() && (a.email || a.id) !== me ? h('button', { class: 'danger', onclick: () => remove(a) }, 'Remove') : null)))))),
    isOwner()
      ? h('form', { class: 'card stack', onsubmit: add }, h('h3', {}, 'Add an admin'),
        h('label', { class: 'field' }, 'Their Google (Gmail) address', email), h('label', { class: 'field' }, 'Role', role),
        h('div', { class: 'row' }, h('button', { class: 'primary', type: 'submit' }, 'Add admin')))
      : h('p', { class: 'hint' }, 'Only owners can add or remove admins.'));
}

/* ---------- start ---------- */
function start() {
  if (start.done) return; start.done = true;
  if (!B().configured) { render(); return; }
  B().onAuth(async (user) => {
    state.user = user; state.role = null; state.adminError = ''; state.data = {};
    if (user) {
      try { state.role = await B().role(user); }
      catch (e) { console.error(e); state.adminError = (e && (e.code || e.message)) || 'unknown error'; }
    }
    render();
  });
}
window.addEventListener('backend-ready', start);
if (window.JoruriBackend) start();
render();
