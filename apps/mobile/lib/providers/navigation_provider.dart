import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Tracks the currently selected index of the 5-tab bottom navigation bar.
class SelectedTabIndexNotifier extends Notifier<int> {
  @override
  int build() => 0;

  void setIndex(int index) {
    state = index;
  }
}

final selectedTabIndexProvider =
    NotifierProvider<SelectedTabIndexNotifier, int>(
      SelectedTabIndexNotifier.new,
    );
