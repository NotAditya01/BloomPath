import 'package:flutter/material.dart';

class FeaturePlaceholderPage extends StatefulWidget {
  const FeaturePlaceholderPage({
    super.key,
    required this.title,
    required this.subtitle,
    required this.icon,
  });

  final String title;
  final String subtitle;
  final IconData icon;

  @override
  State<FeaturePlaceholderPage> createState() => _FeaturePlaceholderPageState();
}

class _FeaturePlaceholderPageState extends State<FeaturePlaceholderPage> {
  int _checkIns = 0;

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final textTheme = Theme.of(context).textTheme;

    return Scaffold(
      appBar: AppBar(title: Text(widget.title)),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(widget.icon, size: 56, color: colorScheme.primary),
              const SizedBox(height: 16),
              Text(
                widget.title,
                style: textTheme.headlineSmall,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              Text(
                widget.subtitle,
                style: textTheme.bodyMedium?.copyWith(
                  color: colorScheme.onSurfaceVariant,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              FilledButton.tonalIcon(
                onPressed: () => setState(() => _checkIns++),
                icon: const Icon(Icons.check_circle_outline),
                label: Text('Tab state check-ins: $_checkIns'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
