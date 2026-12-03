// Ambulance providers: rules shared by the admin website (window.AmbulanceCore),
// the seed builder (tools/police-import/emergency_numbers.mjs) and the tests
// (tools/ambulance/ambulance-core.test.mjs). No DOM, no Firebase.
//
// Emergency  = government emergency hotlines and official helplines
//              (collection emergency_numbers: 999, 102, 109 …).
// Ambulance  = ambulance service providers and their own booking numbers
//              (collection ambulances).
// Until the 2026-12 split, ambulance providers were stored in
// emergency_numbers with category "ambulance" and a districtId ("legacy
// ambulance records"). They are copied, never moved, by the migration on the
// admin Ambulance page; see firebase/MIGRATION-ambulances.md.
(function (root) {
  'use strict';

  const PROVIDER_TYPES = [
    ['government', 'Government'],
    ['private', 'Private'],
    ['nonProfit', 'Non-profit'],
    ['hospital', 'Hospital-based'],
    ['other', 'Other'],
  ];
  const VERIFICATION = ['unverified', 'verified'];
  /** A verified provider whose last check is older than this needs rechecking. */
  const RECHECK_AFTER_DAYS = 180;

  function asciiDigits(s) {
    let o = '';
    for (const ch of String(s == null ? '' : s)) {
      const u = ch.charCodeAt(0);
      if (u >= 48 && u <= 57) o += ch;
      else if (u >= 0x09E6 && u <= 0x09EF) o += String.fromCharCode(48 + u - 0x09E6);
      else if (u === 43 && o === '') o += ch;
    }
    return o;
  }

  /**
   * A number as it is dialled in Bangladesh, digits only:
   * mobile 01XXXXXXXXX, land line 0XXXXXXX…, or a 3–5 digit hotline (10678).
   * Accepts +880 / 880 prefixes, spaces, dashes and Bangla digits. null if invalid.
   */
  function normDial(input) {
    let d = asciiDigits(input);
    if (d.startsWith('+880')) d = '0' + d.slice(4);
    else if (d.startsWith('880') && d.length > 10) d = '0' + d.slice(3);
    if (d.startsWith('+')) return null;
    if (/^01[3-9]\d{8}$/.test(d)) return d;
    if (/^[1-9]\d{2,4}$/.test(d)) return d; // 999, 102, 16263, 10678 (never starts with 0)
    if (/^0[2-9]\d{6,9}$/.test(d)) return d;
    return null;
  }

  /** Every number of a provider, primary first, without repeats. */
  function phonesOf(a) {
    const out = [];
    for (const p of [a && a.phone, a && a.altPhone, ...((a && a.otherPhones) || [])]) {
      const n = normDial(p);
      if (n && !out.includes(n)) out.push(n);
    }
    return out;
  }

  /** A record of emergency_numbers that is really an ambulance provider (pre-split data). */
  function isLegacyAmbulance(n) {
    return !!n && n.category === 'ambulance' && typeof n.districtId === 'string' && n.districtId !== '';
  }

  /**
   * Provider category for a legacy record, from its name only. The source
   * list (MedicsBD) described every entry as "private or hospital
   * ambulance", so: a hospital, clinic or medical college → hospital-based;
   * a standalone ambulance company → private; anything else → other, for an
   * admin to confirm. Never guesses "government".
   */
  function guessProviderType(nameEn) {
    const n = String(nameEn || '').toLowerCase();
    if (/hospital|medical|clinic|nursing home|trauma cent|institute|\bcmh\b|diagnostic/.test(n)) return 'hospital';
    if (/islami\b.*\bambulance|markaz/.test(n)) return 'other';
    if (/ambulance|\bems\b/.test(n)) return 'private';
    return 'other';
  }

  const LEGACY_DEFAULT_DESCRIPTION = {
    en: 'Private or hospital ambulance. Ask the fare before it comes. In a life-threatening emergency call 999 first.',
    bn: 'বেসরকারি বা হাসপাতালের অ্যাম্বুলেন্স। আসার আগে ভাড়া জেনে নিন। জীবন-সংকটে আগে ৯৯৯-এ কল করুন।',
  };

  /**
   * A legacy emergency_numbers record → an ambulances record. Keeps the id,
   * names, address, every number, the description and the full verification
   * block (source, date, note) as they are; adds the division and a provider
   * category (see guessProviderType). `published` is kept.
   */
  function fromLegacy(n, districts) {
    const others = (n.otherNumbers || []).map(normDial).filter(Boolean);
    const district = (districts || []).find((d) => d.id === n.districtId);
    const out = {
      id: n.id,
      name: { en: (n.name && n.name.en) || '', bn: (n.name && n.name.bn) || '' },
      providerType: guessProviderType(n.name && n.name.en),
      description: n.description || LEGACY_DEFAULT_DESCRIPTION,
      phone: normDial(n.number) || String(n.number || ''),
      altPhone: others[0],
      otherPhones: others.slice(1),
      divisionId: district ? district.divisionId : undefined,
      districtId: n.districtId,
      address: n.address,
      verification: n.verification || { status: 'unverified' },
      published: n.published,
      migratedFrom: 'emergency_numbers/' + n.id,
    };
    return stripUndefined(out);
  }

  /**
   * An ambulances record in the shape apps up to 1.10 read from
   * emergency_numbers, so phones that are not updated yet keep a working,
   * up-to-date ambulance list. Only providers with a district (older apps
   * group by district). null when the record cannot be shown by older apps.
   */
  function toLegacy(a) {
    if (!a || !a.districtId) return null;
    const phones = phonesOf(a);
    if (!phones.length) return null;
    const name = a.name || {};
    return stripUndefined({
      id: a.id,
      number: phones[0],
      category: 'ambulance',
      districtId: a.districtId,
      name: { en: name.en || name.bn || '', bn: name.bn || name.en || '' },
      address: a.address,
      description: hasText(a.description) ? a.description : LEGACY_DEFAULT_DESCRIPTION,
      otherNumbers: phones.slice(1),
      verification: a.verification || { status: 'unverified' },
      providerType: a.providerType,
      published: true,
    });
  }

  /**
   * The list phones download as "emergency_numbers": the published
   * government hotlines, plus (for older apps only) the published ambulance
   * providers in the old shape. A legacy record that was copied to Ambulance
   * is replaced by its Ambulance version, so nothing appears twice.
   */
  function emergencySnapshot(publishedNumbers, allAmbulances) {
    const ambIds = new Set((allAmbulances || []).map((a) => a.id));
    const hotlines = (publishedNumbers || []).filter((n) => !(isLegacyAmbulance(n) && ambIds.has(n.id)));
    const compat = (allAmbulances || []).filter((a) => a.published).map(toLegacy).filter(Boolean);
    return [...hotlines, ...compat];
  }

  function daysBetween(isoA, isoB) {
    const a = Date.parse(isoA); const b = Date.parse(isoB);
    return Number.isFinite(a) && Number.isFinite(b) ? Math.floor((b - a) / 86400000) : null;
  }

  /** Verified long ago, or verified without a date: someone should call again. */
  function needsRecheck(a, today) {
    const v = (a && a.verification) || {};
    if (v.status !== 'verified') return false;
    if (!v.checkedOn) return true;
    const age = daysBetween(v.checkedOn, today);
    return age == null || age > RECHECK_AFTER_DAYS;
  }

  function stats(items, today) {
    const list = items || [];
    const verified = list.filter((a) => a.verification && a.verification.status === 'verified');
    return {
      total: list.length,
      published: list.filter((a) => a.published).length,
      drafts: list.filter((a) => !a.published).length,
      verified: verified.length,
      unverified: list.length - verified.length,
      recheck: list.filter((a) => needsRecheck(a, today)).length,
    };
  }

  /**
   * Problems that block saving a provider. `others` = the other ambulance
   * records, `hotlines` = emergency_numbers (government hotlines live there,
   * never here).
   */
  function validate(a, others, hotlines, districts) {
    const problems = [];
    const name = a.name || {};
    if (!String(name.en || '').trim() && !String(name.bn || '').trim()) problems.push('Provider name is required (English or Bangla).');
    if (!a.phone) problems.push('Primary ambulance booking/contact number is required.');
    if (a.providerType && !PROVIDER_TYPES.some(([v]) => v === a.providerType)) problems.push('Unknown provider category.');
    if (a.districtId && a.divisionId) {
      const d = (districts || []).find((x) => x.id === a.districtId);
      if (d && d.divisionId !== a.divisionId) problems.push('The district is not in the chosen division.');
    }
    const v = a.verification || {};
    if (v.sourceUrl && !/^https?:\/\/\S+$/i.test(v.sourceUrl)) problems.push('Source link must start with http:// or https://');
    if (v.status === 'verified') {
      if (!v.sourceName && !v.sourceUrl) problems.push('A verified provider needs a source (name or link): say how it was confirmed.');
      if (!v.checkedOn) problems.push('A verified provider needs the date it was last checked.');
    }
    const mine = phonesOf(a);
    for (const o of others || []) {
      if (o.id === a.id) continue;
      const shared = phonesOf(o).filter((p) => mine.includes(p));
      if (shared.length) problems.push(`${shared.join(', ')} is already listed for "${(o.name && (o.name.en || o.name.bn)) || o.id}". Edit that provider instead of adding a duplicate.`);
    }
    for (const h of hotlines || []) {
      if (isLegacyAmbulance(h)) continue;
      const hn = normDial(h.number);
      if (hn && mine.includes(hn)) problems.push(`${hn} is a government hotline (${(h.name && h.name.en) || h.id}). Government hotlines stay in Emergency, not in Ambulance.`);
    }
    return problems;
  }

  /** Legacy records not yet copied to Ambulance (by id, or by the same primary number). */
  function pendingMigration(numbers, ambulances) {
    const ids = new Set((ambulances || []).map((a) => a.id));
    const phones = new Set((ambulances || []).flatMap(phonesOf));
    return (numbers || []).filter(isLegacyAmbulance).filter((n) => !ids.has(n.id) && !phones.has(normDial(n.number)));
  }

  function hasText(t) { return !!t && (String(t.en || '').trim() !== '' || String(t.bn || '').trim() !== ''); }
  function stripUndefined(o) {
    if (Array.isArray(o)) return o.map(stripUndefined);
    if (o && typeof o === 'object') {
      return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, stripUndefined(v)]));
    }
    return o;
  }

  const api = {
    PROVIDER_TYPES, VERIFICATION, RECHECK_AFTER_DAYS, normDial, phonesOf, isLegacyAmbulance, guessProviderType,
    fromLegacy, toLegacy, emergencySnapshot, needsRecheck, stats, validate, pendingMigration,
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AmbulanceCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
