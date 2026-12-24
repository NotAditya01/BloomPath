import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:bloompath/main.dart';

void main() {
  testWidgets('5-tab shell renders and preserves state across tab switches', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const ProviderScope(child: BloomPathApp()));
    await tester.pumpAndSettle();

    expect(find.byType(NavigationBar), findsOneWidget);
    expect(find.text('Dashboard'), findsWidgets);
    expect(find.text('Explore'), findsOneWidget);
    expect(find.text('My Pathways'), findsOneWidget);
    expect(find.text('Progress'), findsOneWidget);
    expect(find.text('Profile'), findsOneWidget);

    await tester.tap(find.text('Tab state check-ins: 0'));
    await tester.pumpAndSettle();
    expect(find.text('Tab state check-ins: 1'), findsOneWidget);

    await tester.tap(find.text('Explore'));
    await tester.pumpAndSettle();
    expect(find.text('Tab state check-ins: 0'), findsOneWidget);

    await tester.tap(find.text('Dashboard').last);
    await tester.pumpAndSettle();
    expect(find.text('Tab state check-ins: 1'), findsOneWidget);
  });
}
