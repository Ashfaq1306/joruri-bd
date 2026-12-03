import 'dart:convert';

import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:joruri_core/joruri_core.dart';

import 'package:joruri_bd/core/logging/app_logger.dart';
import 'package:joruri_bd/core/remote/app_meta.dart';
import 'package:joruri_bd/features/directory/data/content_cache.dart';

/// Emergency content bundled inside the app, so it works on a phone that
/// has never been online.
///
/// Phase 5 swaps this for a synced local database without changing any
/// screen: screens only see these providers.
class ContentRepository {
  ContentRepository(this._bundle);

  final AssetBundle _bundle;
  List<EmergencyNumber>? _numbers;
  List<AmbulanceProvider>? _ambulances;
  List<Guide>? _guides;

  Future<List<EmergencyNumber>> numbers() async {
    return _numbers ??= ((jsonDecode(await _bundle.loadString('assets/seed/emergency_numbers.json'))
                as Map<String, dynamic>)['numbers'] as List)
        .whereType<Map<String, dynamic>>()
        .map(EmergencyNumber.fromJson)
        .toList(growable: false);
  }

  /// Ambulance providers built into the app (assets/seed/ambulances.json).
  /// A missing or broken file gives an empty list, never a crash.
  Future<List<AmbulanceProvider>> ambulances() async {
    final cached = _ambulances;
    if (cached != null) return cached;
    try {
      final json = jsonDecode(await _bundle.loadString('assets/seed/ambulances.json')) as Map<String, dynamic>;
      final out = <AmbulanceProvider>[];
      for (final item in (json['ambulances'] as List? ?? const [])) {
        try {
          out.add(AmbulanceProvider.fromJson(Map<String, dynamic>.from(item as Map)));
        } catch (_) {
          // One broken entry never hides the rest.
        }
      }
      return _ambulances = List.unmodifiable(out);
    } catch (e, s) {
      AppLogger.error('Bundled ambulances unreadable', e, s);
      return const [];
    }
  }

  Future<List<Guide>> guides() async {
    return _guides ??= ((jsonDecode(await _bundle.loadString('assets/seed/guides.json'))
                as Map<String, dynamic>)['guides'] as List)
        .whereType<Map<String, dynamic>>()
        .map(Guide.fromJson)
        .toList(growable: false);
  }
}

final contentRepositoryProvider = Provider<ContentRepository>((ref) => ContentRepository(rootBundle));

/// Government emergency hotlines (the Emergency section): national number
/// first, then by category. Unverified entries only appear while the admins
/// allow it (App & updates page), and always carry a label.
///
/// Ambulance providers are not here: older websites stored them in the same
/// list (category ambulance with a district), so those records are left out
/// and shown by [ambulanceListProvider] instead.
final emergencyNumbersProvider = FutureProvider<List<EmergencyNumber>>((ref) async {
  final cache = await ref.watch(cachedContentProvider.future);
  final all = parseSection(cache, 'numbers', EmergencyNumber.fromJson) ??
      await ref.watch(contentRepositoryProvider).numbers();
  final showUnverified = ref.watch(showUnverifiedContentProvider);
  return sortEmergencyNumbers([
    for (final n in all)
      if (!n.isLegacyAmbulance && (n.verification.isVerified || showUnverified)) n,
  ]);
});

/// The ambulance list on this phone, where it came from, and when the
/// phone last downloaded content (null = built-in data only).
typedef AmbulanceList = ({List<AmbulanceProvider> items, AmbulanceListSource source, DateTime? updatedAt});

/// Ambulance providers (the Ambulance section), from ONE source: the
/// downloaded Ambulance list, else the ambulance records of an older
/// website's Emergency list, else the built-in list (see resolveAmbulances).
/// Same rule as Emergency for unverified entries.
final ambulanceListProvider = FutureProvider<AmbulanceList>((ref) async {
  final cache = await ref.watch(cachedContentProvider.future);
  final bundled = await ref.watch(contentRepositoryProvider).ambulances();
  final resolved = resolveAmbulances(cache: cache, bundled: bundled);
  final showUnverified = ref.watch(showUnverifiedContentProvider);
  final updatedAt = resolved.source == AmbulanceListSource.bundled ? null : DateTime.tryParse('${cache?['updatedAt']}');
  return (
    items: [
      for (final a in resolved.items)
        if (a.allPhones.isNotEmpty && (a.verification.isVerified || showUnverified)) a,
    ],
    source: resolved.source,
    updatedAt: updatedAt?.toLocal(),
  );
});

/// 999 first, then by category (police, fire, ambulance, health …), short
/// codes before full numbers; otherwise the published order is kept.
/// (It was not sorted before, so 102 could appear above 999.)
List<EmergencyNumber> sortEmergencyNumbers(List<EmergencyNumber> list) {
  final indexed = list.indexed.toList();
  indexed.sort((a, b) {
    final x = a.$2, y = b.$2;
    final c = x.category.index.compareTo(y.category.index);
    if (c != 0) return c;
    final l = (x.number.length > 6 ? 1 : 0).compareTo(y.number.length > 6 ? 1 : 0);
    return l != 0 ? l : a.$1.compareTo(b.$1);
  });
  return [for (final e in indexed) e.$2];
}

final guidesProvider = FutureProvider<List<Guide>>((ref) async {
  final cache = await ref.watch(cachedContentProvider.future);
  final all = parseSection(cache, 'guides', Guide.fromJson) ?? await ref.watch(contentRepositoryProvider).guides();
  final showDrafts = ref.watch(showDraftGuidesProvider);
  return all
      .where((g) => g.reviewStatus == ReviewStatus.approved || showDrafts)
      .toList(growable: false);
});
