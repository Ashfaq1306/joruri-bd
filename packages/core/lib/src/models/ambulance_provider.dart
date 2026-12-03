import '../geo/bd_locations.dart';
import '../localized_text.dart';
import '../phone/bd_phone.dart';
import 'emergency_number.dart';
import 'verification.dart';

/// Who runs an ambulance service (admin website, Ambulance page).
enum AmbulanceProviderType {
  government,
  private,
  nonProfit,
  hospital,
  other;

  /// null when the record does not say (older data).
  static AmbulanceProviderType? parse(Object? value) {
    for (final t in values) {
      if (t.name == value) return t;
    }
    return null;
  }
}

/// An ambulance service provider and its own booking/contact numbers.
///
/// Separate from [EmergencyNumber]: government emergency hotlines (999, 102
/// …) are Emergency records; a provider's booking number is an Ambulance
/// record. Collection `ambulances` on the admin website, bundled copy in
/// `assets/seed/ambulances.json`.
class AmbulanceProvider {
  const AmbulanceProvider({
    required this.id,
    required this.name,
    required this.phone,
    required this.verification,
    this.providerType,
    this.ambulanceTypes = const [],
    this.description,
    this.altPhone,
    this.otherPhones = const [],
    this.divisionId,
    this.districtId,
    this.upazila = '',
    this.area = '',
    this.address,
    this.coverage,
    this.hours,
    this.open24h = false,
  });

  factory AmbulanceProvider.fromJson(Map<String, dynamic> json) {
    final districtId = _nonEmpty(json['districtId']);
    return AmbulanceProvider(
      id: json['id'] as String,
      name: LocalizedText.fromJson(json['name']),
      phone: _dial(json['phone']) ?? '',
      verification: Verification.fromJson(json['verification']),
      providerType: AmbulanceProviderType.parse(json['providerType']),
      ambulanceTypes: _strings(json['ambulanceTypes']),
      description: _text(json['description']),
      altPhone: _dial(json['altPhone']),
      otherPhones: [for (final p in _strings(json['otherPhones'])) if (_dial(p) case final d?) d],
      divisionId: _nonEmpty(json['divisionId']) ?? (districtId == null ? null : BdLocations.district(districtId)?.divisionId),
      districtId: districtId,
      upazila: (json['upazila'] as String?)?.trim() ?? '',
      area: (json['area'] as String?)?.trim() ?? '',
      address: _text(json['address']),
      coverage: _text(json['coverage']),
      hours: _text(json['hours']),
      open24h: json['open24h'] == true,
    );
  }

  /// A provider as apps up to 1.10 stored it: an [EmergencyNumber] with
  /// category ambulance and a district. Used only when the phone's copy of
  /// the content comes from a website that has no Ambulance list yet.
  factory AmbulanceProvider.fromLegacy(EmergencyNumber n) => AmbulanceProvider(
        id: n.id,
        name: n.name,
        phone: n.number,
        verification: n.verification,
        description: n.description.isEmpty ? null : n.description,
        altPhone: n.otherNumbers.isEmpty ? null : n.otherNumbers.first,
        otherPhones: n.otherNumbers.skip(1).toList(growable: false),
        districtId: n.districtId,
        divisionId: n.districtId == null ? null : BdLocations.district(n.districtId!)?.divisionId,
        address: n.address,
      );

  final String id;
  final LocalizedText name;

  /// Primary booking/contact number, dialable digits (01…, 02…, 10678).
  final String phone;
  final Verification verification;
  final AmbulanceProviderType? providerType;

  /// e.g. "AC", "ICU", "Freezer" (as the admins wrote them).
  final List<String> ambulanceTypes;
  final LocalizedText? description;
  final String? altPhone;
  final List<String> otherPhones;
  final String? divisionId;

  /// null = no single district (nationwide or a whole division).
  final String? districtId;
  final String upazila;
  final String area;
  final LocalizedText? address;
  final LocalizedText? coverage;

  /// Operating hours, only when known.
  final LocalizedText? hours;
  final bool open24h;

  /// Every number, primary first, no repeats.
  List<String> get allPhones {
    final out = <String>[];
    for (final p in [phone, if (altPhone != null) altPhone!, ...otherPhones]) {
      if (p.isNotEmpty && !out.contains(p)) out.add(p);
    }
    return out;
  }

