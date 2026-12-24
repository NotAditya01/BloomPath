import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Optional pre-loaded [SharedPreferences] instance overridden in [main].
///
/// Pre-loading before `runApp` avoids a light/dark flicker on web refresh,
/// while defaulting to `null` keeps widget tests working without overrides.
final sharedPreferencesProvider = Provider<SharedPreferences?>((ref) => null);

/// Persists and exposes the active [ThemeMode] via [SharedPreferences].
class ThemeModeNotifier extends Notifier<ThemeMode> {
  static const String storageKey = 'bloompath_theme_mode';

  @override
  ThemeMode build() {
    final prefs = ref.watch(sharedPreferencesProvider);
    if (prefs != null) {
      return _decodeThemeMode(prefs.getString(storageKey));
    }
    return ThemeMode.system;
  }

  /// Sets [mode] immediately and saves it to [SharedPreferences].
  Future<void> setThemeMode(ThemeMode mode) async {
    state = mode;
    final prefs = await _resolvePrefs();
    await prefs?.setString(storageKey, mode.name);
  }

  /// Switches between light and dark mode based on [currentBrightness].
  Future<void> toggleTheme(Brightness currentBrightness) {
    final nextMode = currentBrightness == Brightness.dark
        ? ThemeMode.light
        : ThemeMode.dark;
    return setThemeMode(nextMode);
  }

  Future<SharedPreferences?> _resolvePrefs() async {
    final injected = ref.read(sharedPreferencesProvider);
    if (injected != null) return injected;
    try {
      return await SharedPreferences.getInstance();
    } catch (_) {
      return null;
    }
  }

  static ThemeMode _decodeThemeMode(String? raw) {
    switch (raw) {
      case 'light':
        return ThemeMode.light;
      case 'dark':
        return ThemeMode.dark;
      case 'system':
        return ThemeMode.system;
      default:
        return ThemeMode.system;
    }
  }
}

final themeModeProvider = NotifierProvider<ThemeModeNotifier, ThemeMode>(
  ThemeModeNotifier.new,
);
