import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:joruri_design_system/joruri_design_system.dart';

import 'package:joruri_bd/app/providers.dart';
import 'package:joruri_bd/core/config/app_config.dart';
import 'package:joruri_bd/core/utils/digits.dart';
import 'package:joruri_bd/l10n/app_strings.dart';

/// A short tip with a red 999 button (opens the dialer; the person taps Call).
/// Used where a local directory could make someone forget 999.
class Call999Banner extends ConsumerWidget {
  const Call999Banner({super.key, required this.text});

  final String text;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: JColors.sos.withAlpha(24), borderRadius: BorderRadius.circular(16)),
      child: Row(
        children: [
          Expanded(child: Text(text, style: Theme.of(context).textTheme.bodyMedium)),
          const SizedBox(width: JSpace.sm),
          FilledButton.icon(
            style: FilledButton.styleFrom(backgroundColor: JColors.sos, foregroundColor: Colors.white),
            onPressed: () => ref.read(phoneServiceProvider).dial(AppConfig.nationalEmergencyNumber),
            icon: const Icon(Icons.call),
            label: Text(localizedDigits(AppConfig.nationalEmergencyNumber, context.s.languageCode)),
          ),
        ],
      ),
    );
  }
}
