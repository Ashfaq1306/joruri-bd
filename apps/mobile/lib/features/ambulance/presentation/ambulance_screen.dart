import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:joruri_core/joruri_core.dart';
import 'package:joruri_design_system/joruri_design_system.dart';
import 'package:url_launcher/url_launcher.dart';

import 'package:joruri_bd/app/providers.dart';
import 'package:joruri_bd/core/config/app_config.dart';
import 'package:joruri_bd/core/utils/digits.dart';
import 'package:joruri_bd/core/widgets/call_999_banner.dart';
import 'package:joruri_bd/core/widgets/glass_app_bar.dart';
import 'package:joruri_bd/core/widgets/location_filter.dart';
import 'package:joruri_bd/core/widgets/place_widgets.dart';
import 'package:joruri_bd/core/widgets/unverified_label.dart';
import 'package:joruri_bd/features/directory/data/content_repository.dart';
import 'package:joruri_bd/features/profile/presentation/profile_controller.dart';
import 'package:joruri_bd/l10n/app_strings.dart';

/// Ambulance service providers and their own booking numbers (the Ambulance
/// section of the admin website). Government hotlines such as 999 are on the
/// Emergency screen; 999 stays one tap away at the top of this screen.
///
/// Works offline: the list is the copy saved on the phone (or the built-in
/// list before the first download). Filters are not remembered, so the
/// screen always opens on every provider, the person's district first.
class AmbulanceScreen extends ConsumerStatefulWidget {
  const AmbulanceScreen({super.key});

  @override
  ConsumerState<AmbulanceScreen> createState() => _AmbulanceScreenState();
}

class _AmbulanceScreenState extends ConsumerState<AmbulanceScreen> {
  PlaceFilter _filter = const PlaceFilter();
  AmbulanceProviderType? _type;
  // Changing the key rebuilds the filter fields empty after "Show all".
  int _fieldsKey = 0;

  void _clear() => setState(() {
        _filter = const PlaceFilter();
        _type = null;
        _fieldsKey++;
      });

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final async = ref.watch(ambulanceListProvider);

    // The search fields stay above the list and are never rebuilt in a new
    // place, so typing does not close the keyboard (as on the station lists).
    final header = Padding(
      padding: const EdgeInsets.fromLTRB(JSpace.md, JSpace.md, JSpace.md, 0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Call999Banner(text: s.ambulance999Tip),
          const SizedBox(height: JSpace.md),
          LocationFilterFields(
            key: ValueKey(_fieldsKey),
            filter: _filter,
            onDivision: (id) => setState(() => _filter = _filter.copyWith(divisionId: () => id, districtId: () => null)),
            onDistrict: (id) => setState(() => _filter = _filter.copyWith(
                  districtId: () => id,
                  divisionId: () => id == null ? _filter.divisionId : BdLocations.district(id)?.divisionId,
                )),
            onArea: (v) => setState(() => _filter = _filter.copyWith(areaText: v)),
            searchLabel: s.searchAmbulanceHint,
          ),
        ],
      ),
    );

    final results = async.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (_, __) => _Message(text: s.genericError),
      data: (list) => _results(context, list),
    );

    return Scaffold(
      appBar: GlassAppBar(title: Text(s.tileAmbulance)),
      body: Column(children: [header, Expanded(child: results)]),
    );
  }

  Widget _results(BuildContext context, AmbulanceList list) {
    final s = context.s;
    final theme = Theme.of(context);
    final lang = s.languageCode;
    final types = [for (final t in AmbulanceProviderType.values) if (list.items.any((a) => a.providerType == t)) t];
    final found = searchAmbulances(
      list.items,
      divisionId: _filter.divisionId,
      districtId: _filter.districtId,
      type: _type,
      text: _filter.areaText,
    );
    final filtered = _filter.divisionId != null || _filter.districtId != null || _type != null || _filter.areaText.trim().isNotEmpty;

    // The person's district first, then the districts with most providers;
    // providers without one district last.
    final home = ref.watch(profileProvider)?.districtId;
    final groups = <String?, List<AmbulanceProvider>>{};
    for (final a in found) {
      groups.putIfAbsent(a.districtId, () => []).add(a);
    }
    final order = groups.keys.toList()
      ..sort((a, b) {
        if (a == b) return 0;
        if (a == home) return -1;
        if (b == home) return 1;
        if (a == null) return 1;
        if (b == null) return -1;
        final c = groups[b]!.length.compareTo(groups[a]!.length);
        return c != 0 ? c : a.compareTo(b);
      });

    final rows = <Widget>[
      if (types.length > 1)
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.fromLTRB(JSpace.md, JSpace.sm, JSpace.md, 0),
          child: Row(
            children: [
              ChoiceChip(label: Text(s.allTypes), selected: _type == null, onSelected: (_) => setState(() => _type = null)),
              for (final t in types) ...[
                const SizedBox(width: JSpace.xs),
                ChoiceChip(
                  label: Text(_typeLabel(s, t)),
                  selected: _type == t,
                  onSelected: (on) => setState(() => _type = on ? t : null),
                ),
              ],
            ],
          ),
        ),
      Padding(
        padding: const EdgeInsets.fromLTRB(JSpace.md, JSpace.sm, JSpace.md, 0),
        child: Text(
          found.isEmpty ? s.noAmbulancesFound : localizedDigits(s.ambulancesFound(found.length), lang),
          style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
        ),
      ),
      if (found.isEmpty)
        Padding(
          padding: const EdgeInsets.all(JSpace.md),
          child: Wrap(
            spacing: JSpace.sm,
            runSpacing: JSpace.sm,
            children: [
              FilledButton.icon(
                style: FilledButton.styleFrom(backgroundColor: JColors.sos, foregroundColor: Colors.white),
                onPressed: () => ref.read(phoneServiceProvider).dial(AppConfig.nationalEmergencyNumber),
                icon: const Icon(Icons.call),
                label: Text(s.call999),
              ),
              if (filtered) OutlinedButton(onPressed: _clear, child: Text(s.showAll)),
            ],
          ),
        ),
      for (final d in order) ...[
        _DistrictHeader(districtId: d, count: groups[d]!.length, isHome: d != null && d == home),
        for (final a in groups[d]!)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: JSpace.md),
            child: AmbulanceCard(provider: a),
          ),
      ],
      Padding(
        padding: const EdgeInsets.fromLTRB(JSpace.md, JSpace.sm, JSpace.md, JSpace.xl),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(s.ambulanceFareNote, style: theme.textTheme.bodySmall),
            const SizedBox(height: JSpace.xs),
            Row(
              children: [
                Icon(Icons.offline_pin_outlined, size: 16, color: theme.colorScheme.onSurfaceVariant),
                const SizedBox(width: 6),
                Expanded(child: Text(_savedNote(s, list), style: theme.textTheme.bodySmall)),
              ],
            ),
          ],
        ),
      ),
    ];
    return ListView.builder(key: const Key('ambulance-list'), itemCount: rows.length, itemBuilder: (_, i) => rows[i]);
  }

  String _savedNote(AppStrings s, AmbulanceList list) {
    if (list.source == AmbulanceListSource.bundled) return s.ambulanceBuiltIn;
    final at = list.updatedAt;
    if (at == null) return s.ambulanceSavedOffline;
    final date = '${at.year}-${at.month.toString().padLeft(2, '0')}-${at.day.toString().padLeft(2, '0')}';
    return localizedDigits(s.ambulanceSavedOn(date), s.languageCode);
  }
}

