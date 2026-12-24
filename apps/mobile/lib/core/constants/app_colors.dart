import 'package:flutter/material.dart';

/// Botanical palette and semantic color tokens for BloomPath.
class AppColors {
  AppColors._();

  // Brand palette (from design/thenix09/brand.md)
  static const Color emerald = Color(0xFF0F4C3A);
  static const Color emeraldHover = Color(0xFF16614B);
  static const Color teal = Color(0xFF14B8A6);
  static const Color tealSoft = Color(0xFF5EEAD4);
  static const Color cream = Color(0xFFF8FAF9);
  static const Color slate = Color(0xFF0F172A);
  static const Color slateSurface = Color(0xFF1E293B);

  // Light surfaces and neutrals
  static const Color lightCard = Color(0xFFFFFFFF);
  static const Color lightSurfaceVariant = Color(0xFFECF3F0);
  static const Color lightPrimaryContainer = Color(0xFFD5EDE4);
  static const Color lightSecondaryContainer = Color(0xFFCCFBF1);
  static const Color lightTextPrimary = Color(0xFF0F172A);
  static const Color lightTextSecondary = Color(0xFF475569);
  static const Color lightOutline = Color(0xFFCBD5E1);
  static const Color lightOutlineVariant = Color(0xFFDCE6E1);

  // Dark surfaces and neutrals
  static const Color darkSurfaceVariant = Color(0xFF273549);
  static const Color darkPrimaryContainer = Color(0xFF134E4A);
  static const Color darkSecondaryContainer = Color(0xFF113B30);
  static const Color darkTextPrimary = Color(0xFFF8FAF9);
  static const Color darkTextSecondary = Color(0xFF94A3B8);
  static const Color darkOutline = Color(0xFF475569);
  static const Color darkOutlineVariant = Color(0xFF334155);

  // Semantic colors
  static const Color success = Color(0xFF16A34A);
  static const Color successDark = Color(0xFF22C55E);
  static const Color successContainerLight = Color(0xFFDCFCE7);
  static const Color successContainerDark = Color(0xFF133326);

  static const Color warning = Color(0xFFD97706);
  static const Color warningDark = Color(0xFFFBBF24);
  static const Color warningContainerLight = Color(0xFFFEF3C7);
  static const Color warningContainerDark = Color(0xFF3A2811);

  static const Color error = Color(0xFFDC2626);
  static const Color errorDark = Color(0xFFF87171);
  static const Color errorContainerLight = Color(0xFFFEE2E2);
  static const Color errorContainerDark = Color(0xFF3D1A1D);
}
