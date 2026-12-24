import 'package:flutter/material.dart';

/// Typography scale built around BloomPath's Inter-inspired hierarchy.
class AppTypography {
  AppTypography._();

  static const String fontFamily = 'Inter';
  static const List<String> fontFamilyFallback = <String>[
    'Roboto',
    'sans-serif',
  ];

  static TextStyle _base({
    required double fontSize,
    required FontWeight fontWeight,
    required double height,
    double letterSpacing = 0,
  }) {
    return TextStyle(
      fontFamily: fontFamily,
      fontFamilyFallback: fontFamilyFallback,
      fontSize: fontSize,
      fontWeight: fontWeight,
      height: height,
      letterSpacing: letterSpacing,
    );
  }

  /// Returns a [TextTheme] whose colors adapt cleanly to [colorScheme].
  static TextTheme textTheme(ColorScheme colorScheme) {
    final base = TextTheme(
      displaySmall: _base(
        fontSize: 32,
        fontWeight: FontWeight.w700,
        height: 1.2,
        letterSpacing: -0.5,
      ),
      headlineLarge: _base(
        fontSize: 28,
        fontWeight: FontWeight.w700,
        height: 1.22,
        letterSpacing: -0.4,
      ),
      headlineMedium: _base(
        fontSize: 24,
        fontWeight: FontWeight.w700,
        height: 1.25,
        letterSpacing: -0.3,
      ),
      headlineSmall: _base(
        fontSize: 20,
        fontWeight: FontWeight.w600,
        height: 1.3,
        letterSpacing: -0.2,
      ),
      titleLarge: _base(
        fontSize: 18,
        fontWeight: FontWeight.w600,
        height: 1.33,
      ),
      titleMedium: _base(
        fontSize: 16,
        fontWeight: FontWeight.w600,
        height: 1.38,
      ),
      titleSmall: _base(fontSize: 14, fontWeight: FontWeight.w600, height: 1.4),
      bodyLarge: _base(fontSize: 16, fontWeight: FontWeight.w400, height: 1.5),
      bodyMedium: _base(fontSize: 14, fontWeight: FontWeight.w400, height: 1.5),
      bodySmall: _base(fontSize: 12, fontWeight: FontWeight.w400, height: 1.45),
      labelLarge: _base(
        fontSize: 14,
        fontWeight: FontWeight.w600,
        height: 1.35,
        letterSpacing: 0.1,
      ),
      labelMedium: _base(
        fontSize: 12,
        fontWeight: FontWeight.w500,
        height: 1.35,
        letterSpacing: 0.15,
      ),
      labelSmall: _base(
        fontSize: 11,
        fontWeight: FontWeight.w500,
        height: 1.3,
        letterSpacing: 0.2,
      ),
    );

    return base.apply(
      bodyColor: colorScheme.onSurface,
      displayColor: colorScheme.onSurface,
    );
  }
}