String _typeLabel(AppStrings s, AmbulanceProviderType t) => switch (t) {
      AmbulanceProviderType.government => s.typeGovernment,
      AmbulanceProviderType.private => s.typePrivate,
      AmbulanceProviderType.nonProfit => s.typeNonProfit,
      AmbulanceProviderType.hospital => s.typeHospital,
      AmbulanceProviderType.other => s.typeOther,
    };

class _DistrictHeader extends StatelessWidget {
  const _DistrictHeader({required this.districtId, required this.count, required this.isHome});

  final String? districtId;
  final int count;
  final bool isHome;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final theme = Theme.of(context);
    final lang = s.languageCode;
    final id = districtId;
    final name = id == null ? s.noSingleDistrict : (BdLocations.district(id)?.name(lang) ?? id);
    return Padding(
      padding: const EdgeInsets.fromLTRB(JSpace.md + 4, JSpace.lg, JSpace.md + 4, JSpace.sm),
      child: Row(
        children: [
          const Icon(Icons.location_city, size: 20, color: JColors.ambulance),
          const SizedBox(width: 8),
          Flexible(child: Text(name, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800))),
          if (isHome) ...[
            const SizedBox(width: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
              decoration: BoxDecoration(
                color: JColors.ambulance.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(99),
              ),
              child: Text(s.yourDistrictTag,
                  style: theme.textTheme.labelMedium?.copyWith(color: JColors.ambulance, fontWeight: FontWeight.w700)),
            ),
          ],
          const Spacer(),
          Text(localizedDigits('$count', lang), style: theme.textTheme.labelLarge),
        ],
      ),
    );
  }
}

class _Message extends ConsumerWidget {
  const _Message({required this.text});

  final String text;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ListView(
      padding: const EdgeInsets.all(JSpace.lg),
      children: [
        Text(text, textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: JSpace.lg),
        FilledButton.icon(
          style: FilledButton.styleFrom(backgroundColor: JColors.sos, foregroundColor: Colors.white),
          onPressed: () => ref.read(phoneServiceProvider).dial(AppConfig.nationalEmergencyNumber),
          icon: const Icon(Icons.call),
          label: Text(context.s.call999),
        ),
      ],
    );
  }
}

