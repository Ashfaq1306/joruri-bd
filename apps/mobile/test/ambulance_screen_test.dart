import 'dart:convert';
import 'dart:io';

import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:joruri_core/joruri_core.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:joruri_bd/app/providers.dart';
import 'package:joruri_bd/core/connectivity/network_status.dart';
import 'package:joruri_bd/core/firebase/firebase_ready.dart';
import 'package:joruri_bd/core/platform/phone_service.dart';
import 'package:joruri_bd/core/remote/app_meta.dart';
import 'package:joruri_bd/features/ambulance/presentation/ambulance_screen.dart';
import 'package:joruri_bd/features/directory/data/content_cache.dart';
import 'package:joruri_bd/features/directory/data/content_repository.dart';
import 'package:joruri_bd/features/directory/presentation/numbers_screen.dart';
import 'package:joruri_bd/features/profile/domain/user_profile.dart';
import 'package:joruri_bd/l10n/app_strings.dart';

/// Records numbers instead of opening the dialer: no real call in tests.
class _FakePhone extends PhoneService {
  final dialled = <String>[];

  @override
  Future<bool> dial(String number) async {
    dialled.add(number);
    return true;
  }
}

Map<String, dynamic> _seed(String file) =>
    jsonDecode(File('assets/seed/$file').readAsStringSync()) as Map<String, dynamic>;

/// A fictional provider as the admin website publishes it.
Map<String, dynamic> _fictional({String name = 'Test Rescue Ambulance', bool verified = true}) => {
      'id': 'amb-test-rescue',
      'name': {'en': name, 'bn': 'টেস্ট রেসকিউ অ্যাম্বুলেন্স'},
      'providerType': 'nonProfit',
      'phone': '01700000001',
      'altPhone': '01700000002',
      'divisionId': 'sylhet',
      'districtId': 'sylhet',
      'area': 'Zindabazar',
      'hours': {'en': '24 hours', 'bn': '২৪ ঘণ্টা'},
      'coverage': {'en': 'Sylhet city', 'bn': 'সিলেট শহর'},
      'ambulanceTypes': ['AC', 'ICU'],
      'verification': {
        'status': verified ? 'verified' : 'unverified',
        'sourceName': 'Fictional test source',
        'sourceUrl': 'https://example.org/test',
        'checkedOn': '2026-12-03',
      },
    };

Map<String, dynamic> _serverCache(List<Map<String, dynamic>> ambulances, {String updatedAt = '2026-12-03T08:00:00Z'}) => {
      'version': 7,
      'updatedAt': updatedAt,
      'stamps': {'ambulances': updatedAt, 'emergency_numbers': updatedAt},
      'numbers': _seed('emergency_numbers.json')['numbers'],
      'ambulances': ambulances,
    };

ProviderContainer _container({Map<String, dynamic>? cache, bool showUnverified = true}) {
  final c = ProviderContainer(overrides: [
    cachedContentProvider.overrideWith((ref) async => cache),
    showUnverifiedContentProvider.overrideWithValue(showUnverified),
  ]);
  addTearDown(c.dispose);
  return c;
}

Future<Widget> _app(Widget home, {String language = 'en', String? homeDistrict, Map<String, dynamic>? cache, _FakePhone? phone}) async {
  SharedPreferences.setMockInitialValues({
    'settings.onboardingDone': true,
    'settings.language': language,
    if (homeDistrict != null)
      'profile.v1': jsonEncode(UserProfile(
              name: 'Test', phone: '+8801711000000', bloodGroup: BloodGroup.aPos, districtId: homeDistrict)
          .toJson()),
  });
  final prefs = await SharedPreferences.getInstance();
  return ProviderScope(
    overrides: [
      sharedPreferencesProvider.overrideWithValue(prefs),
      networkStatusProvider.overrideWith((ref) => Stream.value(NetworkStatus.offline)),
      firebaseReadyProvider.overrideWith((ref) async => false),
      authUserProvider.overrideWith((ref) => Stream<User?>.value(null)),
      cachedContentProvider.overrideWith((ref) async => cache),
      showUnverifiedContentProvider.overrideWithValue(true),
      // A fresh asset bundle per test: rootBundle caches the loading Future,
      // which belongs to the previous test's (finished) fake-async zone.
      contentRepositoryProvider.overrideWith((ref) => ContentRepository(PlatformAssetBundle())),
      if (phone != null) phoneServiceProvider.overrideWithValue(phone),
    ],
    child: MaterialApp(
      locale: Locale(language),
      supportedLocales: AppStrings.supportedLocales,
      localizationsDelegates: const [
        AppStrings.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      home: home,
    ),
  );
}

void _bigScreen(WidgetTester tester) {
  tester.view.physicalSize = const Size(1080, 9000);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);
}

