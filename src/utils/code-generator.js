/**
 * DartNova Dynamic Flutter Code Generator
 * Generates valid, compilable Flutter Dart snippets & standalone apps.
 * Used server-side for protected source generation and client-side only for unlocked code actions.
 */

import { copyToClipboard } from './clipboard.js';

/**
 * Produce a valid Dart UpperCamelCase class identifier (never starts with a digit).
 */
export function toValidDartClassName(name, fallback = 'NovaMotionWidget') {
  const cleaned = String(name || '').replace(/[^a-zA-Z0-9]/g, '');
  if (!cleaned) return fallback;
  return /^[0-9]/.test(cleaned) ? `Nova${cleaned}` : cleaned;
}

/**
 * Format a color hex string (#RRGGBB, #RGB) into Dart Color: const Color(0xFFRRGGBB)
 */
export function formatDartColor(hex) {
  if (!hex || typeof hex !== 'string') return 'const Color(0xFFC5FF35)';
  let clean = hex.replace('#', '').toUpperCase();
  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('');
  }
  if (!/^[0-9A-F]{6}$/.test(clean) && !/^[0-9A-F]{8}$/.test(clean)) {
    return 'const Color(0xFFC5FF35)';
  }
  if (clean.length === 6) {
    clean = 'FF' + clean;
  }
  return `const Color(0x${clean})`;
}

/**
 * Update a Flutter snippet dynamically based on user-configured properties.
 */
export function generateDynamicSnippet(comp, props = {}) {
  if (!comp) return '';
  let snippet = comp.flutterSnippet || '';
  if (!snippet) return '';

  const activeProps = { ...comp.defaultProps, ...props };
  const controls = comp.controls || [];

  for (const ctrl of controls) {
    const val = activeProps[ctrl.prop];
    if (val === undefined) continue;

    const propName = ctrl.prop;

    if (ctrl.type === 'color') {
      const dartColor = formatDartColor(val);
      const colorRegex = new RegExp(`(${propName}\\s*:\\s*)(?:const\\s+)?Color\\([^)]+\\)`, 'g');
      snippet = snippet.replace(colorRegex, (_, prefix) => `${prefix}${dartColor}`);
    } else if (ctrl.prop === 'duration' || (ctrl.unit === 'ms' && ctrl.type === 'slider')) {
      const ms = Number.isFinite(Number(val)) ? Math.round(Number(val)) : 350;
      const dartDuration = `const Duration(milliseconds: ${ms})`;
      const durationRegex = new RegExp(`(${propName}\\s*:\\s*)(?:const\\s+)?Duration\\([^)]+\\)`, 'g');
      snippet = snippet.replace(durationRegex, (_, prefix) => `${prefix}${dartDuration}`);
    } else if (ctrl.type === 'text') {
      // Escape backslash, single quote, control chars, and `$` (stops Dart `${...}` interpolation injection)
      const escaped = String(val)
        .replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '')
        .slice(0, 120)
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/\$/g, '\\$');
      const exactRegex = new RegExp(`(${propName}\\s*:\\s*)'(?:\\\\.|[^'])*'`, 'g');
      if (exactRegex.test(snippet)) {
        snippet = snippet.replace(exactRegex, (_, prefix) => `${prefix}'${escaped}'`);
      } else {
        const fallbackRegex = new RegExp(`((?:text|label|title)\\s*:\\s*)'(?:\\\\.|[^'])*'`, 'g');
        snippet = snippet.replace(fallbackRegex, (_, prefix) => `${prefix}'${escaped}'`);
      }
    } else if (ctrl.type === 'slider') {
      const num = Number(val);
      if (Number.isFinite(num)) {
        const numRegex = new RegExp(`(${propName}\\s*:\\s*)[0-9.]+`, 'g');
        snippet = snippet.replace(numRegex, (_, prefix) => `${prefix}${num}`);
      }
    } else if (ctrl.type === 'toggle') {
      const boolRegex = new RegExp(`(${propName}\\s*:\\s*)(true|false)`, 'g');
      snippet = snippet.replace(boolRegex, (_, prefix) => `${prefix}${Boolean(val)}`);
    }
  }

  return snippet;
}

/**
 * Generate a standalone, compilable runnable Flutter app file.
 * Hoists all import directives (e.g. dart:math, dart:async) to file top and ensures valid Dart class names.
 */
export function generateStandaloneFlutterApp(comp, props = {}) {
  if (!comp) return '';
  const snippet = generateDynamicSnippet(comp, props).trim().replace(/;+$/, '');
  const rawFullCode = comp.flutterFullCode || '';

  if (rawFullCode.includes('void main()')) {
    return rawFullCode;
  }

  const importSet = new Set(["import 'package:flutter/material.dart';"]);
  const importRegex = /^import\s+['"][^'"]+['"];\s*$/gm;
  for (const m of rawFullCode.matchAll(importRegex)) {
    importSet.add(m[0].trim());
  }

  const cleanWidgetCode = rawFullCode.replace(importRegex, '').trim();
  const appClassName = `${toValidDartClassName(comp.name)}PreviewApp`;
  const safeName = String(comp.name || 'DartNova Widget').replace(/'/g, "\\'");

  // Keep dart:* imports before package:* imports per Dart style guide
  const sortedImports = Array.from(importSet).sort((a, b) => {
    const aDart = a.includes("'dart:") || a.includes('"dart:');
    const bDart = b.includes("'dart:") || b.includes('"dart:');
    if (aDart !== bDart) return aDart ? -1 : 1;
    return a.localeCompare(b);
  });

  return `${sortedImports.join('\n')}

void main() {
  runApp(const ${appClassName}());
}

class ${appClassName} extends StatelessWidget {
  const ${appClassName}({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: '${safeName} — DartNova Motion',
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF08090B),
      ),
      home: Scaffold(
        backgroundColor: const Color(0xFF08090B),
        appBar: AppBar(
          title: const Text('${safeName}'),
          backgroundColor: const Color(0xFF111318),
          elevation: 0,
        ),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: ${snippet.split('\n').map((line, idx) => (idx === 0 ? line : '            ' + line)).join('\n')},
          ),
        ),
      ),
    );
  }
}

// ============================================================================
// DartNova Pure Flutter Component Implementation (Zero Pub Dependencies)
// ============================================================================
${cleanWidgetCode}
`;
}

/**
 * Copy unlocked standalone Dart code and open official DartPad.
 */
export async function openCodeInDartPad(code) {
  if (!code) return { ok: false, copied: false, opened: false };
  const copied = await copyToClipboard(code);
  const dartPadUrl = 'https://dartpad.dev/?null_safety=true';
  const popup = typeof window !== 'undefined'
    ? window.open(dartPadUrl, '_blank', 'noopener,noreferrer')
    : null;
  return { ok: copied || Boolean(popup), copied, opened: Boolean(popup) };
}

/**
 * Download unlocked Dart code string directly as a .dart file.
 */
export function triggerDartDownload(fileName, code) {
  if (!code) return { success: false, fileName };
  const safeFileName = `${String(fileName || 'dartnova_widget').replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeFileName.endsWith('.dart') ? safeFileName : `${safeFileName}.dart`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  return { success: true, fileName: anchor.download };
}

// Backward-compatible wrappers (only operate when code is explicitly provided)
export async function openInDartPad(comp, props = {}) {
  const code = generateStandaloneFlutterApp(comp, props);
  return openCodeInDartPad(code);
}

export function downloadDartFile(comp, props = {}) {
  const code = generateStandaloneFlutterApp(comp, props);
  return triggerDartDownload(`${comp.id}.dart`, code);
}
