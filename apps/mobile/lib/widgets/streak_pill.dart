import 'package:flutter/material.dart';
import 'package:bloompath/core/app_theme.dart';

class StreakPill extends StatelessWidget {
  const StreakPill({super.key, required this.streakDays});

  final int streakDays;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final safeDays = streakDays < 0 ? 0 : streakDays;
    final label = '$safeDays Day Streak';

    final backgroundColor = isDark
        ? const Color(0xFF173530)
        : const Color(0xFFE6F7F4);
    final borderColor = isDark
        ? AppTheme.teal.withValues(alpha: 0.45)
        : AppTheme.emerald.withValues(alpha: 0.25);
    final textColor = isDark ? const Color(0xFFCCFBF1) : AppTheme.emerald;
    final flameColor = isDark
        ? const Color(0xFFFBBF24)
        : const Color(0xFFD97706);

    return Semantics(
      label: label,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: backgroundColor,
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: borderColor, width: 1.2),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.local_fire_department_rounded,
              size: 18,
              color: flameColor,
            ),
            const SizedBox(width: 6),
            Flexible(
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: theme.textTheme.labelLarge?.copyWith(
                  color: textColor,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
