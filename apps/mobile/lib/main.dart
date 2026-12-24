import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:cloud_functions/cloud_functions.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:bloompath/core/app_router.dart';
import 'package:bloompath/core/app_theme.dart';
import 'package:bloompath/providers/theme_provider.dart';

const bool kUseMockAi = bool.fromEnvironment('USE_MOCK_AI');
const bool kUseFirebaseEmulator = bool.fromEnvironment('USE_FIREBASE_EMULATOR');

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  SharedPreferences? prefs;
  try {
    prefs = await SharedPreferences.getInstance();
  } catch (error) {
    debugPrint('BloomPath: SharedPreferences init skipped ($error).');
  }
  await _bootstrapFirebase();
  runApp(
    ProviderScope(
      overrides: [
        if (prefs != null) sharedPreferencesProvider.overrideWithValue(prefs),
      ],
      child: const BloomPathApp(),
    ),
  );
}

Future<void> _bootstrapFirebase() async {
  if (kUseMockAi) {
    debugPrint('BloomPath: USE_MOCK_AI=true, skipping live Firebase init.');
    return;
  }

  try {
    if (Firebase.apps.isEmpty) {
      await Firebase.initializeApp();
    }
  } catch (error) {
    debugPrint(
      'BloomPath: Firebase options not configured, continuing offline ($error).',
    );
    return;
  }

  if (kUseFirebaseEmulator) {
    final host = !kIsWeb && defaultTargetPlatform == TargetPlatform.android
        ? '10.0.2.2'
        : 'localhost';
    await FirebaseAuth.instance.useAuthEmulator(host, 9099);
    FirebaseFirestore.instance.useFirestoreEmulator(host, 8080);
    FirebaseFunctions.instance.useFunctionsEmulator(host, 5001);
    debugPrint('BloomPath: Connected to Firebase Local Emulators on $host.');
  }
}

class BloomPathApp extends ConsumerWidget {
  const BloomPathApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(appRouterProvider);
    final themeMode = ref.watch(themeModeProvider);

    return MaterialApp.router(
      title: 'BloomPath',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      darkTheme: AppTheme.dark,
      themeMode: themeMode,
      themeAnimationDuration: const Duration(milliseconds: 250),
      themeAnimationCurve: Curves.easeInOut,
      routerConfig: router,
    );
  }
}