/// One ambulance provider: name, category, place, numbers with call buttons,
/// hours and coverage when known, and where the information came from.
class AmbulanceCard extends ConsumerWidget {
  const AmbulanceCard({super.key, required this.provider});

  final AmbulanceProvider provider;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = context.s;
    final lang = s.languageCode;
    final theme = Theme.of(context);
    final a = provider;
    final phone = ref.read(phoneServiceProvider);
    final v = a.verification;
    final sourceUrl = v.sourceUrl;
    final place = [
      if (a.area.isNotEmpty) a.area,
      if (a.upazila.isNotEmpty) a.upazila,
      if (a.districtId != null) BdLocations.district(a.districtId!)?.name(lang) ?? '',
    ].where((x) => x.isNotEmpty).join(', ');
    final phones = a.allPhones;
    final type = a.providerType;

    return PlaceCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const CircleAvatar(
                backgroundColor: JColors.ambulance,
                child: Icon(Icons.emergency, color: Colors.white),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(a.name.resolve(lang), style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)),
                    if (type != null) Text(_typeLabel(s, type), style: theme.textTheme.bodySmall),
                    if (a.address != null)
                      Text(a.address!.resolve(lang), style: theme.textTheme.bodyMedium)
                    else if (place.isNotEmpty)
                      Text(place, style: theme.textTheme.bodyMedium),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: JSpace.sm),
          for (final (i, p) in phones.indexed)
            Padding(
              padding: const EdgeInsets.only(bottom: 4),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      localizedDigits(_grouped(p), lang),
                      style: i == 0
                          ? theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)
                          : theme.textTheme.bodyLarge,
                    ),
                  ),
                  if (i == 0)
                    FilledButton.icon(
                      style: FilledButton.styleFrom(backgroundColor: JColors.ambulance, foregroundColor: Colors.white),
                      onPressed: () => phone.dial(p),
                      icon: const Icon(Icons.call),
                      label: Text(s.callShort),
                    )
                  else
                    TextButton.icon(onPressed: () => phone.dial(p), icon: const Icon(Icons.call), label: Text(s.callShort)),
                ],
              ),
            ),
          if (a.description != null) ...[
            const SizedBox(height: JSpace.xs),
            Text(a.description!.resolve(lang), style: theme.textTheme.bodyMedium),
          ],
          if (a.ambulanceTypes.isNotEmpty) _Line(label: s.vehiclesLabel, text: a.ambulanceTypes.join(', ')),
          if (a.coverage != null) _Line(label: s.coverageLabel, text: a.coverage!.resolve(lang)),
          if (a.hours != null) _Line(label: s.hoursLabel, text: a.hours!.resolve(lang)),
          Wrap(
            spacing: JSpace.sm,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              if (a.open24h && a.hours == null) Tag(icon: Icons.schedule, text: s.open24h, color: JColors.ok),
              if (v.isVerified && v.checkedOn != null)
                Tag(icon: Icons.verified_outlined, text: localizedDigits(s.checkedOn(v.checkedOn!), lang), color: JColors.ok),
            ],
          ),
          if (!v.isVerified) ...[
            const SizedBox(height: JSpace.sm),
            const UnverifiedLabel(),
          ],
          if (sourceUrl != null && (sourceUrl.startsWith('https://') || sourceUrl.startsWith('http://')))
            TextButton(
              style: TextButton.styleFrom(padding: EdgeInsets.zero, alignment: Alignment.centerLeft),
              onPressed: () => launchUrl(Uri.parse(sourceUrl), mode: LaunchMode.externalApplication),
              child: Text('${s.sourceLabel}: ${v.sourceName ?? sourceUrl}', maxLines: 2, overflow: TextOverflow.ellipsis),
            )
          else if (v.sourceName != null)
            Padding(
              padding: const EdgeInsets.only(top: JSpace.xs),
              child: Text('${s.sourceLabel}: ${v.sourceName}', style: theme.textTheme.bodySmall),
            ),
        ],
      ),
    );
  }
}

class _Line extends StatelessWidget {
  const _Line({required this.label, required this.text});

  final String label;
  final String text;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.only(top: 4),
      child: Text.rich(TextSpan(children: [
        TextSpan(text: '$label: ', style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w700)),
        TextSpan(text: text, style: theme.textTheme.bodyMedium),
      ])),
    );
  }
}

/// 01711544328 → 01711-544328, 02223355555 → 02-223355555, 10678 as is.
String _grouped(String n) {
  if (RegExp(r'^01\d{9}$').hasMatch(n)) return '${n.substring(0, 5)}-${n.substring(5)}';
  if (n.startsWith('02') && n.length > 6) return '02-${n.substring(2)}';
  return n;
}
