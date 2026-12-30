/**
 * Server-Only Protected Flutter Code Resolver
 * Generates validated, compilable Flutter code for all 468 DartNova components.
 * NEVER imported by frontend src/ modules.
 */

import { LIVE_FLUTTER_CODE, ROADMAP_METADATA } from './protected-catalog-data.js';
import {
  toValidDartClassName,
  generateDynamicSnippet,
  generateStandaloneFlutterApp
} from '../src/utils/code-generator.js';

function buildRoadmapFlutterSource(meta) {
  const wName = toValidDartClassName(meta.name);
  const safeName = String(meta.name || 'DartNova Widget').replace(/'/g, "\\'");
  const safeDesc = String(meta.description || '').replace(/\r?\n/g, ' ');

  const flutterSnippet = `${wName}(
  duration: const Duration(milliseconds: 350),
  accentColor: const Color(0xFFC5FF35),
  onAction: () {
    debugPrint('${safeName} triggered');
  },
)`;

  const flutterFullCode = `import 'package:flutter/material.dart';

/// DartNova: ${meta.name}
/// Category: ${meta.category}
/// ${safeDesc}
class ${wName} extends StatefulWidget {
  final Duration duration;
  final Color accentColor;
  final VoidCallback? onAction;

  const ${wName}({
    super.key,
    this.duration = const Duration(milliseconds: 350),
    this.accentColor = const Color(0xFFC5FF35),
    this.onAction,
  });

  @override
  State<${wName}> createState() => _${wName}State();
}

class _${wName}State extends State<${wName}> with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _animation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: widget.duration,
    );
    _animation = CurvedAnimation(
      parent: _controller,
      curve: Curves.easeOutCubic,
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _trigger() {
    if (_controller.isCompleted) {
      _controller.reverse();
    } else {
      _controller.forward();
    }
    widget.onAction?.call();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: _trigger,
      child: AnimatedBuilder(
        animation: _animation,
        builder: (context, child) {
          return Transform.scale(
            scale: 1.0 + 0.04 * _animation.value,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
              decoration: BoxDecoration(
                color: const Color(0xFF111318),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: widget.accentColor.withOpacity(0.3 + 0.7 * _animation.value),
                ),
                boxShadow: [
                  BoxShadow(
                    color: widget.accentColor.withOpacity(0.25 * _animation.value),
                    blurRadius: 16 * _animation.value,
                  ),
                ],
              ),
              child: Text(
                '${safeName}',
                style: const TextStyle(
                  color: Color(0xFFF5F7FA),
                  fontWeight: FontWeight.w600,
                  fontSize: 14,
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
`;

  return {
    ...meta,
    flutterSnippet,
    flutterFullCode
  };
}

export function getProtectedComponentRecord(id) {
  if (!id || typeof id !== 'string') return null;
  if (Object.prototype.hasOwnProperty.call(LIVE_FLUTTER_CODE, id)) {
    return LIVE_FLUTTER_CODE[id];
  }
  if (Object.prototype.hasOwnProperty.call(ROADMAP_METADATA, id)) {
    return buildRoadmapFlutterSource(ROADMAP_METADATA[id]);
  }
  return null;
}

export function getProtectedComponentCode(id, customProps = {}) {
  const record = getProtectedComponentRecord(id);
  if (!record) return null;

  const safeProps =
    customProps && typeof customProps === 'object' && !Array.isArray(customProps)
      ? customProps
      : {};

  const usageSnippet = generateDynamicSnippet(record, safeProps);
  const standaloneApp = generateStandaloneFlutterApp(record, safeProps);

  return {
    id: record.id,
    name: record.name,
    category: record.category,
    usageSnippet,
    standaloneApp,
    rawFullCode: record.flutterFullCode,
    params: record.params || [],
    notes: record.notes || ''
  };
}

export function getProtectedCatalogCount() {
  return Object.keys(LIVE_FLUTTER_CODE).length + Object.keys(ROADMAP_METADATA).length;
}

export function getAllProtectedIds() {
  return [...Object.keys(LIVE_FLUTTER_CODE), ...Object.keys(ROADMAP_METADATA)];
}
