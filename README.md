# JORURI BD

Bangladesh emergency response companion. *Help when every second matters.*

This repository contains the app (emergency core works **fully offline and without an account**), the **admin panel** (`admin/`, live at <https://joruri-bd.web.app>) and the **online backend** (`firebase/`). Everything changed on the admin panel — emergency numbers, hospitals and test prices, pharmacies, guides, announcements, blood donors, app-update notices — reaches every phone within seconds when online, and is kept on the phone for offline use.

- **Get the app:** <https://joruri-bd.web.app/download/>
- **Admin panel guide:** `admin/README.md` · **Backend and rules:** `firebase/README.md`
- **Publishing a new app version:** `RELEASING.md` · **Google Play:** `PLAYSTORE.md` · **Setting up a computer:** `SETUP_ONLINE.md` · **Changes:** `CHANGELOG.md`

## What works now

| Feature | Notes |
| --- | --- |
| Onboarding | Language → **account** (name, mobile, blood group, division/district, area; donor switches and consent) → theme → emergency contacts → SOS mode and permissions. The account can be skipped ("not now") so SOS works for someone who just installed the app. |
| My profile | Top of Settings: your details, whether you are in the donor list, and a switch to set your own availability. If you agreed to be listed, you appear in blood search with a "You" badge. Saved on this phone; OTP verification arrives in Phase 4. |
| Home | Gradient green panel with the Joruri logo tile, glowing SOS disc, 3×3 actions, road accident bar, online/offline pill. Frosted top and bottom bars, soft shadows, press animations, subtle mesh background (same design as the preview). |
| SOS | 3- or 5-second countdown (or instant) → GPS location → SMS app opens with all contacts and the message filled in → when you return, it calls your first contact. No contacts → dials 999. |
| SOS status | Step-by-step result, coordinates to read out, call 999, resend, share via WhatsApp etc., "I am safe" |
| Emergency contacts | Up to 3, Bangla digits accepted, first one is called |
| Emergency numbers | **Government hotlines only**: 999, Police HQ control room, 102 and Fire Service HQ, 109, 1098, 16263, 1090, 16430, 333, 106, each with its source; checked against police.gov.bd and fireservice.gov.bd on 2026-11-04 and online again on 2026-11-24. Managed on the admin **Emergency (hotlines)** page. |
| Ambulance | **Separate section** since 2026-12: ambulance providers (hospital, private, non-profit, government ambulance services) with their own booking numbers. Search by name, number or area; filter by division, district and category; your district first; every number has a Call button; source and verification shown; 999 one tap away. Works offline. Managed on the admin **Ambulance** page. 33 providers built in (7 verified; the rest are in `tools/police-import/numbers_to_call.md`). See `firebase/MIGRATION-ambulances.md`. |
| First aid | 17 topics, all with draft content in Bangla and English (IFRC 2020 guidelines), shown with a "not yet checked by a doctor" banner until approved on the admin panel |
| Disaster alerts | **Live warnings for your district**: cyclone signals, heavy rain, heat and cold waves, storms and fog from the **Bangladesh Meteorological Department's official CAP feed**, earthquakes that can be felt in Bangladesh from **USGS**, and the team's own alerts (river floods, evacuations) from the admin panel. **Push notifications** to the districts each warning covers (FCM topics, sent by `tools/alerts` on GitHub Actions every 10 minutes), also when the app is closed. Each alert says what to do; storm signals 1–11 explained; emergency bag checklist; 1090 button; how to switch on Android Earthquake Alerts (the only warning *before* shaking: no one can predict earthquakes). |
| Disaster guides | Flood, cyclone and storm surge, earthquake, lightning, landslide, nor'wester, heat wave, cold wave: before, during, after, what not to do (draft, from the Standing Orders on Disaster, BMD, CPP, IFRC) |
| Location on open | Like bKash: location switched off → Google's one-tap "Turn on device location" dialog when the app opens; not allowed → a short reason, then Android's question. Amber bar on Home while it is off. Never asked on SOS screens; "Not now" is respected for the session. |
| Toolkit | Flashlight, siren (bundled sound), compass, GPS coordinates, battery, contacts |
| Road accident mode | Six large buttons on one screen |
| Easy Mode | Very large buttons and text for older users |
| Settings | Language, theme, Easy Mode, SOS options, message preview, permissions, privacy policy, **Log out** (removes your data from the phone; it comes back when you log in) and **Delete my data** (deletes the account and everything saved with it) |
| Blood | Pick the blood group needed → every donor with that group, with their number and a Call button. Filter by division, district and area; optionally include other compatible groups. Works offline. |
| Hospitals | **All 8,616 hospitals, clinics and blood banks registered with DGHS** (government, private, NGO), with Bangla names, phone numbers, address, map position and type. Search by name; filter by division, district, government/private, emergency, blood bank. **Tests & prices**: government user-fee chart for government hospitals (CBC, X-ray, ECG, ultrasound, CT, MRI …), cheapest first. Source and refresh scripts: `tools/dghs-import`. |
| Pharmacy | **All 117,274 licensed retail pharmacies from the DGDA register** in every district: name, upazila, address, licence and its end date, phone (22,042) with a Call button, otherwise Directions. Search by name/upazila/bazar; phone and 24-hour filters; team-added shops from the admin panel on top. |
| Police stations | **All 630 thanas in 64 districts** with the officer in charge's (OC) mobile number (RAB list, Oct 2024), Bangla names, address and e-mail for DMP stations. Search by thana, filter by district; edited on the admin panel. Source and scripts: `tools/police-import`. |
| Medicine prices | **DGDA-approved maximum retail price of 38,834 registered medicines (22,525 priced)**: search by brand or generic, every pack size, and the same medicine from other companies cheapest first. Source and refresh scripts: `tools/dgda-import`. |

## Run it (first time)

You need the [Flutter SDK](https://docs.flutter.dev/get-started/install) (3.24 or newer), Android Studio for Android, and a Mac with Xcode for iOS.

```bash
cd apps/mobile

# 2. Add permissions, app name and minimum Android version
dart run tool/setup.dart

# 2b. Bundle the Hind Siliguri font so the app looks like the preview
dart run tool/get_fonts.dart

# 2c. App icon from the Joruri logo
dart run flutter_launcher_icons

# 3. Download packages and run on a connected phone (release = full speed)
flutter pub get
flutter run --release
```

Run the tests:

```bash
cd apps/mobile && flutter test
cd ../../packages/core && dart pub get && dart test
cd ../../tools/admin-e2e && npm install && npm test   # admin panel (fake backend, no Firebase)
```

If `flutter pub get` reports a version conflict with your Flutter version, run `flutter pub upgrade --major-versions` and tell Claude what changed.

**Test SOS on a real phone with a SIM card.** Emulators cannot send SMS or place calls. Use a friend's number as the contact and tell them first.

## Browser preview

`preview/joruri-bd-preview.html` is a clickable preview with the same design and content. It simulates SMS and calls unless you turn on "Use my phone for real" in Settings. See `preview/README.md`.

## Speed: always test in release mode

`flutter run` on its own builds a **debug** version: it starts slowly and every screen opens slowly, by design (it is built for hot reload, not speed). To see real speed use:

```bash
flutter run --release                      # on the connected phone
flutter build apk --release --split-per-abi   # smaller APKs; install app-arm64-v8a-release.apk on modern phones
```

## Project layout

```
joruri_bd/
  apps/mobile/            Flutter app (Android + iOS)
    lib/app/              app widget, router, dependency providers
    lib/core/             config, logging, connectivity, platform services
    lib/features/<name>/  data / domain / presentation per feature
    lib/l10n/             typed English + Bangla strings
    assets/seed/          bundled data with sources: emergency_numbers.json (government hotlines),
                          ambulances.json (ambulance providers), guides, hospitals, stations …
    tool/setup.dart       one-time Android/iOS permission setup
  packages/core/          pure Dart: models, phone rules, SOS message (shared with admin + backend later)
  packages/design_system/ colours, theme, shared widgets
```

## Updating information

Use the **admin panel** (<https://joruri-bd.web.app>): every change reaches all phones automatically. The spreadsheet tools below remain for bulk data (the panel's **Import** page reads the same CSV files) and for the data built into the app.

## Adding your blood donors

1. Open `apps/mobile/tool/donors_template.csv` in Excel or Google Sheets. One donor per row:

   | name | blood_group | phone | district | area | available | last_donation | consent | verified |
   | --- | --- | --- | --- | --- | --- | --- | --- | --- |
   | Rahim Uddin | A+ | 01712345678 | Dhaka | Mirpur | yes | 2026-03-02 | yes | no |

   Blood group can be written `A+`, `a+ve`, `O negative`. Phone accepts Bangla digits. District accepts English, Bangla or old spellings (Chittagong, Comilla, Jessore).
2. Save as **CSV UTF-8**, then from `apps/mobile` run:
   ```bash
   dart run tool/import_donors.dart path/to/donors.csv
   ```
   It writes `assets/seed/donors.json` and lists any row it skipped and why.
3. Rebuild the app.

**`consent` must be `yes`.** Only people who agreed to have their number shown are imported. Keep proof of each donor's agreement (a signed form or a recorded message); showing someone's number without it can break the law and puts them at risk of harassment.

Until you import real data, the app shows 40 demo donors marked "Demo data". Their numbers start with `010`, which no operator uses, so a test call cannot reach a real person.

## Adding hospitals, test prices and pharmacies

Fill these spreadsheets in `apps/mobile/tool/` (one row each), save as **CSV UTF-8**, then from `apps/mobile` run:

```bash
dart run tool/import_places.dart hospitals tool/hospitals.csv tool/hospital_tests.csv
dart run tool/import_places.dart pharmacies tool/pharmacies.csv
```

| Sheet | Columns |
| --- | --- |
| `hospitals_template.csv` | id, name, district, area, address, phone, emergency_phone, emergency, blood_bank, ambulance, icu, open_24h, prices_checked_on, verified |
| `hospital_tests_template.csv` | hospital_id (same id as above), test, aliases (other names separated by `\|`, e.g. `CBC\|সিবিসি`), price (taka), note |
| `pharmacies_template.csv` | name, district, area, address, phone, open_24h, verified |

Prices change often: put the date you confirmed them in `prices_checked_on`; the app shows it under every price list and tells people to call to confirm.

## App icon from your logo

```bash
cd apps/mobile && dart run flutter_launcher_icons
```

## Release gate (must be done by a person before any store release)

- [ ] Call or check each number in `assets/seed/emergency_numbers.json` and `assets/seed/ambulances.json` against an official source, then set `"status": "verified"` and the date.
- [ ] A licensed clinician reviews every guide marked `draft` in `assets/seed/guides.json`, corrects it, and it is marked `approved`.
- [ ] In `lib/core/config/app_config.dart` set `showUnverifiedContent`, `showDraftGuides`, `showDemoDonors` and `showDemoPlaces` to `false`.
- [ ] Every donor in `donors.json` has given consent, and you can show proof of it.
- [ ] Test SOS end to end on at least one cheap Android phone and one iPhone, with real SIMs, offline and online.
- [ ] Apply for Google Play's SEND_SMS exception (physical safety / emergency alerts) if you want silent SMS on Android later.

## Deliberate changes from the Phase 1 architecture

1. **Storage.** Phase 3 keeps content as bundled JSON and settings/contacts in the app's private storage, instead of Drift + SQLCipher. The data is tiny (5 numbers, 23 guides, 3 contacts) and this removes a code-generation step and an encryption failure mode. Drift arrives in Phase 5, when thousands of hospitals need queries and sync. Screens will not change: they only see providers.
2. **Strings.** Typed Dart classes instead of ARB files. A missing Bangla string is a compile error, so a blank button cannot ship.
3. **Donor numbers are shown directly** (your decision), instead of "request first, number after the donor accepts". Consent is enforced at import instead. Phase 4 adds in-app donor sign-up with the same consent switch, block and report.

## Known limits (by design of Android and iOS)

- The person must tap **Send** in the SMS app (iOS never allows silent SMS; Android only with a Play exception).
- On iOS the person must confirm every call.
- 999 always opens the dialer pre-filled; Android does not let apps place emergency calls directly.
- No Bangla font is bundled yet; the phone's own Bangla font is used. See `pubspec.yaml` to bundle Hind Siliguri.

## Next: Phase 4

Firebase project, phone sign-in, in-app donor sign-up (merged into the same list), blood requests with push alerts to matching donors, report and block, security rules and the first Dart Cloud Functions.