  /// Name, numbers and place, for the search box.
  bool matches(String query) {
    final q = query.trim().toLowerCase();
    if (q.isEmpty) return true;
    final digits = BdPhone.clean(q).replaceFirst(RegExp(r'^\+?880'), '0');
    if (digits.length >= 3 && allPhones.any((p) => p.contains(digits))) return true;
    final district = districtId == null ? null : BdLocations.district(districtId!);
    final hay = [
      name.en, name.bn, upazila, area, address?.en, address?.bn, coverage?.en, coverage?.bn,
      district?.en, district?.bn, ...ambulanceTypes,
    ].whereType<String>().join(' ').toLowerCase();
    return hay.contains(q);
  }

  static String? _nonEmpty(Object? v) => v is String && v.trim().isNotEmpty ? v.trim() : null;

  static String? _dial(Object? v) {
    if (v is! String) return null;
    var d = BdPhone.clean(v);
    if (d.startsWith('+880')) d = '0${d.substring(4)}';
    return d.isEmpty || d.startsWith('+') ? null : d;
  }

  static List<String> _strings(Object? v) =>
      v is List ? [for (final x in v) if (x is String && x.trim().isNotEmpty) x.trim()] : const [];

  static LocalizedText? _text(Object? json) {
    if (json == null) return null;
    final t = LocalizedText.fromJson(json);
    return t.isEmpty ? null : t;
  }
}

/// Filters for the Ambulance screen. A provider without a district matches
/// a division or district filter only when it covers that whole division.
List<AmbulanceProvider> searchAmbulances(
  List<AmbulanceProvider> all, {
  String? divisionId,
  String? districtId,
  AmbulanceProviderType? type,
  String text = '',
}) {
  return [
    for (final a in all)
      if ((type == null || a.providerType == type) &&
          (districtId == null || a.districtId == districtId || (a.districtId == null && a.divisionId == BdLocations.district(districtId)?.divisionId)) &&
          (divisionId == null || a.divisionId == divisionId) &&
          a.matches(text))
        a,
  ];
}

/// Where the Ambulance list on the phone came from.
enum AmbulanceListSource {
  /// Downloaded from the admin website's Ambulance list.
  server,

  /// Downloaded from a website without an Ambulance list yet: the ambulance
  /// records of the old shared Emergency list.
  legacyServer,

  /// Built into the app (the phone has not downloaded content yet).
  bundled,
}

/// Picks ONE source for the ambulance list, so a provider never appears
/// twice (once from the bundled file and once from the download):
/// 1. the downloaded Ambulance list, when the website publishes one (even
///    empty: every provider may be unpublished on purpose);
/// 2. otherwise the ambulance records of the downloaded Emergency list
///    (websites before the split);
/// 3. otherwise the list built into the app.
({List<AmbulanceProvider> items, AmbulanceListSource source}) resolveAmbulances({
  required Map<String, dynamic>? cache,
  required List<AmbulanceProvider> bundled,
}) {
  final stamps = cache?['stamps'];
  final raw = cache?['ambulances'];
  if (raw is List && stamps is Map && stamps['ambulances'] != null) {
    return (items: _parseAll(raw, AmbulanceProvider.fromJson), source: AmbulanceListSource.server);
  }
  final numbers = cache?['numbers'];
  if (numbers is List) {
    final legacy = [
      for (final n in _parseAll(numbers, EmergencyNumber.fromJson))
        if (n.isLocal && n.category == NumberCategory.ambulance) AmbulanceProvider.fromLegacy(n),
    ];
    if (legacy.isNotEmpty) return (items: legacy, source: AmbulanceListSource.legacyServer);
  }
  return (items: bundled, source: AmbulanceListSource.bundled);
}

List<T> _parseAll<T>(List<dynamic> raw, T Function(Map<String, dynamic>) parse) {
  final out = <T>[];
  for (final item in raw) {
    try {
      if (item is Map) out.add(parse(Map<String, dynamic>.from(item)));
    } catch (_) {
      // One broken entry never hides the rest.
    }
  }
  return out;
}