void main() {
  group('bundled data: Emergency and Ambulance are separate', () {
    test('Emergency has the government hotlines, 999 first, and no ambulance provider', () {
      final numbers = [for (final n in _seed('emergency_numbers.json')['numbers'] as List) EmergencyNumber.fromJson(n as Map<String, dynamic>)];
      expect(numbers.where((n) => n.isLegacyAmbulance), isEmpty);
      expect(sortEmergencyNumbers(numbers).first.number, '999');
      expect(numbers.map((n) => n.number), containsAll(['999', '102', '109', '1098', '16263', '1090', '333', '106']));
    });

    test('Ambulance has every provider with a dialable number, district and source', () {
      final amb = [for (final a in _seed('ambulances.json')['ambulances'] as List) AmbulanceProvider.fromJson(a as Map<String, dynamic>)];
      expect(amb.length, 33);
      for (final a in amb) {
        expect(a.phone, matches(RegExp(r'^01[3-9]\d{8}$')), reason: a.id);
        for (final p in a.allPhones) {
          expect(p, matches(RegExp(r'^(01[3-9]\d{8}|10\d{3})$')), reason: a.id);
        }
        expect(BdLocations.district(a.districtId!), isNotNull, reason: a.id);
        expect(a.divisionId, BdLocations.district(a.districtId!)!.divisionId, reason: a.id);
        expect(a.verification.sourceName, isNotNull, reason: a.id);
        if (a.verification.isVerified) {
          expect(a.verification.sourceUrl, startsWith('https://'), reason: a.id);
          expect(a.verification.checkedOn, isNotNull, reason: a.id);
        }
        expect(a.allPhones, isNot(contains('999')));
      }
      expect(amb.where((a) => a.verification.isVerified).map((a) => a.id),
          containsAll(['amb-evercare-dhaka', 'amb-evercare-ctg', 'amb-gazi-medical']));
      expect(amb.map((a) => a.id).toSet().length, amb.length);
    });
  });

  group('one source for the ambulance list', () {
    test('new phone, never online: the built-in list (and Emergency keeps 999)', () async {
      final c = _container();
      final list = await c.read(ambulanceListProvider.future);
      expect(list.source, AmbulanceListSource.bundled);
      expect(list.items.length, 33);
      expect(list.updatedAt, isNull);
      expect((await c.read(emergencyNumbersProvider.future)).first.number, '999');
    });

    test('content from a website before the split: ambulances come from the old list, never twice', () async {
      final old = _seed('emergency_numbers.json')['numbers'] as List;
      final legacy = [
        for (final a in _seed('ambulances.json')['ambulances'] as List)
          {
            'id': a['id'], 'number': a['phone'], 'category': 'ambulance', 'districtId': a['districtId'],
            'name': a['name'], 'description': a['description'], 'verification': a['verification'],
            'otherNumbers': [if (a['altPhone'] != null) a['altPhone'], ...?a['otherPhones'] as List?],
          },
      ];
      final c = _container(cache: {'version': 3, 'updatedAt': '2026-11-30T10:00:00Z', 'numbers': [...old, ...legacy.take(5)]});
      final list = await c.read(ambulanceListProvider.future);
      expect(list.source, AmbulanceListSource.legacyServer);
      expect(list.items.length, 5, reason: 'the downloaded copy, not the downloaded copy plus the built-in list');
      final numbers = await c.read(emergencyNumbersProvider.future);
      expect(numbers.where((n) => n.isLegacyAmbulance), isEmpty, reason: 'ambulance providers are not Emergency records');
      expect(numbers.first.number, '999');
    });

    test('a published provider appears; after an update it changes; after unpublishing it is gone', () async {
      // 1. Published on the admin website, phone synchronised.
      var list = await _container(cache: _serverCache([_fictional()])).read(ambulanceListProvider.future);
      expect(list.source, AmbulanceListSource.server);
      expect(list.items.single.name.en, 'Test Rescue Ambulance');
      expect(list.updatedAt, isNotNull);
      // 2. Edited on the website, phone synchronised again.
      list = await _container(cache: _serverCache([_fictional(name: 'Test Rescue Ambulance (renamed)')])).read(ambulanceListProvider.future);
      expect(list.items.single.name.en, 'Test Rescue Ambulance (renamed)');
      // 3. Unpublished: the website's list no longer has it.
      list = await _container(cache: _serverCache([])).read(ambulanceListProvider.future);
      expect(list.items, isEmpty, reason: 'unpublished must not come back from the built-in list');
    });

    test('unverified providers follow the admins\' switch, like Emergency numbers', () async {
      final cache = _serverCache([_fictional(), {..._fictional(verified: false), 'id': 'amb-unverified', 'phone': '01700000009', 'altPhone': null}]);
      expect((await _container(cache: cache).read(ambulanceListProvider.future)).items.length, 2);
      expect((await _container(cache: cache, showUnverified: false).read(ambulanceListProvider.future)).items.single.id, 'amb-test-rescue');
    });
  });

  group('Ambulance screen', () {
    testWidgets('built-in list offline: grouped by district, mine first, 999 one tap away', (tester) async {
      _bigScreen(tester);
      final phone = _FakePhone();
      await tester.pumpWidget(await _app(const AmbulanceScreen(), homeDistrict: 'khulna', phone: phone));
      await tester.pumpAndSettle();
      expect(find.text('33 ambulance services'), findsOneWidget);
      expect(find.text('your district'), findsOneWidget);
      final khulna = tester.getTopLeft(find.text('Khulna').first).dy;
      final dhaka = tester.getTopLeft(find.text('Dhaka').first).dy;
      expect(khulna, lessThan(dhaka));
      expect(find.text('Ad-Din Akij Medical College Hospital'), findsOneWidget);
      final list = find.descendant(of: find.byKey(const Key('ambulance-list')), matching: find.byType(Scrollable)).first;
      await tester.scrollUntilVisible(find.textContaining('Built-in list, works offline'), 600, scrollable: list);
      expect(find.textContaining('Built-in list, works offline'), findsOneWidget);

      await tester.tap(find.widgetWithText(FilledButton, '999'));
      expect(phone.dialled, ['999']);
    });

    testWidgets('a fictional published provider: details, category, call buttons, cached note', (tester) async {
      _bigScreen(tester);
      final phone = _FakePhone();
      await tester.pumpWidget(await _app(const AmbulanceScreen(), cache: _serverCache([_fictional()]), phone: phone));
      await tester.pumpAndSettle();
      expect(find.text('Test Rescue Ambulance'), findsOneWidget);
      expect(find.text('Non-profit'), findsOneWidget);
      expect(find.text('01700-000001'), findsOneWidget);
      expect(find.text('01700-000002'), findsOneWidget);
      expect(find.textContaining('Covers: Sylhet city', findRichText: true), findsOneWidget);
      expect(find.textContaining('Hours: 24 hours', findRichText: true), findsOneWidget);
      expect(find.textContaining('Ambulances: AC, ICU', findRichText: true), findsOneWidget);
      expect(find.text('Checked 2026-12-03'), findsOneWidget);
      expect(find.textContaining('Fictional test source'), findsOneWidget);
      expect(find.text('Not yet verified'), findsNothing);
      expect(find.textContaining('Last updated 2026-12-03'), findsOneWidget);

      await tester.tap(find.widgetWithText(FilledButton, 'Call'));
      await tester.tap(find.widgetWithText(TextButton, 'Call'));
      expect(phone.dialled, ['01700000001', '01700000002']);
    });

    testWidgets('search by number, category chips, empty result offers 999 and "Show all"', (tester) async {
      _bigScreen(tester);
      final phone = _FakePhone();
      await tester.pumpWidget(await _app(const AmbulanceScreen(), phone: phone));
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), '01407-031030');
      await tester.pumpAndSettle();
      expect(find.text('1 ambulance service'), findsOneWidget);
      expect(find.text('Gazi Medical College Hospital'), findsOneWidget);

      await tester.enterText(find.byType(TextField), 'no such ambulance');
      await tester.pumpAndSettle();
      expect(find.textContaining('No ambulance service in our list matches'), findsOneWidget);
      await tester.tap(find.widgetWithText(FilledButton, 'Call 999'));
      expect(phone.dialled, ['999']);
      await tester.tap(find.text('Show all'));
      await tester.pumpAndSettle();
      expect(find.text('33 ambulance services'), findsOneWidget);

      await tester.tap(find.widgetWithText(ChoiceChip, 'Private'));
      await tester.pumpAndSettle();
      expect(find.text('6 ambulance services'), findsOneWidget);
      expect(find.text('Labaid Hospital'), findsNothing);
    });

    testWidgets('division and district filters', (tester) async {
      _bigScreen(tester);
      await tester.pumpWidget(await _app(const AmbulanceScreen()));
      await tester.pumpAndSettle();
      await tester.tap(find.text('All Bangladesh'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Chattogram').last);
      await tester.pumpAndSettle();
      expect(find.text('8 ambulance services'), findsOneWidget); // Chattogram 5 + Cumilla 3
      expect(find.text('Labaid Hospital'), findsNothing);
      await tester.tap(find.text('All districts'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Cumilla').last);
      await tester.pumpAndSettle();
      expect(find.text('3 ambulance services'), findsOneWidget);
      expect(find.text('Cumilla Trauma Centre'), findsOneWidget);
      expect(find.text('Alif Ambulance'), findsNothing);
    });

    testWidgets('every provider unpublished: empty state, still 999', (tester) async {
      _bigScreen(tester);
      await tester.pumpWidget(await _app(const AmbulanceScreen(), cache: _serverCache([])));
      await tester.pumpAndSettle();
      expect(find.textContaining('No ambulance service in our list matches'), findsOneWidget);
      expect(find.widgetWithText(FilledButton, 'Call 999'), findsOneWidget);
    });

    testWidgets('in Bangla', (tester) async {
      _bigScreen(tester);
      await tester.pumpWidget(await _app(const AmbulanceScreen(), language: 'bn'));
      await tester.pumpAndSettle();
      expect(find.text('অ্যাম্বুলেন্স'), findsWidgets);
      expect(find.text('৩৩টি অ্যাম্বুলেন্স সেবা'), findsOneWidget);
      await tester.enterText(find.byType(TextField), '01407031030');
      await tester.pumpAndSettle();
      expect(find.text('গাজী মেডিকেল কলেজ হাসপাতাল'), findsOneWidget);
      expect(find.text('০১৪০৭-০৩১০৩০'), findsOneWidget);
      expect(find.text('হাসপাতাল'), findsWidgets);
    });
  });

  group('Emergency screen', () {
    testWidgets('all numbers: government hotlines with 999 first, a link to Ambulance, no provider listed', (tester) async {
      _bigScreen(tester);
      final phone = _FakePhone();
      await tester.pumpWidget(await _app(const NumbersScreen(category: null), phone: phone));
      await tester.pumpAndSettle();
      expect(find.text('National Emergency Service'), findsOneWidget);
      expect(find.text('Fire Service'), findsOneWidget);
      expect(find.text('Ambulance services'), findsOneWidget);
      expect(find.text('33 ambulance services with their own numbers'), findsOneWidget);
      expect(find.text('Labaid Hospital'), findsNothing);
      final y999 = tester.getTopLeft(find.text('National Emergency Service')).dy;
      final y102 = tester.getTopLeft(find.text('Fire Service')).dy;
      expect(y999, lessThan(y102));
      await tester.tap(find.widgetWithText(FilledButton, 'Call 999').first);
      expect(phone.dialled, ['999']);
    });

    testWidgets('the ambulance filter shows 999 (it also covers ambulance) and the Ambulance link', (tester) async {
      _bigScreen(tester);
      await tester.pumpWidget(await _app(const NumbersScreen(category: NumberCategory.ambulance)));
      await tester.pumpAndSettle();
      expect(find.text('National Emergency Service'), findsOneWidget);
      expect(find.text('Ambulance services'), findsOneWidget);
      expect(find.text('Gazi Medical College Hospital'), findsNothing);
    });
  });
}
