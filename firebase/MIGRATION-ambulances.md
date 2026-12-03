# Emergency ↔ Ambulance separation (2026-12)

**Emergency** = government emergency hotlines and official government helplines (999, 102, 109, 1098, 16263, 1090, 16430, 333, 106, the Police and Fire Service HQ control rooms).
**Ambulance** = ambulance service providers and their own booking/contact numbers (government ambulance services, hospital, private and non-profit ambulances).

999 can send an ambulance, but it is a general national hotline: it stays in Emergency and is never copied to Ambulance. A government ambulance service's own booking number belongs in Ambulance.

## Where things are stored

| | Emergency | Ambulance |
|---|---|---|
| Firestore collection | `emergency_numbers` | `ambulances` (+ `ambulance_notes`, admin only) |
| Packed copy phones download | `snapshots/emergency_numbers-*` | `snapshots/ambulances-*` |
| Built into the app (offline before first sync) | `apps/mobile/assets/seed/emergency_numbers.json` (11 hotlines) | `apps/mobile/assets/seed/ambulances.json` (33 providers) |
| Admin page | **Emergency (hotlines)** | **Ambulance** |
| App screen | Emergency numbers (`/numbers/…`), SOS, 999 everywhere | Ambulance (`/ambulance`; old link `/numbers/ambulance` redirects) |
| Dart model | `EmergencyNumber` | `AmbulanceProvider` |

### `ambulances/{id}`

| Field | Type | Notes |
|---|---|---|
| `name` | `{en, bn}` | required (at least one language) |
| `providerType` | `government` \| `private` \| `nonProfit` \| `hospital` \| `other` | optional; never guessed as government |
| `ambulanceTypes` | string[] | e.g. AC, ICU, Freezer |
| `description`, `address`, `coverage`, `hours` | `{en, bn}` | optional; empty pairs are not stored |
| `phone` | string | required, dialable digits: `01XXXXXXXXX`, `0XXXXXXX…` land line, or a hotline like `10678` |
| `altPhone`, `otherPhones[]` | string | optional, same format |
| `divisionId`, `districtId`, `upazila`, `area` | string | division is set from the district |
| `open24h` | bool | only when confirmed |
| `verification` | `{status, sourceName, sourceUrl, checkedOn, note}` | `verified` requires a source and a date (admin panel) |
| `published` | bool | required; new providers start as drafts |
| `migratedFrom` | string | set on records copied from `emergency_numbers` |

Admin notes live in `ambulance_notes/{same id}` because anyone can read a published record. They are never sent to phones.

`emergency_numbers` gained two optional fields: `agency` (responsible government agency) and `hours` (operating hours, only if verified). The District and Address fields were removed from the Emergency form (hotlines are national); existing values are kept.

## The legacy records

Until this change, the 33 ambulance providers were stored in `emergency_numbers` with `category: "ambulance"` and a `districtId` (ids `amb-…`). The new code treats them like this, so **no phone shows a provider twice and no phone loses its ambulance list** at any step:

| Phone / website | Emergency screen | Ambulance screen |
|---|---|---|
| New app, website not updated | hotlines only (legacy records left out) | legacy records from the downloaded Emergency list |
| New app, website updated, not migrated | hotlines only | still the legacy records (an empty Ambulance list is not published) |
| New app, after the copy | hotlines only | the Ambulance list |
| Apps ≤ 1.10 (any step) | 999 etc. as before | the website rebuilds their list from the Ambulance page in the old shape (`AmbulanceCore.emergencySnapshot`), so edits and unpublishing reach them too |
| New app, never online | bundled hotlines | bundled providers |

The app picks **one** source for ambulances (`resolveAmbulances` in `packages/core`): the downloaded Ambulance list when the website publishes one (even an empty one: every provider may be unpublished on purpose), else the ambulance records of the downloaded Emergency list, else the built-in list. A failed download never replaces the phone's saved copy.

## Steps (each one needs the project owners' approval)

Nothing below has been run. Run the checks first:

```bash
cd packages/core && dart test
cd apps/mobile && flutter analyze && flutter test
cd tools/admin-e2e && npm install && npm test        # admin panel against a fake backend
cd firebase/rules-test && npm install && npm test    # security rules in the emulator (Java 21+)
```

1. **Deploy the security rules** (adds `ambulances` and `ambulance_notes`; nothing else changes):
   `firebase deploy --only firestore:rules`
2. **Deploy the admin website**: `firebase deploy --only hosting`.
   Until step 1 is done, the Ambulance page says the rules are missing and everything else keeps working as before.
3. **Back up**: admin website → Import & backup → **Download backup**. Keep the file.
4. **Preview** (read only): `node tools/ambulance/migration_dry_run.mjs --backup <the backup file>`. It lists what stays in Emergency, what would be copied, and checks that every number, source, verification and publication flag is kept with no duplicates.
5. **Copy**: admin website → **Ambulance** → **Review and copy…** → check the proposed categories → **Copy**.
   What it changes: creates one `ambulances` document per legacy record (same id, all fields kept, division added, category proposed from the name), rebuilds `snapshots/ambulances-0` and `snapshots/emergency_numbers-*`, raises `meta/content.version`, writes one `audit` entry. It does **not** change or delete any `emergency_numbers` document. Running it again copies nothing (records already copied, by id or number, are skipped).
6. **Validate**: Dashboard shows 33 ambulance providers and no "still stored in the Emergency list" line; Emergency (hotlines) → filter "Government hotlines" shows 11 with 999; spot-check a few numbers against the backup. On a phone with the new build: Ambulance lists the providers, Emergency lists only hotlines; on a 1.10 phone the old ambulance list still works.
7. Review the categories marked **Other** (e.g. Al-Markazul Islami) and call the unverified providers (`tools/police-import/numbers_to_call.md`).
8. **Release** a new app version (bundled data updated): see `RELEASING.md`.
9. *Later, optional, separate approval*: once old versions are no longer in use (raise "Oldest build still allowed" first), the legacy copies in `emergency_numbers` can be unpublished or deleted. This is not needed for correctness: the website already replaces them with the Ambulance versions.

## Rollback

- **Before step 5**: redeploy the previous website (`firebase hosting:rollback` or deploy the previous commit). The new rules only add two collections and can stay.
- **After step 5**: the originals were never touched. To undo the copy: delete the `ambulances` documents that have `migratedFrom` (and their `ambulance_notes`), then in the Firebase console remove `chunks.ambulances` and `stamps.ambulances` from `meta/content`, and press **Send content to phones now**. New apps then fall back to the legacy records; phones that already synced keep their saved copy until the next published Ambulance list. Apps ≤ 1.10 are unaffected throughout.

## Tests that cover this

| Test | What |
|---|---|
| `packages/core/test/ambulance_test.dart` | model, search (Bangla digits, +880), one-source rule, unpublished stays gone |
| `apps/mobile/test/ambulance_screen_test.dart` | bundled data separation, sync states (published → edited → unpublished), screens in English and Bangla, filters, empty/error states, call buttons (fake dialer, no real call) |
| `tools/ambulance/ambulance-core.test.mjs` | number rules, legacy conversion, validation, statistics, no duplicates for older apps |
| `tools/admin-e2e/admin.e2e.mjs` | admin panel: sign-in refusal, Ambulance page, copy, add/edit/publish/unpublish/delete, search, filters, details, private notes, Emergency validation, rules not deployed |
| `firebase/rules-test/rules.test.mjs` | public reads published only, admin-only writes, record shape, private notes |
