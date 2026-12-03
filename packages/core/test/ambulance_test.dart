import 'package:joruri_core/joruri_core.dart';
import 'package:test/test.dart';

Map<String, dynamic> _amb(String id, {String phone = '01711544328', String? district = 'dhaka', String type = 'private', Object? published}) => {
      'id': id,
      'name': {'en': 'Test Ambulance $id', 'bn': 'টেস্ট অ্যাম্বুলেন্স $id'},
      'providerType': type,
      'phone': phone,
      'altPhone': '+8801933342273',
      'otherPhones': ['10606', ''],
      if (district != null) 'districtId': district,
      'area': 'Mirpur',
      'verification': {'status': 'unverified', 'sourceName': 'Test'},
      if (published != null) 'published': published,
    };

Map<String, dynamic> _legacy(String id) => {
      'id': id,
      'number': '01811111111',
      'category': 'ambulance',
      'districtId': 'khulna',
      'name': {'en': 'Legacy $id', 'bn': 'পুরনো $id'},
      'description': {'en': 'd', 'bn': 'd'},
      'otherNumbers': ['01822222222', '01833333333'],
      'verification': {'status': 'verified', 'sourceUrl': 'https://x', 'checkedOn': '2026-11-24'},
    };

const _hotline = {
  'id': 'bd-999',
  'number': '999',
  'category': 'national',
  'name': {'en': 'National Emergency Service', 'bn': 'জাতীয় জরুরি সেবা'},
  'description': {'en': '', 'bn': ''},
};

void main() {
  test('reads a provider; numbers become dialable, division comes from the district', () {
    final a = AmbulanceProvider.fromJson(_amb('a'));
    expect(a.phone, '01711544328');
    expect(a.altPhone, '01933342273');
    expect(a.allPhones, ['01711544328', '01933342273', '10606']);
    expect(a.divisionId, 'dhaka');
    expect(a.providerType, AmbulanceProviderType.private);
    expect(a.verification.isVerified, isFalse);
    expect(a.hours, isNull);
    expect(AmbulanceProvider.fromJson({..._amb('b'), 'providerType': 'nonsense'}).providerType, isNull);
  });

  test('search by name, Bangla name, district, area and number (also +880 and Bangla digits)', () {
    final all = [AmbulanceProvider.fromJson(_amb('a')), AmbulanceProvider.fromJson(_amb('b', phone: '01811111111', district: 'khulna', type: 'hospital'))];
    expect(searchAmbulances(all, text: 'Ambulance a').map((a) => a.id), ['a']);
    expect(searchAmbulances(all, text: 'অ্যাম্বুলেন্স b').map((a) => a.id), ['b']);
    expect(searchAmbulances(all, text: '01811').map((a) => a.id), ['b']);
    expect(searchAmbulances(all, text: '+880 1811').map((a) => a.id), ['b']);
    expect(searchAmbulances(all, text: '০১৮১১').map((a) => a.id), ['b']);
    expect(searchAmbulances(all, text: 'mirpur').length, 2);
    expect(searchAmbulances(all, text: 'khulna').map((a) => a.id), ['b']);
    expect(searchAmbulances(all, districtId: 'khulna').map((a) => a.id), ['b']);
    expect(searchAmbulances(all, divisionId: 'dhaka').map((a) => a.id), ['a']);
    expect(searchAmbulances(all, type: AmbulanceProviderType.hospital).map((a) => a.id), ['b']);
    expect(searchAmbulances(all, text: 'nothing like this'), isEmpty);
  });

  test('a division-wide provider shows for every district of that division', () {
    final wide = AmbulanceProvider.fromJson({..._amb('w', district: null), 'divisionId': 'khulna'});
    expect(searchAmbulances([wide], districtId: 'jashore').length, 1);
    expect(searchAmbulances([wide], districtId: 'dhaka'), isEmpty);
  });

  group('one source of truth (never shown twice)', () {
    final bundled = [AmbulanceProvider.fromJson(_amb('bundled'))];

    test('nothing downloaded yet → the built-in list', () {
      final r = resolveAmbulances(cache: null, bundled: bundled);
      expect(r.source, AmbulanceListSource.bundled);
      expect(r.items.single.id, 'bundled');
    });

    test('downloaded from a website before the split → its ambulance records only', () {
      final r = resolveAmbulances(cache: {
        'numbers': [_hotline, _legacy('old')],
      }, bundled: bundled);
      expect(r.source, AmbulanceListSource.legacyServer);
      expect(r.items.single.id, 'old');
      expect(r.items.single.allPhones, ['01811111111', '01822222222', '01833333333']);
      expect(r.items.single.verification.isVerified, isTrue);
      expect(r.items.single.divisionId, 'khulna');
    });

    test('website with an Ambulance list → that list, legacy copies ignored', () {
      final r = resolveAmbulances(cache: {
        'stamps': {'ambulances': '2026-12-03T00:00:00Z'},
        'ambulances': [_amb('new')],
        'numbers': [_hotline, _legacy('new')],
      }, bundled: bundled);
      expect(r.source, AmbulanceListSource.server);
      expect(r.items.map((a) => a.id), ['new']);
    });

    test('every provider unpublished on the website → empty, not the built-in list', () {
      final r = resolveAmbulances(cache: {
        'stamps': {'ambulances': '2026-12-03T00:00:00Z'},
        'ambulances': <dynamic>[],
        'numbers': [_hotline],
      }, bundled: bundled);
      expect(r.source, AmbulanceListSource.server);
      expect(r.items, isEmpty);
    });

    test('one broken entry does not hide the others', () {
      final r = resolveAmbulances(cache: {
        'stamps': {'ambulances': 'x'},
        'ambulances': [_amb('ok'), {'no': 'id'}, 'junk'],
      }, bundled: bundled);
      expect(r.items.map((a) => a.id), ['ok']);
    });
  });

  test('Emergency records: legacy ambulance records are recognised; agency and hours are read', () {
    expect(EmergencyNumber.fromJson(_legacy('x')).isLegacyAmbulance, isTrue);
    final n = EmergencyNumber.fromJson({
      ..._hotline,
      'alsoCovers': ['ambulance'],
      'agency': {'en': 'Bangladesh Police', 'bn': 'বাংলাদেশ পুলিশ'},
      'hours': {'en': '24 hours', 'bn': '২৪ ঘণ্টা'},
    });
    expect(n.isLegacyAmbulance, isFalse);
    expect(n.serves(NumberCategory.ambulance), isTrue);
    expect(n.agency?.resolve('en'), 'Bangladesh Police');
    expect(n.hours?.resolve('bn'), '২৪ ঘণ্টা');
  });
}
