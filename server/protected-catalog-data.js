/**
 * Server-Only Protected Flutter/Dart Source Code Catalog
 * NEVER import this file from frontend src/ modules.
 * Protected by server-side JWT authorization on /api/components/:id/code and /download.
 */

export const LIVE_FLUTTER_CODE = {
  "pop-button": {
    "id": "pop-button",
    "name": "Pop Button",
    "category": "buttons",
    "description": "Spring-like responsive button with bouncy scale press feedback and dynamic glow aura.",
    "defaultProps": {
      "label": "Explore Motion",
      "scaleHover": 1.08,
      "scaleActive": 0.92,
      "duration": 250,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "text",
        "label": "Button Text",
        "prop": "label"
      },
      {
        "type": "slider",
        "label": "Hover Scale",
        "prop": "scaleHover",
        "min": 1,
        "max": 1.3,
        "step": 0.02
      },
      {
        "type": "slider",
        "label": "Press Scale",
        "prop": "scaleActive",
        "min": 0.8,
        "max": 0.98,
        "step": 0.02
      },
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 600,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "text",
        "type": "String",
        "defaultVal": "'Explore Motion'",
        "description": "Button text label"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "Color(0xFFC5FF35)",
        "description": "Primary button background color"
      },
      {
        "name": "scaleHover",
        "type": "double",
        "defaultVal": "1.08",
        "description": "Scale factor on pointer hover"
      },
      {
        "name": "scaleActive",
        "type": "double",
        "defaultVal": "0.92",
        "description": "Scale factor while pressed"
      },
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "250ms",
        "description": "Animation transition duration"
      }
    ],
    "notes": "Uses SingleTickerProviderStateMixin with Tween and CurvedAnimation for springy physics.",
    "flutterSnippet": "NovaPopButton(\n  text: 'Explore Motion',\n  accentColor: const Color(0xFFC5FF35),\n  onPressed: () {\n    print('Pop button tapped!');\n  },\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass NovaPopButton extends StatefulWidget {\n  final String text;\n  final VoidCallback? onPressed;\n  final Color accentColor;\n  final double scaleHover;\n  final double scaleActive;\n  final Duration duration;\n\n  const NovaPopButton({\n    super.key,\n    required this.text,\n    this.onPressed,\n    this.accentColor = const Color(0xFFC5FF35),\n    this.scaleHover = 1.08,\n    this.scaleActive = 0.92,\n    this.duration = const Duration(milliseconds: 250),\n  });\n\n  @override\n  State<NovaPopButton> createState() => _NovaPopButtonState();\n}\n\nclass _NovaPopButtonState extends State<NovaPopButton> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n  late Animation<double> _scaleAnimation;\n  bool _isHovered = false;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(\n      vsync: this,\n      duration: widget.duration,\n      lowerBound: 0.0,\n      upperBound: 1.0,\n    );\n    _scaleAnimation = Tween<double>(\n      begin: 1.0,\n      end: widget.scaleActive,\n    ).animate(CurvedAnimation(\n      parent: _controller,\n      curve: Curves.easeOutBack,\n    ));\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return MouseRegion(\n      onEnter: (_) => setState(() => _isHovered = true),\n      onExit: (_) => setState(() => _isHovered = false),\n      child: GestureDetector(\n        onTapDown: (_) => _controller.forward(),\n        onTapUp: (_) {\n          _controller.reverse();\n          widget.onPressed?.call();\n        },\n        onTapCancel: () => _controller.reverse(),\n        child: AnimatedBuilder(\n          animation: _controller,\n          builder: (context, child) {\n            final hoverScale = _isHovered ? widget.scaleHover : 1.0;\n            return Transform.scale(\n              scale: _scaleAnimation.value * hoverScale,\n              child: Container(\n                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),\n                decoration: BoxDecoration(\n                  color: widget.accentColor,\n                  borderRadius: BorderRadius.circular(10),\n                  boxShadow: [\n                    BoxShadow(\n                      color: widget.accentColor.withOpacity(_isHovered ? 0.45 : 0.25),\n                      blurRadius: _isHovered ? 24 : 12,\n                      offset: const Offset(0, 4),\n                    ),\n                  ],\n                ),\n                child: Row(\n                  mainAxisSize: MainAxisSize.min,\n                  children: [\n                    Text(\n                      widget.text,\n                      style: const TextStyle(\n                        color: Color(0xFF080808),\n                        fontSize: 16,\n                        fontWeight: FontWeight.bold,\n                      ),\n                    ),\n                    const SizedBox(width: 8),\n                    const Icon(Icons.arrow_forward, color: Color(0xFF080808), size: 18),\n                  ],\n                ),\n              ),\n            );\n          },\n        ),\n      ),\n    );\n  }\n}"
  },
  "radial-glow-button": {
    "id": "radial-glow-button",
    "name": "Radial Glow Button",
    "category": "buttons",
    "description": "Dynamic button that tracks pointer coordinates to cast a high-precision radial gradient spotlight across its surface.",
    "defaultProps": {
      "label": "Radial Glow",
      "glowSize": 140,
      "glowColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "text",
        "label": "Button Label",
        "prop": "label"
      },
      {
        "type": "slider",
        "label": "Glow Radius",
        "prop": "glowSize",
        "min": 80,
        "max": 240,
        "step": 10,
        "unit": "px"
      },
      {
        "type": "color",
        "label": "Glow Color",
        "prop": "glowColor"
      }
    ],
    "params": [
      {
        "name": "text",
        "type": "String",
        "defaultVal": "'Radial Glow'",
        "description": "Button label"
      },
      {
        "name": "glowColor",
        "type": "Color",
        "defaultVal": "Color(0xFFC5FF35)",
        "description": "Color of radial glow bloom"
      },
      {
        "name": "glowRadius",
        "type": "double",
        "defaultVal": "140.0",
        "description": "Radius of spotlight falloff"
      }
    ],
    "notes": "Implements MouseRegion combined with CustomPainter to render hardware-accelerated radial shader in Flutter.",
    "flutterSnippet": "RadialGlowButton(\n  text: 'Radial Glow',\n  glowColor: const Color(0xFFC5FF35),\n  glowRadius: 140.0,\n  onPressed: () {},\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass RadialGlowButton extends StatefulWidget {\n  final String text;\n  final VoidCallback? onPressed;\n  final Color glowColor;\n  final double glowRadius;\n\n  const RadialGlowButton({\n    super.key,\n    required this.text,\n    this.onPressed,\n    this.glowColor = const Color(0xFFC5FF35),\n    this.glowRadius = 140.0,\n  });\n\n  @override\n  State<RadialGlowButton> createState() => _RadialGlowButtonState();\n}\n\nclass _RadialGlowButtonState extends State<RadialGlowButton> {\n  Offset? _pointerPosition;\n  bool _isHovered = false;\n\n  @override\n  Widget build(BuildContext context) {\n    return MouseRegion(\n      onEnter: (e) => setState(() {\n        _isHovered = true;\n        _pointerPosition = e.localPosition;\n      }),\n      onHover: (e) => setState(() => _pointerPosition = e.localPosition),\n      onExit: (_) => setState(() {\n        _isHovered = false;\n        _pointerPosition = null;\n      }),\n      child: GestureDetector(\n        onTap: widget.onPressed,\n        child: CustomPaint(\n          painter: _isHovered && _pointerPosition != null\n              ? _RadialGlowPainter(\n                  pointerOffset: _pointerPosition!,\n                  glowColor: widget.glowColor,\n                  radius: widget.glowRadius,\n                )\n              : null,\n          child: Container(\n            padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 14),\n            decoration: BoxDecoration(\n              color: const Color(0xFF121212),\n              borderRadius: BorderRadius.circular(10),\n              border: Border.all(\n                color: _isHovered ? widget.glowColor.withOpacity(0.5) : const Color(0xFF292929),\n              ),\n            ),\n            child: Text(\n              widget.text,\n              style: const TextStyle(\n                color: Colors.white,\n                fontSize: 15,\n                fontWeight: FontWeight.w600,\n              ),\n            ),\n          ),\n        ),\n      ),\n    );\n  }\n}\n\nclass _RadialGlowPainter extends CustomPainter {\n  final Offset pointerOffset;\n  final Color glowColor;\n  final double radius;\n\n  _RadialGlowPainter({\n    required this.pointerOffset,\n    required this.glowColor,\n    required this.radius,\n  });\n\n  @override\n  void paint(Canvas canvas, Size size) {\n    final rect = Offset.zero & size;\n    final rrect = RRect.fromRectAndRadius(rect, const Radius.circular(10));\n    canvas.clipRRect(rrect);\n\n    final paint = Paint()\n      ..shader = RadialGradient(\n        center: Alignment(\n          (pointerOffset.dx / size.width) * 2 - 1,\n          (pointerOffset.dy / size.height) * 2 - 1,\n        ),\n        radius: radius / size.width,\n        colors: [\n          glowColor.withOpacity(0.35),\n          Colors.transparent,\n        ],\n      ).createShader(rect);\n\n    canvas.drawRRect(rrect, paint);\n  }\n\n  @override\n  bool shouldRepaint(covariant _RadialGlowPainter oldDelegate) =>\n      oldDelegate.pointerOffset != pointerOffset;\n}"
  },
  "corner-button": {
    "id": "corner-button",
    "name": "Corner Button",
    "category": "buttons",
    "description": "Chiseled 45-degree polygon corner button with glowing status accent dot and high-tech border feedback.",
    "defaultProps": {
      "label": "INITIALIZE",
      "accentColor": "#C5FF35",
      "cutSize": 10
    },
    "controls": [
      {
        "type": "text",
        "label": "Button Text",
        "prop": "label"
      },
      {
        "type": "slider",
        "label": "Corner Notch (px)",
        "prop": "cutSize",
        "min": 4,
        "max": 20,
        "step": 2,
        "unit": "px"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "label",
        "type": "String",
        "defaultVal": "'INITIALIZE'",
        "description": "Button text"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "Color(0xFFC5FF35)",
        "description": "Accent border & text tint"
      },
      {
        "name": "notchSize",
        "type": "double",
        "defaultVal": "10.0",
        "description": "Bevel chamfer cut size"
      }
    ],
    "notes": "Uses Flutter CustomPainter Path with lineTo polygon clipping for sharp sci-fi geometry.",
    "flutterSnippet": "CornerButton(\n  label: 'INITIALIZE',\n  accentColor: const Color(0xFFC5FF35),\n  notchSize: 10.0,\n  onPressed: () {},\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass CornerButton extends StatefulWidget {\n  final String label;\n  final VoidCallback? onPressed;\n  final Color accentColor;\n  final double notchSize;\n\n  const CornerButton({\n    super.key,\n    required this.label,\n    this.onPressed,\n    this.accentColor = const Color(0xFFC5FF35),\n    this.notchSize = 10.0,\n  });\n\n  @override\n  State<CornerButton> createState() => _CornerButtonState();\n}\n\nclass _CornerButtonState extends State<CornerButton> {\n  bool _isHovered = false;\n\n  @override\n  Widget build(BuildContext context) {\n    return MouseRegion(\n      onEnter: (_) => setState(() => _isHovered = true),\n      onExit: (_) => setState(() => _isHovered = false),\n      child: GestureDetector(\n        onTap: widget.onPressed,\n        child: CustomPaint(\n          painter: _BeveledBorderPainter(\n            notch: widget.notchSize,\n            borderColor: _isHovered ? widget.accentColor : const Color(0xFF383838),\n            fillColor: _isHovered ? const Color(0xFF222222) : const Color(0xFF111111),\n          ),\n          child: Container(\n            padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 14),\n            child: Text(\n              widget.label,\n              style: TextStyle(\n                color: _isHovered ? Colors.white : widget.accentColor,\n                fontFamily: 'monospace',\n                fontSize: 14,\n                fontWeight: FontWeight.bold,\n                letterSpacing: 1.5,\n              ),\n            ),\n          ),\n        ),\n      ),\n    );\n  }\n}\n\nclass _BeveledBorderPainter extends CustomPainter {\n  final double notch;\n  final Color borderColor;\n  final Color fillColor;\n\n  _BeveledBorderPainter({\n    required this.notch,\n    required this.borderColor,\n    required this.fillColor,\n  });\n\n  @override\n  void paint(Canvas canvas, Size size) {\n    final path = Path()\n      ..moveTo(notch, 0)\n      ..lineTo(size.width, 0)\n      ..lineTo(size.width, size.height - notch)\n      ..lineTo(size.width - notch, size.height)\n      ..lineTo(0, size.height)\n      ..lineTo(0, notch)\n      ..close();\n\n    final fillPaint = Paint()\n      ..color = fillColor\n      ..style = PaintingStyle.fill;\n    canvas.drawPath(path, fillPaint);\n\n    final borderPaint = Paint()\n      ..color = borderColor\n      ..strokeWidth = 1.5\n      ..style = PaintingStyle.stroke;\n    canvas.drawPath(path, borderPaint);\n\n    // Corner indicator\n    final cornerPaint = Paint()..color = borderColor;\n    canvas.drawCircle(Offset(size.width - 4, 4), 2.5, cornerPaint);\n  }\n\n  @override\n  bool shouldRepaint(covariant _BeveledBorderPainter oldDelegate) =>\n      oldDelegate.borderColor != borderColor || oldDelegate.fillColor != fillColor;\n}"
  },
  "magnetic-button": {
    "id": "magnetic-button",
    "name": "Magnetic Button",
    "category": "buttons",
    "description": "Calculates cursor proximity and attracts the button toward the pointer like a magnetic field.",
    "defaultProps": {
      "label": "Pull Me",
      "attraction": 0.35,
      "radius": 90
    },
    "controls": [
      {
        "type": "text",
        "label": "Label",
        "prop": "label"
      },
      {
        "type": "slider",
        "label": "Magnet Strength",
        "prop": "attraction",
        "min": 0.1,
        "max": 0.7,
        "step": 0.05
      },
      {
        "type": "slider",
        "label": "Button Size",
        "prop": "radius",
        "min": 70,
        "max": 130,
        "step": 5,
        "unit": "px"
      }
    ],
    "params": [
      {
        "name": "text",
        "type": "String",
        "defaultVal": "'Pull Me'",
        "description": "Centered button text"
      },
      {
        "name": "strength",
        "type": "double",
        "defaultVal": "0.35",
        "description": "Magnetic attraction sensitivity"
      },
      {
        "name": "size",
        "type": "double",
        "defaultVal": "90.0",
        "description": "Diameter of circular button"
      }
    ],
    "notes": "Calculates delta relative to RenderBox center and translates container with spring smoothing.",
    "flutterSnippet": "MagneticButton(\n  text: 'Pull Me',\n  strength: 0.35,\n  size: 90.0,\n  onTap: () {},\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass MagneticButton extends StatefulWidget {\n  final String text;\n  final VoidCallback? onTap;\n  final double strength;\n  final double size;\n\n  const MagneticButton({\n    super.key,\n    required this.text,\n    this.onTap,\n    this.strength = 0.35,\n    this.size = 90.0,\n  });\n\n  @override\n  State<MagneticButton> createState() => _MagneticButtonState();\n}\n\nclass _MagneticButtonState extends State<MagneticButton> {\n  Offset _offset = Offset.zero;\n\n  @override\n  Widget build(BuildContext context) {\n    return MouseRegion(\n      onHover: (e) {\n        final renderBox = context.findRenderObject() as RenderBox?;\n        if (renderBox != null) {\n          final center = renderBox.size.center(Offset.zero);\n          final local = e.localPosition;\n          setState(() {\n            _offset = Offset(\n              (local.dx - center.dx) * widget.strength,\n              (local.dy - center.dy) * widget.strength,\n            );\n          });\n        }\n      },\n      onExit: (_) => setState(() => _offset = Offset.zero),\n      child: GestureDetector(\n        onTap: widget.onTap,\n        child: AnimatedContainer(\n          duration: const Duration(milliseconds: 150),\n          curve: Curves.easeOutQuad,\n          transform: Matrix4.translationValues(_offset.dx, _offset.dy, 0),\n          width: widget.size,\n          height: widget.size,\n          decoration: BoxDecoration(\n            shape: BoxShape.circle,\n            color: const Color(0xFF111111),\n            border: Border.all(color: const Color(0xFFC5FF35), width: 1.5),\n            boxShadow: [\n              BoxShadow(\n                color: const Color(0xFFC5FF35).withOpacity(0.2),\n                blurRadius: 20,\n              ),\n            ],\n          ),\n          child: Center(\n            child: Text(\n              widget.text,\n              style: const TextStyle(\n                color: Color(0xFFC5FF35),\n                fontWeight: FontWeight.bold,\n                fontSize: 13,\n              ),\n            ),\n          ),\n        ),\n      ),\n    );\n  }\n}"
  },
  "typing-text": {
    "id": "typing-text",
    "name": "Typing Text",
    "category": "text",
    "description": "Realistic typewriter character-by-character text reveal with blinking neon cursor and restart trigger.",
    "defaultProps": {
      "text": "Build modern Flutter apps at hyperspeed.",
      "speed": 45
    },
    "controls": [
      {
        "type": "text",
        "label": "Message",
        "prop": "text"
      },
      {
        "type": "slider",
        "label": "Speed (ms)",
        "prop": "speed",
        "min": 20,
        "max": 120,
        "step": 5,
        "unit": "ms"
      }
    ],
    "params": [
      {
        "name": "text",
        "type": "String",
        "defaultVal": "'...'",
        "description": "String to type out"
      },
      {
        "name": "speed",
        "type": "Duration",
        "defaultVal": "45ms",
        "description": "Delay per character"
      },
      {
        "name": "cursorColor",
        "type": "Color",
        "defaultVal": "Color(0xFFC5FF35)",
        "description": "Blinking cursor tint"
      }
    ],
    "notes": "Uses Timer.periodic for character appending alongside an AnimationController repeating blink cycle.",
    "flutterSnippet": "TypingText(\n  text: 'Build modern Flutter apps at hyperspeed.',\n  speed: const Duration(milliseconds: 45),\n  cursorColor: const Color(0xFFC5FF35),\n)",
    "flutterFullCode": "import 'dart:async';\nimport 'package:flutter/material.dart';\n\nclass TypingText extends StatefulWidget {\n  final String text;\n  final Duration speed;\n  final Color cursorColor;\n  final TextStyle? style;\n\n  const TypingText({\n    super.key,\n    required this.text,\n    this.speed = const Duration(milliseconds: 45),\n    this.cursorColor = const Color(0xFFC5FF35),\n    this.style,\n  });\n\n  @override\n  State<TypingText> createState() => _TypingTextState();\n}\n\nclass _TypingTextState extends State<TypingText> {\n  String _displayedText = '';\n  Timer? _timer;\n  int _charIndex = 0;\n\n  @override\n  void initState() {\n    super.initState();\n    _startTyping();\n  }\n\n  @override\n  void didUpdateWidget(covariant TypingText oldWidget) {\n    super.didUpdateWidget(oldWidget);\n    if (oldWidget.text != widget.text || oldWidget.speed != widget.speed) {\n      _startTyping();\n    }\n  }\n\n  void _startTyping() {\n    _timer?.cancel();\n    _displayedText = '';\n    _charIndex = 0;\n    _timer = Timer.periodic(widget.speed, (timer) {\n      if (_charIndex < widget.text.length) {\n        setState(() {\n          _displayedText += widget.text[_charIndex];\n          _charIndex++;\n        });\n      } else {\n        timer.cancel();\n      }\n    });\n  }\n\n  @override\n  void dispose() {\n    _timer?.cancel();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    final textStyle = widget.style ??\n        const TextStyle(\n          color: Colors.white,\n          fontSize: 24,\n          fontWeight: FontWeight.bold,\n          fontFamily: 'monospace',\n        );\n\n    return Row(\n      mainAxisSize: MainAxisSize.min,\n      children: [\n        Text(_displayedText, style: textStyle),\n        _BlinkingCursor(color: widget.cursorColor),\n      ],\n    );\n  }\n}\n\nclass _BlinkingCursor extends StatefulWidget {\n  final Color color;\n  const _BlinkingCursor({required this.color});\n\n  @override\n  State<_BlinkingCursor> createState() => _BlinkingCursorState();\n}\n\nclass _BlinkingCursorState extends State<_BlinkingCursor> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(\n      vsync: this,\n      duration: const Duration(milliseconds: 500),\n    )..repeat(reverse: true);\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return FadeTransition(\n      opacity: _controller,\n      child: Container(\n        width: 3,\n        height: 28,\n        margin: const EdgeInsets.only(left: 4),\n        color: widget.color,\n      ),\n    );\n  }\n}"
  },
  "text-reveal": {
    "id": "text-reveal",
    "name": "Text Reveal",
    "category": "text",
    "description": "Editorial slide-up reveal with geometric bounding mask and smooth cubic-bezier easing.",
    "defaultProps": {
      "headline": "Next-Gen Motion",
      "duration": 800
    },
    "controls": [
      {
        "type": "text",
        "label": "Headline",
        "prop": "headline"
      },
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 300,
        "max": 1500,
        "step": 100,
        "unit": "ms"
      }
    ],
    "params": [
      {
        "name": "text",
        "type": "String",
        "defaultVal": "'Next-Gen Motion'",
        "description": "Content to reveal"
      },
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "800ms",
        "description": "Transition speed"
      }
    ],
    "notes": "Combines ClipRect with SlideTransition to ensure text stays completely clipped until translated into view.",
    "flutterSnippet": "TextReveal(\n  text: 'Next-Gen Motion',\n  duration: const Duration(milliseconds: 800),\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass TextReveal extends StatefulWidget {\n  final String text;\n  final Duration duration;\n  final TextStyle? style;\n\n  const TextReveal({\n    super.key,\n    required this.text,\n    this.duration = const Duration(milliseconds: 800),\n    this.style,\n  });\n\n  @override\n  State<TextReveal> createState() => _TextRevealState();\n}\n\nclass _TextRevealState extends State<TextReveal> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n  late Animation<Offset> _offsetAnimation;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(vsync: this, duration: widget.duration);\n    _offsetAnimation = Tween<Offset>(\n      begin: const Offset(0.0, 1.2),\n      end: Offset.zero,\n    ).animate(CurvedAnimation(\n      parent: _controller,\n      curve: const Cubic(0.16, 1.0, 0.3, 1.0),\n    ));\n\n    _controller.forward();\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return ClipRect(\n      child: SlideTransition(\n        position: _offsetAnimation,\n        child: Text(\n          widget.text,\n          style: widget.style ??\n              const TextStyle(\n                fontSize: 36,\n                fontWeight: FontWeight.w800,\n                color: Colors.white,\n              ),\n        ),\n      ),\n    );\n  }\n}"
  },
  "staggered-text": {
    "id": "staggered-text",
    "name": "Staggered Text",
    "category": "text",
    "description": "Sequentially animates words into view with staggered index delays and springy overshoot.",
    "defaultProps": {
      "phrase": "Fluid expressive delightful interfaces for Flutter",
      "staggerDelay": 60
    },
    "controls": [
      {
        "type": "text",
        "label": "Sentence",
        "prop": "phrase"
      },
      {
        "type": "slider",
        "label": "Delay Step (ms)",
        "prop": "staggerDelay",
        "min": 30,
        "max": 150,
        "step": 10,
        "unit": "ms"
      }
    ],
    "params": [
      {
        "name": "text",
        "type": "String",
        "defaultVal": "'...'",
        "description": "String split by whitespace"
      },
      {
        "name": "staggerDelay",
        "type": "Duration",
        "defaultVal": "60ms",
        "description": "Offset delay between each word"
      }
    ],
    "notes": "Constructs staggered AnimationControllers inside Wrap widget with easeOutBack curves.",
    "flutterSnippet": "StaggeredText(\n  text: 'Fluid expressive delightful interfaces for Flutter',\n  staggerDelay: const Duration(milliseconds: 60),\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass StaggeredText extends StatefulWidget {\n  final String text;\n  final Duration staggerDelay;\n  final TextStyle? style;\n\n  const StaggeredText({\n    super.key,\n    required this.text,\n    this.staggerDelay = const Duration(milliseconds: 60),\n    this.style,\n  });\n\n  @override\n  State<StaggeredText> createState() => _StaggeredTextState();\n}\n\nclass _StaggeredTextState extends State<StaggeredText> with TickerProviderStateMixin {\n  late List<AnimationController> _controllers;\n  late List<Animation<double>> _fadeAnimations;\n  late List<Animation<Offset>> _slideAnimations;\n  late List<String> _words;\n\n  @override\n  void initState() {\n    super.initState();\n    _initAnimations();\n  }\n\n  void _initAnimations() {\n    _words = widget.text.split(' ');\n    _controllers = List.generate(\n      _words.length,\n      (index) => AnimationController(\n        vsync: this,\n        duration: const Duration(milliseconds: 450),\n      ),\n    );\n\n    _fadeAnimations = _controllers\n        .map((c) => Tween<double>(begin: 0.0, end: 1.0).animate(c))\n        .toList();\n\n    _slideAnimations = _controllers\n        .map((c) => Tween<Offset>(\n              begin: const Offset(0, 0.4),\n              end: Offset.zero,\n            ).animate(CurvedAnimation(parent: c, curve: Curves.easeOutBack)))\n        .toList();\n\n    for (int i = 0; i < _controllers.length; i++) {\n      Future.delayed(widget.staggerDelay * i, () {\n        if (mounted) _controllers[i].forward();\n      });\n    }\n  }\n\n  @override\n  void dispose() {\n    for (final c in _controllers) {\n      c.dispose();\n    }\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return Wrap(\n      spacing: 8.0,\n      runSpacing: 4.0,\n      children: List.generate(_words.length, (index) {\n        return FadeTransition(\n          opacity: _fadeAnimations[index],\n          child: SlideTransition(\n            position: _slideAnimations[index],\n            child: Text(\n              _words[index],\n              style: widget.style ??\n                  const TextStyle(\n                    color: Colors.white,\n                    fontSize: 24,\n                    fontWeight: FontWeight.bold,\n                  ),\n            ),\n          ),\n        );\n      }),\n    );\n  }\n}"
  },
  "cursor-card": {
    "id": "cursor-card",
    "name": "Cursor Card",
    "category": "cards",
    "description": "3D perspective card tilting with pointer tracking and real-time glossy specular light reflection.",
    "defaultProps": {
      "title": "Vengeance UI Pro",
      "subtitle": "FLUTTER MOTION KIT",
      "maxTilt": 15
    },
    "controls": [
      {
        "type": "text",
        "label": "Card Title",
        "prop": "title"
      },
      {
        "type": "text",
        "label": "Subtitle",
        "prop": "subtitle"
      },
      {
        "type": "slider",
        "label": "Max Tilt Angle",
        "prop": "maxTilt",
        "min": 5,
        "max": 30,
        "step": 1,
        "unit": "deg"
      }
    ],
    "params": [
      {
        "name": "title",
        "type": "String",
        "defaultVal": "'Vengeance UI Pro'",
        "description": "Main heading text"
      },
      {
        "name": "subtitle",
        "type": "String",
        "defaultVal": "'FLUTTER MOTION KIT'",
        "description": "Subheading badge"
      },
      {
        "name": "maxTilt",
        "type": "double",
        "defaultVal": "15.0",
        "description": "Maximum angular tilt in degrees"
      }
    ],
    "notes": "Sets Matrix4 entry(3, 2, 0.001) for real 3D perspective projection on pointer hover.",
    "flutterSnippet": "Cursor3DCard(\n  title: 'Vengeance UI Pro',\n  subtitle: 'FLUTTER MOTION KIT',\n  maxTilt: 15.0,\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass Cursor3DCard extends StatefulWidget {\n  final String title;\n  final String subtitle;\n  final double maxTilt;\n\n  const Cursor3DCard({\n    super.key,\n    required this.title,\n    required this.subtitle,\n    this.maxTilt = 15.0,\n  });\n\n  @override\n  State<Cursor3DCard> createState() => _Cursor3DCardState();\n}\n\nclass _Cursor3DCardState extends State<Cursor3DCard> {\n  double _rotateX = 0;\n  double _rotateY = 0;\n  Offset _pointer = const Offset(0.5, 0.5);\n\n  @override\n  Widget build(BuildContext context) {\n    return MouseRegion(\n      onHover: (e) {\n        final box = context.findRenderObject() as RenderBox?;\n        if (box != null) {\n          final size = box.size;\n          final local = e.localPosition;\n          final px = (local.dx / size.width).clamp(0.0, 1.0);\n          final py = (local.dy / size.height).clamp(0.0, 1.0);\n\n          setState(() {\n            _pointer = Offset(px, py);\n            _rotateX = (py - 0.5) * -widget.maxTilt * (3.14159 / 180);\n            _rotateY = (px - 0.5) * widget.maxTilt * (3.14159 / 180);\n          });\n        }\n      },\n      onExit: (_) {\n        setState(() {\n          _rotateX = 0;\n          _rotateY = 0;\n          _pointer = const Offset(0.5, 0.5);\n        });\n      },\n      child: Transform(\n        alignment: FractionalOffset.center,\n        transform: Matrix4.identity()\n          ..setEntry(3, 2, 0.001) // 3D Perspective\n          ..rotateX(_rotateX)\n          ..rotateY(_rotateY),\n        child: Container(\n          width: 300,\n          height: 200,\n          padding: const EdgeInsets.all(24),\n          decoration: BoxDecoration(\n            gradient: const LinearGradient(\n              colors: [Color(0xFF181818), Color(0xFF101010)],\n              begin: Alignment.topLeft,\n              end: Alignment.bottomRight,\n            ),\n            borderRadius: BorderRadius.circular(16),\n            border: Border.all(color: const Color(0xFF292929)),\n            boxShadow: [\n              BoxShadow(\n                color: Colors.black.withOpacity(0.6),\n                blurRadius: 20,\n                offset: const Offset(0, 10),\n              ),\n            ],\n          ),\n          child: Column(\n            crossAxisAlignment: CrossAxisAlignment.start,\n            mainAxisAlignment: MainAxisAlignment.end,\n            children: [\n              const Spacer(),\n              Text(\n                widget.title,\n                style: const TextStyle(\n                  color: Colors.white,\n                  fontSize: 20,\n                  fontWeight: FontWeight.bold,\n                ),\n              ),\n              const SizedBox(height: 4),\n              Text(\n                widget.subtitle,\n                style: const TextStyle(\n                  color: Color(0xFF38DDF8),\n                  fontSize: 12,\n                  letterSpacing: 1.2,\n                  fontWeight: FontWeight.w600,\n                ),\n              ),\n            ],\n          ),\n        ),\n      ),\n    );\n  }\n}"
  },
  "image-trail": {
    "id": "image-trail",
    "name": "Image Trail",
    "category": "experiments",
    "description": "Renders dynamic thumbnail stamps along pointer motion path with organic rotational drift.",
    "defaultProps": {
      "trailDistance": 35
    },
    "controls": [
      {
        "type": "slider",
        "label": "Trail Spacing (px)",
        "prop": "trailDistance",
        "min": 20,
        "max": 80,
        "step": 5,
        "unit": "px"
      }
    ],
    "params": [
      {
        "name": "spacing",
        "type": "double",
        "defaultVal": "35.0",
        "description": "Pixel distance between spawned trail stamps"
      }
    ],
    "notes": "Listens to pointer movement distance and uses delayed particle purge for seamless performance.",
    "flutterSnippet": "ImageTrailCanvas(\n  spacing: 35.0,\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass ImageTrailCanvas extends StatefulWidget {\n  final double spacing;\n\n  const ImageTrailCanvas({\n    super.key,\n    this.spacing = 35.0,\n  });\n\n  @override\n  State<ImageTrailCanvas> createState() => _ImageTrailCanvasState();\n}\n\nclass _TrailParticle {\n  final Offset position;\n  final double rotation;\n  final Color color;\n  final DateTime createdAt;\n\n  _TrailParticle({\n    required this.position,\n    required this.rotation,\n    required this.color,\n  }) : createdAt = DateTime.now();\n}\n\nclass _ImageTrailCanvasState extends State<ImageTrailCanvas> {\n  final List<_TrailParticle> _particles = [];\n  Offset _lastPosition = Offset.zero;\n\n  final List<Color> _palette = const [\n    Color(0xFFC5FF35),\n    Color(0xFF38DDF8),\n    Color(0xFFA78BFA),\n    Color(0xFFF59E0B),\n  ];\n  int _colorIndex = 0;\n\n  void _onHover(PointerEvent details) {\n    final current = details.localPosition;\n    if ((current - _lastPosition).distance > widget.spacing) {\n      _lastPosition = current;\n      setState(() {\n        _particles.add(_TrailParticle(\n          position: current,\n          rotation: (_particles.length % 2 == 0 ? 1 : -1) * 0.15,\n          color: _palette[_colorIndex % _palette.length],\n        ));\n        _colorIndex++;\n      });\n\n      Future.delayed(const Duration(milliseconds: 700), () {\n        if (mounted && _particles.isNotEmpty) {\n          setState(() {\n            _particles.removeAt(0);\n          });\n        }\n      });\n    }\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return MouseRegion(\n      onHover: _onHover,\n      child: Container(\n        width: double.infinity,\n        height: 300,\n        decoration: BoxDecoration(\n          color: const Color(0xFF111111),\n          borderRadius: BorderRadius.circular(16),\n          border: Border.all(color: const Color(0xFF292929)),\n        ),\n        child: Stack(\n          children: [\n            const Center(\n              child: Text(\n                'Move pointer inside area',\n                style: TextStyle(color: Color(0xFF666666), fontSize: 13),\n              ),\n            ),\n            ..._particles.map((p) => Positioned(\n                  left: p.position.dx - 30,\n                  top: p.position.dy - 37,\n                  child: Transform.rotate(\n                    angle: p.rotation,\n                    child: Container(\n                      width: 60,\n                      height: 75,\n                      decoration: BoxDecoration(\n                        color: p.color.withOpacity(0.85),\n                        borderRadius: BorderRadius.circular(8),\n                        border: Border.all(color: Colors.white24),\n                        boxShadow: const [\n                          BoxShadow(color: Colors.black45, blurRadius: 10),\n                        ],\n                      ),\n                    ),\n                  ),\n                )),\n          ],\n        ),\n      ),\n    );\n  }\n}"
  },
  "diagonal-carousel": {
    "id": "diagonal-carousel",
    "name": "Diagonal Carousel",
    "category": "three-d",
    "description": "Angled skew card track with smooth prev/next translation and dynamic focal card magnification.",
    "defaultProps": {
      "activeIndex": 1
    },
    "controls": [
      {
        "type": "slider",
        "label": "Active Card Index",
        "prop": "activeIndex",
        "min": 0,
        "max": 2,
        "step": 1
      }
    ],
    "params": [
      {
        "name": "initialIndex",
        "type": "int",
        "defaultVal": "1",
        "description": "Index of active highlighted card"
      }
    ],
    "notes": "Rotates and skews container transform while animating card elevation on tap.",
    "flutterSnippet": "DiagonalCarousel(\n  initialIndex: 1,\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass DiagonalCarousel extends StatefulWidget {\n  final int initialIndex;\n\n  const DiagonalCarousel({super.key, this.initialIndex = 1});\n\n  @override\n  State<DiagonalCarousel> createState() => _DiagonalCarouselState();\n}\n\nclass _DiagonalCarouselState extends State<DiagonalCarousel> {\n  late int _selectedIndex;\n\n  final List<Map<String, dynamic>> _cards = const [\n    {'title': 'Motion 01', 'badge': 'Kinetic', 'color': Color(0xFF38DDF8)},\n    {'title': 'Motion 02', 'badge': 'Dynamic', 'color': Color(0xFFC5FF35)},\n    {'title': 'Motion 03', 'badge': 'Expressive', 'color': Color(0xFFA78BFA)},\n  ];\n\n  @override\n  void initState() {\n    super.initState();\n    _selectedIndex = widget.initialIndex;\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return Transform(\n      alignment: Alignment.center,\n      transform: Matrix4.identity()\n        ..rotateZ(-0.08)\n        ..setEntry(0, 1, -0.05), // Skew\n      child: Row(\n        mainAxisAlignment: MainAxisAlignment.center,\n        children: List.generate(_cards.length, (index) {\n          final isSelected = index == _selectedIndex;\n          final item = _cards[index];\n          return GestureDetector(\n            onTap: () => setState(() => _selectedIndex = index),\n            child: AnimatedContainer(\n              duration: const Duration(milliseconds: 300),\n              curve: Curves.easeOutBack,\n              margin: const EdgeInsets.symmetric(horizontal: 10),\n              width: 150,\n              height: 210,\n              transform: Matrix4.translationValues(0, isSelected ? -14 : 0, 0),\n              padding: const EdgeInsets.all(16),\n              decoration: BoxDecoration(\n                color: isSelected ? const Color(0xFF1F1F1F) : const Color(0xFF141414),\n                borderRadius: BorderRadius.circular(12),\n                border: Border.all(\n                  color: isSelected ? (item['color'] as Color) : const Color(0xFF292929),\n                  width: isSelected ? 2 : 1,\n                ),\n                boxShadow: [\n                  BoxShadow(\n                    color: isSelected\n                        ? (item['color'] as Color).withOpacity(0.3)\n                        : Colors.black45,\n                    blurRadius: isSelected ? 24 : 10,\n                  ),\n                ],\n              ),\n              child: Column(\n                crossAxisAlignment: CrossAxisAlignment.start,\n                mainAxisAlignment: MainAxisAlignment.spaceBetween,\n                children: [\n                  Text(\n                    item['badge'],\n                    style: TextStyle(\n                      color: item['color'] as Color,\n                      fontFamily: 'monospace',\n                      fontSize: 11,\n                    ),\n                  ),\n                  Text(\n                    item['title'],\n                    style: const TextStyle(\n                      color: Colors.white,\n                      fontSize: 16,\n                      fontWeight: FontWeight.bold,\n                    ),\n                  ),\n                  const Text('Select', style: TextStyle(color: Colors.grey, fontSize: 11)),\n                ],\n              ),\n            ),\n          );\n        }),\n      ),\n    );\n  }\n}"
  },
  "animated-card-stack": {
    "id": "animated-card-stack",
    "name": "Animated Card Stack",
    "category": "cards",
    "description": "Overlapping physical card deck that cascades and fans out on tap with 3D depth layering.",
    "defaultProps": {
      "isExpanded": false
    },
    "controls": [
      {
        "type": "toggle",
        "label": "Fan Out Stack",
        "prop": "isExpanded"
      }
    ],
    "params": [],
    "notes": "Leverages AnimatedPositioned and AnimatedRotation for effortless multi-card deck transitions.",
    "flutterSnippet": "AnimatedCardStack()",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass AnimatedCardStack extends StatefulWidget {\n  const AnimatedCardStack({super.key});\n\n  @override\n  State<AnimatedCardStack> createState() => _AnimatedCardStackState();\n}\n\nclass _AnimatedCardStackState extends State<AnimatedCardStack> {\n  bool _expanded = false;\n\n  @override\n  Widget build(BuildContext context) {\n    return GestureDetector(\n      onTap: () => setState(() => _expanded = !_expanded),\n      child: SizedBox(\n        width: 240,\n        height: 200,\n        child: Stack(\n          alignment: Alignment.center,\n          children: [\n            // Bottom card\n            AnimatedPositioned(\n              duration: const Duration(milliseconds: 350),\n              curve: Curves.easeOutBack,\n              top: _expanded ? 120 : 30,\n              child: AnimatedRotation(\n                duration: const Duration(milliseconds: 350),\n                turns: _expanded ? 0.02 : 0,\n                child: _buildCard('Card #03', const Color(0xFF141414)),\n              ),\n            ),\n            // Middle card\n            AnimatedPositioned(\n              duration: const Duration(milliseconds: 350),\n              curve: Curves.easeOutBack,\n              top: _expanded ? 60 : 15,\n              child: _buildCard('Card #02', const Color(0xFF181818)),\n            ),\n            // Top card\n            AnimatedPositioned(\n              duration: const Duration(milliseconds: 350),\n              curve: Curves.easeOutBack,\n              top: _expanded ? 0 : 0,\n              child: AnimatedRotation(\n                duration: const Duration(milliseconds: 350),\n                turns: _expanded ? -0.02 : 0,\n                child: _buildCard('Card #01', const Color(0xFF1E1E1E), borderColor: const Color(0xFFC5FF35)),\n              ),\n            ),\n          ],\n        ),\n      ),\n    );\n  }\n\n  Widget _buildCard(String label, Color bg, {Color? borderColor}) {\n    return Container(\n      width: 220,\n      height: 120,\n      padding: const EdgeInsets.all(16),\n      decoration: BoxDecoration(\n        color: bg,\n        borderRadius: BorderRadius.circular(14),\n        border: Border.all(color: borderColor ?? const Color(0xFF292929)),\n        boxShadow: const [BoxShadow(color: Colors.black54, blurRadius: 12)],\n      ),\n      child: Column(\n        crossAxisAlignment: CrossAxisAlignment.start,\n        mainAxisAlignment: MainAxisAlignment.spaceBetween,\n        children: [\n          Text(label, style: const TextStyle(color: Colors.grey, fontSize: 11)),\n          const Text('Deck Layer', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),\n          const Text('Tap to expand', style: TextStyle(color: Color(0xFFC5FF35), fontSize: 11)),\n        ],\n      ),\n    );\n  }\n}"
  },
  "avatar-group": {
    "id": "avatar-group",
    "name": "Avatar Group",
    "category": "media",
    "description": "Overlapping social avatar avatars that expand, scale, and bring individual profiles to the front.",
    "defaultProps": {
      "count": 4,
      "avatarSize": 46
    },
    "controls": [
      {
        "type": "slider",
        "label": "Avatars Count",
        "prop": "count",
        "min": 2,
        "max": 6,
        "step": 1
      },
      {
        "type": "slider",
        "label": "Avatar Size",
        "prop": "avatarSize",
        "min": 36,
        "max": 60,
        "step": 2,
        "unit": "px"
      }
    ],
    "params": [
      {
        "name": "imageUrls",
        "type": "List<String>",
        "defaultVal": "[]",
        "description": "List of avatar image links"
      },
      {
        "name": "size",
        "type": "double",
        "defaultVal": "46.0",
        "description": "Avatar diameter"
      },
      {
        "name": "overlap",
        "type": "double",
        "defaultVal": "14.0",
        "description": "Margin overlap in pixels"
      }
    ],
    "notes": "Coordinates negative margin overlap with MouseRegion hovered scale states.",
    "flutterSnippet": "AvatarGroup(\n  imageUrls: [\n    'https://...',\n    'https://...',\n  ],\n  size: 46.0,\n  overlap: 14.0,\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass AvatarGroup extends StatefulWidget {\n  final List<String> imageUrls;\n  final double size;\n  final double overlap;\n\n  const AvatarGroup({\n    super.key,\n    required this.imageUrls,\n    this.size = 46.0,\n    this.overlap = 14.0,\n  });\n\n  @override\n  State<AvatarGroup> createState() => _AvatarGroupState();\n}\n\nclass _AvatarGroupState extends State<AvatarGroup> {\n  int? _hoveredIndex;\n\n  @override\n  Widget build(BuildContext context) {\n    return Row(\n      mainAxisSize: MainAxisSize.min,\n      children: List.generate(widget.imageUrls.length, (index) {\n        final isHovered = _hoveredIndex == index;\n        return MouseRegion(\n          onEnter: (_) => setState(() => _hoveredIndex = index),\n          onExit: (_) => setState(() => _hoveredIndex = null),\n          child: AnimatedContainer(\n            duration: const Duration(milliseconds: 200),\n            curve: Curves.easeOutBack,\n            margin: EdgeInsets.only(left: index == 0 ? 0 : -widget.overlap),\n            transform: Matrix4.diagonal3Values(\n              isHovered ? 1.2 : 1.0,\n              isHovered ? 1.2 : 1.0,\n              1.0,\n            )..setTranslationRaw(0.0, isHovered ? -4.0 : 0.0, 0.0),\n            width: widget.size,\n            height: widget.size,\n            decoration: BoxDecoration(\n              shape: BoxShape.circle,\n              border: Border.all(\n                color: isHovered ? const Color(0xFFC5FF35) : const Color(0xFF080808),\n                width: 2,\n              ),\n              boxShadow: isHovered\n                  ? const [BoxShadow(color: Colors.black87, blurRadius: 12)]\n                  : null,\n              image: DecorationImage(\n                image: NetworkImage(widget.imageUrls[index]),\n                fit: BoxFit.cover,\n              ),\n            ),\n          ),\n        );\n      }),\n    );\n  }\n}"
  },
  "tooltip-avatars": {
    "id": "tooltip-avatars",
    "name": "Tooltip Avatars",
    "category": "overlays",
    "description": "Detailed user badge with animated floating card popover on hover or tap.",
    "defaultProps": {
      "username": "Alex River",
      "role": "Flutter Motion Engineer"
    },
    "controls": [
      {
        "type": "text",
        "label": "Name",
        "prop": "username"
      },
      {
        "type": "text",
        "label": "Role",
        "prop": "role"
      }
    ],
    "params": [
      {
        "name": "name",
        "type": "String",
        "defaultVal": "'Alex River'",
        "description": "User display name"
      },
      {
        "name": "role",
        "type": "String",
        "defaultVal": "'...'",
        "description": "Subtext role badge"
      }
    ],
    "notes": "Renders an animated floating overlay card with Stack and Clip.none positioning.",
    "flutterSnippet": "TooltipAvatar(\n  name: 'Alex River',\n  role: 'Flutter Motion Engineer',\n  avatarUrl: 'https://...',\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass TooltipAvatar extends StatefulWidget {\n  final String name;\n  final String role;\n  final String avatarUrl;\n\n  const TooltipAvatar({\n    super.key,\n    required this.name,\n    required this.role,\n    required this.avatarUrl,\n  });\n\n  @override\n  State<TooltipAvatar> createState() => _TooltipAvatarState();\n}\n\nclass _TooltipAvatarState extends State<TooltipAvatar> {\n  bool _showTooltip = false;\n\n  @override\n  Widget build(BuildContext context) {\n    return MouseRegion(\n      onEnter: (_) => setState(() => _showTooltip = true),\n      onExit: (_) => setState(() => _showTooltip = false),\n      child: Stack(\n        clipBehavior: Clip.none,\n        alignment: Alignment.center,\n        children: [\n          GestureDetector(\n            onTap: () => setState(() => _showTooltip = !_showTooltip),\n            child: CircleAvatar(\n              radius: 28,\n              backgroundImage: NetworkImage(widget.avatarUrl),\n            ),\n          ),\n          if (_showTooltip)\n            Positioned(\n              bottom: 64,\n              child: AnimatedOpacity(\n                duration: const Duration(milliseconds: 200),\n                opacity: _showTooltip ? 1.0 : 0.0,\n                child: Container(\n                  width: 170,\n                  padding: const EdgeInsets.all(12),\n                  decoration: BoxDecoration(\n                    color: const Color(0xFF181818),\n                    borderRadius: BorderRadius.circular(10),\n                    border: Border.all(color: const Color(0xFF292929)),\n                    boxShadow: const [BoxShadow(color: Colors.black87, blurRadius: 16)],\n                  ),\n                  child: Column(\n                    crossAxisAlignment: CrossAxisAlignment.start,\n                    mainAxisSize: MainAxisSize.min,\n                    children: [\n                      Text(\n                        widget.name,\n                        style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13),\n                      ),\n                      Text(\n                        widget.role,\n                        style: const TextStyle(color: Color(0xFF38DDF8), fontSize: 11),\n                      ),\n                    ],\n                  ),\n                ),\n              ),\n            ),\n        ],\n      ),\n    );\n  }\n}"
  },
  "animated-gradient": {
    "id": "animated-gradient",
    "name": "Animated Gradient",
    "category": "backgrounds",
    "description": "Smooth shifting multi-stop mesh ambient gradient background with infinite continuous movement.",
    "defaultProps": {
      "speed": 10
    },
    "controls": [
      {
        "type": "slider",
        "label": "Speed (seconds)",
        "prop": "speed",
        "min": 3,
        "max": 20,
        "step": 1,
        "unit": "s"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "10s",
        "description": "Period of full gradient cycle"
      }
    ],
    "notes": "Uses AnimatedBuilder with mutating LinearGradient alignment offsets.",
    "flutterSnippet": "AnimatedGradientMesh(\n  duration: const Duration(seconds: 10),\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass AnimatedGradientMesh extends StatefulWidget {\n  final Duration duration;\n\n  const AnimatedGradientMesh({\n    super.key,\n    this.duration = const Duration(seconds: 10),\n  });\n\n  @override\n  State<AnimatedGradientMesh> createState() => _AnimatedGradientMeshState();\n}\n\nclass _AnimatedGradientMeshState extends State<AnimatedGradientMesh> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(vsync: this, duration: widget.duration)\n      ..repeat(reverse: true);\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return AnimatedBuilder(\n      animation: _controller,\n      builder: (context, child) {\n        return Container(\n          width: double.infinity,\n          height: 240,\n          decoration: BoxDecoration(\n            borderRadius: BorderRadius.circular(16),\n            gradient: LinearGradient(\n              begin: Alignment(-1.0 + _controller.value * 2, -1.0),\n              end: Alignment(1.0 - _controller.value * 2, 1.0),\n              colors: const [\n                Color(0xFF0D0D0D),\n                Color(0xFF1A0B2E),\n                Color(0xFF03202E),\n                Color(0xFF0E2908),\n                Color(0xFF181818),\n              ],\n            ),\n          ),\n          child: child,\n        );\n      },\n      child: const Center(\n        child: Text(\n          'Animated Gradient Mesh',\n          style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),\n        ),\n      ),\n    );\n  }\n}"
  },
  "wave-animation": {
    "id": "wave-animation",
    "name": "Wave Animation",
    "category": "backgrounds",
    "description": "Multi-layer organic sine waves rendered on canvas with customizable amplitude and frequency.",
    "defaultProps": {
      "amplitude": 22,
      "frequency": 0.02,
      "speed": 0.04
    },
    "controls": [
      {
        "type": "slider",
        "label": "Wave Amplitude",
        "prop": "amplitude",
        "min": 10,
        "max": 45,
        "step": 2,
        "unit": "px"
      },
      {
        "type": "slider",
        "label": "Wave Speed",
        "prop": "speed",
        "min": 0.01,
        "max": 0.1,
        "step": 0.01
      }
    ],
    "params": [
      {
        "name": "amplitude",
        "type": "double",
        "defaultVal": "22.0",
        "description": "Peak wave crest height"
      },
      {
        "name": "speed",
        "type": "double",
        "defaultVal": "1.0",
        "description": "Wave translation velocity factor"
      }
    ],
    "notes": "Implements sine curve plotting inside CustomPainter with continuously progressing phase angle.",
    "flutterSnippet": "WaveAnimation(\n  amplitude: 22.0,\n  speed: 1.0,\n)",
    "flutterFullCode": "import 'dart:math';\nimport 'package:flutter/material.dart';\n\nclass WaveAnimation extends StatefulWidget {\n  final double amplitude;\n  final double speed;\n\n  const WaveAnimation({\n    super.key,\n    this.amplitude = 22.0,\n    this.speed = 1.0,\n  });\n\n  @override\n  State<WaveAnimation> createState() => _WaveAnimationState();\n}\n\nclass _WaveAnimationState extends State<WaveAnimation> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(\n      vsync: this,\n      duration: const Duration(seconds: 3),\n    )..repeat();\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return AnimatedBuilder(\n      animation: _controller,\n      builder: (context, _) {\n        return CustomPaint(\n          size: const Size(double.infinity, 220),\n          painter: _WavePainter(\n            phase: _controller.value * 2 * pi * widget.speed,\n            amplitude: widget.amplitude,\n          ),\n        );\n      },\n    );\n  }\n}\n\nclass _WavePainter extends CustomPainter {\n  final double phase;\n  final double amplitude;\n\n  _WavePainter({required this.phase, required this.amplitude});\n\n  @override\n  void paint(Canvas canvas, Size size) {\n    // Background wave\n    final path1 = Path()..moveTo(0, size.height);\n    for (double x = 0; x <= size.width; x += 4) {\n      final y = size.height * 0.6 + sin((x * 0.015) + phase) * amplitude;\n      path1.lineTo(x, y);\n    }\n    path1.lineTo(size.width, size.height);\n    path1.close();\n    canvas.drawPath(path1, Paint()..color = const Color(0x3338DDF8));\n\n    // Foreground wave\n    final path2 = Path()..moveTo(0, size.height);\n    for (double x = 0; x <= size.width; x += 4) {\n      final y = size.height * 0.65 + sin((x * 0.02) + phase * 1.2) * (amplitude * 0.8);\n      path2.lineTo(x, y);\n    }\n    path2.lineTo(size.width, size.height);\n    path2.close();\n    canvas.drawPath(path2, Paint()..color = const Color(0x40C5FF35));\n  }\n\n  @override\n  bool shouldRepaint(covariant _WavePainter oldDelegate) => true;\n}"
  },
  "neon-gradient": {
    "id": "neon-gradient",
    "name": "Neon Gradient Effect",
    "category": "backgrounds",
    "description": "Electric animated gradient border aura with double-layer soft gaussian blur diffusion.",
    "defaultProps": {
      "blurRadius": 14
    },
    "controls": [
      {
        "type": "slider",
        "label": "Glow Intensity",
        "prop": "blurRadius",
        "min": 6,
        "max": 28,
        "step": 2,
        "unit": "px"
      }
    ],
    "params": [
      {
        "name": "child",
        "type": "Widget",
        "defaultVal": "...",
        "description": "Card content widget"
      }
    ],
    "notes": "Uses animated SweepGradient with GradientRotation inside container padding border.",
    "flutterSnippet": "NeonGradientCard(\n  child: Center(\n    child: Text('Neon Border Aura'),\n  ),\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass NeonGradientCard extends StatefulWidget {\n  final Widget child;\n\n  const NeonGradientCard({super.key, required this.child});\n\n  @override\n  State<NeonGradientCard> createState() => _NeonGradientCardState();\n}\n\nclass _NeonGradientCardState extends State<NeonGradientCard> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(vsync: this, duration: const Duration(seconds: 4))\n      ..repeat();\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return AnimatedBuilder(\n      animation: _controller,\n      builder: (context, child) {\n        return Container(\n          width: 280,\n          height: 170,\n          decoration: BoxDecoration(\n            borderRadius: BorderRadius.circular(16),\n            gradient: SweepGradient(\n              transform: GradientRotation(_controller.value * 6.283),\n              colors: const [\n                Color(0xFFC5FF35),\n                Color(0xFF38DDF8),\n                Color(0xFFA78BFA),\n                Color(0xFFC5FF35),\n              ],\n            ),\n            boxShadow: [\n              BoxShadow(\n                color: const Color(0xFFC5FF35).withOpacity(0.3),\n                blurRadius: 18,\n                spreadRadius: 1,\n              ),\n            ],\n          ),\n          padding: const EdgeInsets.all(2.5), // Border thickness\n          child: Container(\n            decoration: BoxDecoration(\n              color: const Color(0xFF111111),\n              borderRadius: BorderRadius.circular(14),\n            ),\n            child: widget.child,\n          ),\n        );\n      },\n    );\n  }\n}"
  },
  "particle-motion": {
    "id": "particle-motion",
    "name": "Particle Motion",
    "category": "backgrounds",
    "description": "Dynamic constellation of particles connected by distance-based affinity vectors with pointer repulsion.",
    "defaultProps": {
      "particleCount": 28,
      "speed": 1
    },
    "controls": [
      {
        "type": "slider",
        "label": "Particle Count",
        "prop": "particleCount",
        "min": 10,
        "max": 60,
        "step": 2
      },
      {
        "type": "slider",
        "label": "Velocity",
        "prop": "speed",
        "min": 0.5,
        "max": 2.5,
        "step": 0.25
      }
    ],
    "params": [
      {
        "name": "count",
        "type": "int",
        "defaultVal": "28",
        "description": "Number of floating particles"
      }
    ],
    "notes": "Calculates particle collision and distance thresholds in CustomPainter paint loop.",
    "flutterSnippet": "ParticleMotionCanvas(\n  count: 28,\n)",
    "flutterFullCode": "import 'dart:math';\nimport 'package:flutter/material.dart';\n\nclass ParticleMotionCanvas extends StatefulWidget {\n  final int count;\n\n  const ParticleMotionCanvas({super.key, this.count = 28});\n\n  @override\n  State<ParticleMotionCanvas> createState() => _ParticleMotionCanvasState();\n}\n\nclass _Particle {\n  double x;\n  double y;\n  double vx;\n  double vy;\n  double radius;\n\n  _Particle({\n    required this.x,\n    required this.y,\n    required this.vx,\n    required this.vy,\n    required this.radius,\n  });\n}\n\nclass _ParticleMotionCanvasState extends State<ParticleMotionCanvas> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n  final List<_Particle> _particles = [];\n  final Random _rnd = Random();\n\n  @override\n  void initState() {\n    super.initState();\n    for (int i = 0; i < widget.count; i++) {\n      _particles.add(_Particle(\n        x: _rnd.nextDouble() * 300,\n        y: _rnd.nextDouble() * 200,\n        vx: (_rnd.nextDouble() - 0.5) * 1.5,\n        vy: (_rnd.nextDouble() - 0.5) * 1.5,\n        radius: _rnd.nextDouble() * 2 + 1.5,\n      ));\n    }\n\n    _controller = AnimationController(vsync: this, duration: const Duration(seconds: 1))\n      ..repeat();\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return AnimatedBuilder(\n      animation: _controller,\n      builder: (context, _) {\n        return CustomPaint(\n          size: const Size(double.infinity, 240),\n          painter: _ParticlePainter(particles: _particles),\n        );\n      },\n    );\n  }\n}\n\nclass _ParticlePainter extends CustomPainter {\n  final List<_Particle> particles;\n\n  _ParticlePainter({required this.particles});\n\n  @override\n  void paint(Canvas canvas, Size size) {\n    final dotPaint = Paint()..color = const Color(0xFFC5FF35);\n    final linePaint = Paint()..strokeWidth = 1.0;\n\n    for (int i = 0; i < particles.length; i++) {\n      final p = particles[i];\n      p.x += p.vx;\n      p.y += p.vy;\n\n      if (p.x < 0 || p.x > size.width) p.vx *= -1;\n      if (p.y < 0 || p.y > size.height) p.vy *= -1;\n\n      canvas.drawCircle(Offset(p.x, p.y), p.radius, dotPaint);\n\n      for (int j = i + 1; j < particles.length; j++) {\n        final p2 = particles[j];\n        final dist = sqrt(pow(p.x - p2.x, 2) + pow(p.y - p2.y, 2));\n        if (dist < 65) {\n          linePaint.color = Color.fromRGBO(197, 255, 53, 0.4 * (1 - dist / 65));\n          canvas.drawLine(Offset(p.x, p.y), Offset(p2.x, p2.y), linePaint);\n        }\n      }\n    }\n  }\n\n  @override\n  bool shouldRepaint(covariant _ParticlePainter oldDelegate) => true;\n}"
  },
  "animated-welcome-screen": {
    "id": "animated-welcome-screen",
    "name": "Animated Welcome Screen",
    "category": "transitions",
    "description": "Onboarding hero sequence with progressive staggered typography entrance, radial backdrop, and glowing action button.",
    "defaultProps": {
      "title": "Welcome to DartNova",
      "subtitle": "The Interactive Motion Standard for Flutter"
    },
    "controls": [
      {
        "type": "text",
        "label": "Hero Title",
        "prop": "title"
      },
      {
        "type": "text",
        "label": "Hero Subtitle",
        "prop": "subtitle"
      }
    ],
    "params": [
      {
        "name": "title",
        "type": "String",
        "defaultVal": "'Welcome to DartNova'",
        "description": "Hero title"
      },
      {
        "name": "subtitle",
        "type": "String",
        "defaultVal": "'...'",
        "description": "Supporting descriptor"
      }
    ],
    "notes": "Combines FadeTransition and SlideTransition with easeOutCubic curve for welcoming entrance.",
    "flutterSnippet": "AnimatedWelcomeScreen(\n  title: 'Welcome to DartNova',\n  subtitle: 'The Interactive Motion Standard for Flutter',\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass AnimatedWelcomeScreen extends StatefulWidget {\n  final String title;\n  final String subtitle;\n\n  const AnimatedWelcomeScreen({\n    super.key,\n    required this.title,\n    required this.subtitle,\n  });\n\n  @override\n  State<AnimatedWelcomeScreen> createState() => _AnimatedWelcomeScreenState();\n}\n\nclass _AnimatedWelcomeScreenState extends State<AnimatedWelcomeScreen> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n  late Animation<double> _fadeAnimation;\n  late Animation<Offset> _slideAnimation;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(\n      vsync: this,\n      duration: const Duration(milliseconds: 900),\n    );\n\n    _fadeAnimation = CurvedAnimation(parent: _controller, curve: Curves.easeIn);\n    _slideAnimation = Tween<Offset>(\n      begin: const Offset(0, 0.25),\n      end: Offset.zero,\n    ).animate(CurvedAnimation(parent: _controller, curve: Curves.easeOutCubic));\n\n    _controller.forward();\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return Container(\n      width: double.infinity,\n      height: 280,\n      decoration: BoxDecoration(\n        color: const Color(0xFF0D0D0D),\n        borderRadius: BorderRadius.circular(16),\n        border: Border.all(color: const Color(0xFF292929)),\n      ),\n      child: FadeTransition(\n        opacity: _fadeAnimation,\n        child: SlideTransition(\n          position: _slideAnimation,\n          child: Column(\n            mainAxisAlignment: MainAxisAlignment.center,\n            children: [\n              const Text(\n                '● INITIALIZED',\n                style: TextStyle(color: Color(0xFFC5FF35), fontFamily: 'monospace', fontSize: 11),\n              ),\n              const SizedBox(height: 10),\n              Text(\n                widget.title,\n                style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.bold),\n              ),\n              const SizedBox(height: 6),\n              Text(\n                widget.subtitle,\n                style: const TextStyle(color: Colors.grey, fontSize: 13),\n              ),\n            ],\n          ),\n        ),\n      ),\n    );\n  }\n}"
  },
  "spotlight-effect": {
    "id": "spotlight-effect",
    "name": "Spotlight Effect",
    "category": "backgrounds",
    "description": "Pointer-following circular beam that illuminates hidden textured grid surfaces in real-time.",
    "defaultProps": {
      "spotlightRadius": 180
    },
    "controls": [
      {
        "type": "slider",
        "label": "Spotlight Beam Radius",
        "prop": "spotlightRadius",
        "min": 100,
        "max": 300,
        "step": 20,
        "unit": "px"
      }
    ],
    "params": [
      {
        "name": "radius",
        "type": "double",
        "defaultVal": "180.0",
        "description": "Illumination radius"
      }
    ],
    "notes": "Uses foregroundPainter on CustomPaint to overlay a dynamic illuminated spotlight.",
    "flutterSnippet": "SpotlightEffect(\n  radius: 180.0,\n  child: Center(\n    child: Text('Hover to illuminate'),\n  ),\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass SpotlightEffect extends StatefulWidget {\n  final double radius;\n  final Widget child;\n\n  const SpotlightEffect({\n    super.key,\n    this.radius = 180.0,\n    required this.child,\n  });\n\n  @override\n  State<SpotlightEffect> createState() => _SpotlightEffectState();\n}\n\nclass _SpotlightEffectState extends State<SpotlightEffect> {\n  Offset? _spotlightPos;\n\n  @override\n  Widget build(BuildContext context) {\n    return MouseRegion(\n      onHover: (e) => setState(() => _spotlightPos = e.localPosition),\n      onExit: (_) => setState(() => _spotlightPos = null),\n      child: CustomPaint(\n        foregroundPainter: _spotlightPos != null\n            ? _SpotlightPainter(center: _spotlightPos!, radius: widget.radius)\n            : null,\n        child: Container(\n          width: double.infinity,\n          height: 200,\n          decoration: BoxDecoration(\n            color: const Color(0xFF111111),\n            borderRadius: BorderRadius.circular(16),\n            border: Border.all(color: const Color(0xFF292929)),\n          ),\n          child: widget.child,\n        ),\n      ),\n    );\n  }\n}\n\nclass _SpotlightPainter extends CustomPainter {\n  final Offset center;\n  final double radius;\n\n  _SpotlightPainter({required this.center, required this.radius});\n\n  @override\n  void paint(Canvas canvas, Size size) {\n    final rect = Offset.zero & size;\n    final rrect = RRect.fromRectAndRadius(rect, const Radius.circular(16));\n    canvas.clipRRect(rrect);\n\n    final paint = Paint()\n      ..shader = RadialGradient(\n        center: Alignment(\n          (center.dx / size.width) * 2 - 1,\n          (center.dy / size.height) * 2 - 1,\n        ),\n        radius: radius / size.width,\n        colors: [\n          const Color(0x40C5FF35),\n          const Color(0x1538DDF8),\n          Colors.transparent,\n        ],\n      ).createShader(rect);\n\n    canvas.drawRRect(rrect, paint);\n  }\n\n  @override\n  bool shouldRepaint(covariant _SpotlightPainter oldDelegate) =>\n      oldDelegate.center != center;\n}"
  },
  "shimmer-effect": {
    "id": "shimmer-effect",
    "name": "Shimmer Effect",
    "category": "loaders",
    "description": "Iridescent high-speed linear gradient wave sweeping across placeholder skeleton surfaces.",
    "defaultProps": {
      "speed": 2.2
    },
    "controls": [
      {
        "type": "slider",
        "label": "Sweep Duration (s)",
        "prop": "speed",
        "min": 1,
        "max": 4,
        "step": 0.2,
        "unit": "s"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "2200ms",
        "description": "Duration of single shimmer cycle"
      },
      {
        "name": "child",
        "type": "Widget",
        "defaultVal": "...",
        "description": "Skeleton layout widget to mask"
      }
    ],
    "notes": "Implements ShaderMask with BlendMode.srcATop for hardware-accelerated skeleton shimmer.",
    "flutterSnippet": "NovaShimmer(\n  duration: const Duration(milliseconds: 2200),\n  child: Column(\n    children: [\n      Container(height: 20, width: 140, color: Colors.white),\n      Container(height: 14, width: 220, color: Colors.white),\n    ],\n  ),\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass NovaShimmer extends StatefulWidget {\n  final Widget child;\n  final Duration duration;\n\n  const NovaShimmer({\n    super.key,\n    required this.child,\n    this.duration = const Duration(milliseconds: 2200),\n  });\n\n  @override\n  State<NovaShimmer> createState() => _NovaShimmerState();\n}\n\nclass _NovaShimmerState extends State<NovaShimmer> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(vsync: this, duration: widget.duration)\n      ..repeat();\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return AnimatedBuilder(\n      animation: _controller,\n      builder: (context, child) {\n        return ShaderMask(\n          blendMode: BlendMode.srcATop,\n          shaderCallback: (bounds) {\n            return LinearGradient(\n              begin: Alignment.topLeft,\n              end: Alignment.bottomRight,\n              stops: [\n                _controller.value - 0.3,\n                _controller.value,\n                _controller.value + 0.3,\n              ].map((s) => s.clamp(0.0, 1.0)).toList(),\n              colors: const [\n                Color(0xFF1E1E1E),\n                Color(0xFF333333),\n                Color(0xFF1E1E1E),\n              ],\n            ).createShader(bounds);\n          },\n          child: widget.child,\n        );\n      },\n    );\n  }\n}"
  },
  "spring-fab": {
    "id": "spring-fab",
    "name": "Spring Speed Dial FAB",
    "category": "navigation",
    "description": "Floating action button that rotates and bursts into staggered circular secondary actions with spring overshoot.",
    "defaultProps": {
      "actionCount": 3,
      "isOpen": false
    },
    "controls": [
      {
        "type": "toggle",
        "label": "Toggle Speed Dial",
        "prop": "isOpen"
      }
    ],
    "params": [
      {
        "name": "actionIcons",
        "type": "List<IconData>",
        "defaultVal": "[Icons.bolt, ...]",
        "description": "Child action button icons"
      },
      {
        "name": "onActionTap",
        "type": "ValueChanged<int>?",
        "defaultVal": "null",
        "description": "Callback with tapped child index"
      }
    ],
    "notes": "Coordinates an elasticOut curve on an expanding distance scale alongside smooth 45-degree rotation.",
    "flutterSnippet": "SpringSpeedDialFAB(\n  actionIcons: const [Icons.bolt, Icons.code, Icons.share],\n  onActionTap: (index) => print('Tapped $index'),\n)",
    "flutterFullCode": "import 'dart:math';\nimport 'package:flutter/material.dart';\n\nclass SpringSpeedDialFAB extends StatefulWidget {\n  final VoidCallback? onPrimaryTap;\n  final List<IconData> actionIcons;\n  final ValueChanged<int>? onActionTap;\n\n  const SpringSpeedDialFAB({\n    super.key,\n    this.onPrimaryTap,\n    this.actionIcons = const [Icons.bolt, Icons.code, Icons.share],\n    this.onActionTap,\n  });\n\n  @override\n  State<SpringSpeedDialFAB> createState() => _SpringSpeedDialFABState();\n}\n\nclass _SpringSpeedDialFABState extends State<SpringSpeedDialFAB> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n  late Animation<double> _expandAnimation;\n  late Animation<double> _rotateAnimation;\n  bool _isOpen = false;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(\n      vsync: this,\n      duration: const Duration(milliseconds: 400),\n    );\n    _expandAnimation = CurvedAnimation(\n      parent: _controller,\n      curve: Curves.elasticOut,\n      reverseCurve: Curves.easeInBack,\n    );\n    _rotateAnimation = Tween<double>(begin: 0.0, end: pi / 4).animate(\n      CurvedAnimation(parent: _controller, curve: Curves.easeOutCubic),\n    );\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  void _toggle() {\n    setState(() {\n      _isOpen = !_isOpen;\n      if (_isOpen) {\n        _controller.forward();\n      } else {\n        _controller.reverse();\n      }\n    });\n    widget.onPrimaryTap?.call();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return SizedBox(\n      width: 180,\n      height: 220,\n      child: Stack(\n        alignment: Alignment.bottomCenter,\n        clipBehavior: Clip.none,\n        children: [\n          ...List.generate(widget.actionIcons.length, (index) {\n            final distance = 60.0 * (index + 1);\n            return AnimatedBuilder(\n              animation: _expandAnimation,\n              builder: (context, child) {\n                return Positioned(\n                  bottom: _expandAnimation.value * distance,\n                  child: Opacity(\n                    opacity: _expandAnimation.value.clamp(0.0, 1.0),\n                    child: Transform.scale(\n                      scale: _expandAnimation.value,\n                      child: GestureDetector(\n                        onTap: () {\n                          widget.onActionTap?.call(index);\n                          _toggle();\n                        },\n                        child: Container(\n                          width: 44,\n                          height: 44,\n                          decoration: BoxDecoration(\n                            color: const Color(0xFF161616),\n                            shape: BoxShape.circle,\n                            border: Border.all(color: const Color(0xFF38DDF8), width: 1.5),\n                            boxShadow: [\n                              BoxShadow(\n                                color: const Color(0xFF38DDF8).withValues(alpha: 0.3),\n                                blurRadius: 12,\n                              ),\n                            ],\n                          ),\n                          child: Icon(\n                            widget.actionIcons[index],\n                            color: const Color(0xFF38DDF8),\n                            size: 20,\n                          ),\n                        ),\n                      ),\n                    ),\n                  ),\n                );\n              },\n            );\n          }),\n          GestureDetector(\n            onTap: _toggle,\n            child: AnimatedBuilder(\n              animation: _rotateAnimation,\n              builder: (context, child) {\n                return Transform.rotate(\n                  angle: _rotateAnimation.value,\n                  child: Container(\n                    width: 58,\n                    height: 58,\n                    decoration: BoxDecoration(\n                      color: const Color(0xFFC5FF35),\n                      shape: BoxShape.circle,\n                      boxShadow: [\n                        BoxShadow(\n                          color: const Color(0xFFC5FF35).withValues(alpha: 0.45),\n                          blurRadius: 20,\n                          offset: const Offset(0, 4),\n                        ),\n                      ],\n                    ),\n                    child: const Icon(\n                      Icons.add,\n                      color: Color(0xFF080808),\n                      size: 28,\n                    ),\n                  ),\n                );\n              },\n            ),\n          ),\n        ],\n      ),\n    );\n  }\n}"
  },
  "fluid-tab-bar": {
    "id": "fluid-tab-bar",
    "name": "Fluid Elastic Tab Bar",
    "category": "navigation",
    "description": "Segmented indicator pill that dynamically snaps and stretches between tab targets with spring inertia.",
    "defaultProps": {
      "initialTab": 0
    },
    "controls": [
      {
        "type": "slider",
        "label": "Active Tab Index",
        "prop": "initialTab",
        "min": 0,
        "max": 3,
        "step": 1
      }
    ],
    "params": [
      {
        "name": "tabs",
        "type": "List<String>",
        "defaultVal": "['Motion', ...]",
        "description": "Tab text labels"
      },
      {
        "name": "onTabSelected",
        "type": "ValueChanged<int>?",
        "defaultVal": "null",
        "description": "Callback when tab is selected"
      }
    ],
    "notes": "Uses AnimatedContainer with Curves.easeOutBack to achieve elastic pill stretching.",
    "flutterSnippet": "FluidTabBar(\n  tabs: const ['Motion', 'Physics', 'Shader', 'Gesture'],\n  onTabSelected: (index) => print('Selected tab $index'),\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass FluidTabBar extends StatefulWidget {\n  final List<String> tabs;\n  final ValueChanged<int>? onTabSelected;\n  final int initialIndex;\n\n  const FluidTabBar({\n    super.key,\n    this.tabs = const ['Motion', 'Physics', 'Shader', 'Gesture'],\n    this.onTabSelected,\n    this.initialIndex = 0,\n  });\n\n  @override\n  State<FluidTabBar> createState() => _FluidTabBarState();\n}\n\nclass _FluidTabBarState extends State<FluidTabBar> {\n  late int _selectedIndex;\n\n  @override\n  void initState() {\n    super.initState();\n    _selectedIndex = widget.initialIndex;\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return Container(\n      padding: const EdgeInsets.all(4),\n      decoration: BoxDecoration(\n        color: const Color(0xFF141414),\n        borderRadius: BorderRadius.circular(30),\n        border: Border.all(color: const Color(0xFF262626)),\n      ),\n      child: Row(\n        mainAxisSize: MainAxisSize.min,\n        children: List.generate(widget.tabs.length, (index) {\n          final isSelected = _selectedIndex == index;\n          return GestureDetector(\n            onTap: () {\n              setState(() => _selectedIndex = index);\n              widget.onTabSelected?.call(index);\n            },\n            child: AnimatedContainer(\n              duration: const Duration(milliseconds: 300),\n              curve: Curves.easeOutBack,\n              padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),\n              decoration: BoxDecoration(\n                color: isSelected ? const Color(0xFFC5FF35) : Colors.transparent,\n                borderRadius: BorderRadius.circular(24),\n                boxShadow: isSelected\n                    ? [\n                        BoxShadow(\n                          color: const Color(0xFFC5FF35).withValues(alpha: 0.35),\n                          blurRadius: 14,\n                        ),\n                      ]\n                    : null,\n              ),\n              child: Text(\n                widget.tabs[index],\n                style: TextStyle(\n                  color: isSelected ? const Color(0xFF080808) : const Color(0xFFA0A0A0),\n                  fontSize: 13,\n                  fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,\n                ),\n              ),\n            ),\n          );\n        }),\n      ),\n    );\n  }\n}"
  },
  "swipeable-card": {
    "id": "swipeable-card",
    "name": "Swipeable Physics Card",
    "category": "gestures",
    "description": "Interactive draggable card that calculates horizontal displacement and angular tilt, with spring snap-back physics.",
    "defaultProps": {
      "title": "Swipe Me",
      "subtitle": "Interactive Physics Spring"
    },
    "controls": [
      {
        "type": "text",
        "label": "Card Title",
        "prop": "title"
      },
      {
        "type": "text",
        "label": "Subtitle",
        "prop": "subtitle"
      }
    ],
    "params": [
      {
        "name": "title",
        "type": "String",
        "defaultVal": "'Swipe Me'",
        "description": "Primary card label"
      },
      {
        "name": "subtitle",
        "type": "String",
        "defaultVal": "'...'",
        "description": "Subheading badge"
      }
    ],
    "notes": "Handles pan gestures and smoothly resets dragOffset using elasticOut animation controller.",
    "flutterSnippet": "SwipeablePhysicsCard(\n  title: 'Swipe Me',\n  subtitle: 'Interactive Physics Spring',\n)",
    "flutterFullCode": "import 'dart:math';\nimport 'package:flutter/material.dart';\n\nclass SwipeablePhysicsCard extends StatefulWidget {\n  final String title;\n  final String subtitle;\n  final VoidCallback? onDismissed;\n\n  const SwipeablePhysicsCard({\n    super.key,\n    this.title = 'Swipe Me',\n    this.subtitle = 'Interactive Physics Spring',\n    this.onDismissed,\n  });\n\n  @override\n  State<SwipeablePhysicsCard> createState() => _SwipeablePhysicsCardState();\n}\n\nclass _SwipeablePhysicsCardState extends State<SwipeablePhysicsCard> with SingleTickerProviderStateMixin {\n  Offset _dragOffset = Offset.zero;\n  late AnimationController _springController;\n  late Animation<Offset> _springAnimation;\n\n  @override\n  void initState() {\n    super.initState();\n    _springController = AnimationController(\n      vsync: this,\n      duration: const Duration(milliseconds: 350),\n    );\n    _springAnimation = Tween<Offset>(begin: Offset.zero, end: Offset.zero).animate(\n      CurvedAnimation(parent: _springController, curve: Curves.elasticOut),\n    );\n  }\n\n  @override\n  void dispose() {\n    _springController.dispose();\n    super.dispose();\n  }\n\n  void _onPanUpdate(DragUpdateDetails details) {\n    setState(() {\n      _dragOffset += details.delta;\n    });\n  }\n\n  void _onPanEnd(DragEndDetails details) {\n    if (_dragOffset.dx.abs() > 140) {\n      widget.onDismissed?.call();\n    }\n    _springAnimation = Tween<Offset>(begin: _dragOffset, end: Offset.zero).animate(\n      CurvedAnimation(parent: _springController, curve: Curves.elasticOut),\n    );\n    _springController.forward(from: 0.0);\n    _springController.addListener(() {\n      setState(() {\n        _dragOffset = _springAnimation.value;\n      });\n    });\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    final rotationAngle = (_dragOffset.dx / 300) * (pi / 12);\n\n    return GestureDetector(\n      onPanUpdate: _onPanUpdate,\n      onPanEnd: _onPanEnd,\n      child: Transform.translate(\n        offset: _dragOffset,\n        child: Transform.rotate(\n          angle: rotationAngle,\n          child: Container(\n            width: 280,\n            height: 180,\n            padding: const EdgeInsets.all(20),\n            decoration: BoxDecoration(\n              color: const Color(0xFF141414),\n              borderRadius: BorderRadius.circular(16),\n              border: Border.all(\n                color: _dragOffset != Offset.zero\n                    ? const Color(0xFFC5FF35)\n                    : const Color(0xFF292929),\n                width: 1.5,\n              ),\n              boxShadow: [\n                BoxShadow(\n                  color: Colors.black.withValues(alpha: 0.6),\n                  blurRadius: 20,\n                  offset: const Offset(0, 10),\n                ),\n              ],\n            ),\n            child: Column(\n              crossAxisAlignment: CrossAxisAlignment.start,\n              mainAxisAlignment: MainAxisAlignment.spaceBetween,\n              children: [\n                const Row(\n                  mainAxisAlignment: MainAxisAlignment.spaceBetween,\n                  children: [\n                    Text('PHYSICS GESTURE', style: TextStyle(color: Color(0xFFC5FF35), fontFamily: 'monospace', fontSize: 10)),\n                    Icon(Icons.touch_app, color: Colors.grey, size: 16),\n                  ],\n                ),\n                Text(\n                  widget.title,\n                  style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),\n                ),\n                Text(\n                  widget.subtitle,\n                  style: const TextStyle(color: Color(0xFF38DDF8), fontSize: 12),\n                ),\n              ],\n            ),\n          ),\n        ),\n      ),\n    );\n  }\n}"
  },
  "glow-pulse-card": {
    "id": "glow-pulse-card",
    "name": "Glow Pulse Card",
    "category": "cards",
    "description": "High-end card with continuous sinusoidal breathing border glow aura and specular ambient reflection.",
    "defaultProps": {
      "pulseSpeed": 2
    },
    "controls": [
      {
        "type": "slider",
        "label": "Pulse Period (s)",
        "prop": "pulseSpeed",
        "min": 1,
        "max": 5,
        "step": 0.5,
        "unit": "s"
      }
    ],
    "params": [
      {
        "name": "pulseColor",
        "type": "Color",
        "defaultVal": "Color(0xFFC5FF35)",
        "description": "Color of pulsating glow perimeter"
      },
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "2s",
        "description": "Period of full breathe cycle"
      }
    ],
    "notes": "Loops AnimationController in reverse:true with AnimatedBuilder modulating box shadow and alpha.",
    "flutterSnippet": "GlowPulseCard(\n  pulseColor: const Color(0xFFC5FF35),\n  child: Center(\n    child: Text('Ambient Neon Glow'),\n  ),\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass GlowPulseCard extends StatefulWidget {\n  final Widget child;\n  final Color pulseColor;\n  final Duration duration;\n\n  const GlowPulseCard({\n    super.key,\n    required this.child,\n    this.pulseColor = const Color(0xFFC5FF35),\n    this.duration = const Duration(seconds: 2),\n  });\n\n  @override\n  State<GlowPulseCard> createState() => _GlowPulseCardState();\n}\n\nclass _GlowPulseCardState extends State<GlowPulseCard> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n  late Animation<double> _glowAnimation;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(\n      vsync: this,\n      duration: widget.duration,\n    )..repeat(reverse: true);\n    _glowAnimation = Tween<double>(begin: 4.0, end: 24.0).animate(\n      CurvedAnimation(parent: _controller, curve: Curves.easeInOut),\n    );\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return AnimatedBuilder(\n      animation: _glowAnimation,\n      builder: (context, _) {\n        return Container(\n          width: 290,\n          height: 180,\n          decoration: BoxDecoration(\n            color: const Color(0xFF131313),\n            borderRadius: BorderRadius.circular(16),\n            border: Border.all(\n              color: widget.pulseColor.withValues(alpha: 0.3 + (_controller.value * 0.5)),\n              width: 1.5,\n            ),\n            boxShadow: [\n              BoxShadow(\n                color: widget.pulseColor.withValues(alpha: 0.2 + (_controller.value * 0.25)),\n                blurRadius: _glowAnimation.value,\n                spreadRadius: 1,\n              ),\n            ],\n          ),\n          child: widget.child,\n        );\n      },\n    );\n  }\n}"
  },
  "kinetic-marquee": {
    "id": "kinetic-marquee",
    "name": "Kinetic Marquee Banner",
    "category": "text",
    "description": "Smooth, hardware-accelerated horizontal kinetic typography banner with infinite looping and pause-on-hover.",
    "defaultProps": {
      "message": "MOTION FOR FLUTTER • DARTNOVA 1.0 • ZERO PUB DEPENDENCIES • 60-120 FPS NATIVE",
      "speed": 12
    },
    "controls": [
      {
        "type": "text",
        "label": "Marquee Text",
        "prop": "message"
      },
      {
        "type": "slider",
        "label": "Loop Speed (s)",
        "prop": "speed",
        "min": 6,
        "max": 24,
        "step": 2,
        "unit": "s"
      }
    ],
    "params": [
      {
        "name": "text",
        "type": "String",
        "defaultVal": "'...'",
        "description": "Content string to repeat in ticker"
      },
      {
        "name": "velocity",
        "type": "double",
        "defaultVal": "50.0",
        "description": "Scroll translation speed factor"
      }
    ],
    "notes": "Leverages continuous ScrollController translation driven by a looping AnimationController.",
    "flutterSnippet": "KineticMarquee(\n  text: 'MOTION FOR FLUTTER • DARTNOVA 1.0',\n  velocity: 50.0,\n)",
    "flutterFullCode": "import 'package:flutter/material.dart';\n\nclass KineticMarquee extends StatefulWidget {\n  final String text;\n  final TextStyle? style;\n  final double velocity;\n\n  const KineticMarquee({\n    super.key,\n    required this.text,\n    this.style,\n    this.velocity = 50.0,\n  });\n\n  @override\n  State<KineticMarquee> createState() => _KineticMarqueeState();\n}\n\nclass _KineticMarqueeState extends State<KineticMarquee> with SingleTickerProviderStateMixin {\n  late ScrollController _scrollController;\n  late AnimationController _animationController;\n\n  @override\n  void initState() {\n    super.initState();\n    _scrollController = ScrollController();\n    _animationController = AnimationController(\n      vsync: this,\n      duration: const Duration(seconds: 10),\n    )..addListener(_scroll);\n\n    WidgetsBinding.instance.addPostFrameCallback((_) {\n      _startScrolling();\n    });\n  }\n\n  void _startScrolling() {\n    _animationController.repeat();\n  }\n\n  void _scroll() {\n    if (_scrollController.hasClients) {\n      final maxScroll = _scrollController.position.maxScrollExtent;\n      final current = _animationController.value * maxScroll;\n      _scrollController.jumpTo(current);\n    }\n  }\n\n  @override\n  void dispose() {\n    _animationController.dispose();\n    _scrollController.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    final textStyle = widget.style ??\n        const TextStyle(\n          color: Colors.white,\n          fontSize: 22,\n          fontWeight: FontWeight.bold,\n          letterSpacing: 1.2,\n        );\n\n    return MouseRegion(\n      onEnter: (_) => _animationController.stop(),\n      onExit: (_) => _animationController.repeat(),\n      child: SingleChildScrollView(\n        controller: _scrollController,\n        scrollDirection: Axis.horizontal,\n        physics: const NeverScrollableScrollPhysics(),\n        child: Row(\n          children: List.generate(10, (index) {\n            return Row(\n              mainAxisSize: MainAxisSize.min,\n              children: [\n                Text(widget.text, style: textStyle),\n                const Padding(\n                  padding: EdgeInsets.symmetric(horizontal: 16),\n                  child: Text('•', style: TextStyle(color: Color(0xFFC5FF35), fontSize: 20)),\n                ),\n              ],\n            );\n          }),\n        ),\n      ),\n    );\n  }\n}"
  },
  "neon-gauge": {
    "id": "neon-gauge",
    "name": "Procedural Neon Gauge",
    "category": "charts",
    "description": "Hardware-accelerated procedural radial meter with glowing neon stroke sweep and digital percentage readout.",
    "defaultProps": {
      "percent": 85
    },
    "controls": [
      {
        "type": "slider",
        "label": "Progress (%)",
        "prop": "percent",
        "min": 10,
        "max": 100,
        "step": 5,
        "unit": "%"
      }
    ],
    "params": [
      {
        "name": "value",
        "type": "double",
        "defaultVal": "0.75",
        "description": "Normalized gauge percentage (0.0 to 1.0)"
      },
      {
        "name": "neonColor",
        "type": "Color",
        "defaultVal": "Color(0xFFC5FF35)",
        "description": "Arc stroke & glow color"
      }
    ],
    "notes": "Draws dual arcs with Canvas.drawArc and StrokeCap.round for high-precision procedural rendering.",
    "flutterSnippet": "ProceduralNeonGauge(\n  value: 0.85,\n  neonColor: const Color(0xFFC5FF35),\n)",
    "flutterFullCode": "import 'dart:math';\nimport 'package:flutter/material.dart';\n\nclass ProceduralNeonGauge extends StatefulWidget {\n  final double value; // 0.0 to 1.0\n  final Color neonColor;\n\n  const ProceduralNeonGauge({\n    super.key,\n    this.value = 0.75,\n    this.neonColor = const Color(0xFFC5FF35),\n  });\n\n  @override\n  State<ProceduralNeonGauge> createState() => _ProceduralNeonGaugeState();\n}\n\nclass _ProceduralNeonGaugeState extends State<ProceduralNeonGauge> with SingleTickerProviderStateMixin {\n  late AnimationController _controller;\n  late Animation<double> _valueAnimation;\n\n  @override\n  void initState() {\n    super.initState();\n    _controller = AnimationController(\n      vsync: this,\n      duration: const Duration(milliseconds: 1200),\n    );\n    _valueAnimation = Tween<double>(begin: 0.0, end: widget.value).animate(\n      CurvedAnimation(parent: _controller, curve: Curves.easeOutBack),\n    );\n    _controller.forward();\n  }\n\n  @override\n  void didUpdateWidget(covariant ProceduralNeonGauge oldWidget) {\n    super.didUpdateWidget(oldWidget);\n    if (oldWidget.value != widget.value) {\n      _valueAnimation = Tween<double>(begin: _valueAnimation.value, end: widget.value).animate(\n        CurvedAnimation(parent: _controller, curve: Curves.easeOutBack),\n      );\n      _controller.forward(from: 0.0);\n    }\n  }\n\n  @override\n  void dispose() {\n    _controller.dispose();\n    super.dispose();\n  }\n\n  @override\n  Widget build(BuildContext context) {\n    return AnimatedBuilder(\n      animation: _valueAnimation,\n      builder: (context, _) {\n        return CustomPaint(\n          size: const Size(200, 200),\n          painter: _GaugePainter(\n            progress: _valueAnimation.value,\n            color: widget.neonColor,\n          ),\n          child: SizedBox(\n            width: 200,\n            height: 200,\n            child: Center(\n              child: Column(\n                mainAxisSize: MainAxisSize.min,\n                children: [\n                  Text(\n                    '${(_valueAnimation.value * 100).toInt()}%',\n                    style: TextStyle(\n                      color: widget.neonColor,\n                      fontSize: 32,\n                      fontWeight: FontWeight.bold,\n                      fontFamily: 'monospace',\n                    ),\n                  ),\n                  const Text('FPS SPEED', style: TextStyle(color: Colors.grey, fontSize: 10, letterSpacing: 1.2)),\n                ],\n              ),\n            ),\n          ),\n        );\n      },\n    );\n  }\n}\n\nclass _GaugePainter extends CustomPainter {\n  final double progress;\n  final Color color;\n\n  _GaugePainter({required this.progress, required this.color});\n\n  @override\n  void paint(Canvas canvas, Size size) {\n    final center = size.center(Offset.zero);\n    final radius = size.width / 2 - 14;\n\n    final bgPaint = Paint()\n      ..color = const Color(0xFF222222)\n      ..style = PaintingStyle.stroke\n      ..strokeWidth = 10\n      ..strokeCap = StrokeCap.round;\n    canvas.drawArc(\n      Rect.fromCircle(center: center, radius: radius),\n      pi * 0.75,\n      pi * 1.5,\n      false,\n      bgPaint,\n    );\n\n    final activePaint = Paint()\n      ..color = color\n      ..style = PaintingStyle.stroke\n      ..strokeWidth = 10\n      ..strokeCap = StrokeCap.round;\n    canvas.drawArc(\n      Rect.fromCircle(center: center, radius: radius),\n      pi * 0.75,\n      pi * 1.5 * progress,\n      false,\n      activePaint,\n    );\n  }\n\n  @override\n  bool shouldRepaint(covariant _GaugePainter oldDelegate) =>\n      oldDelegate.progress != progress || oldDelegate.color != color;\n}\n"
  }
};

export const ROADMAP_METADATA = {
  "liquid-fill-button": {
    "id": "liquid-fill-button",
    "name": "Liquid Fill Button",
    "category": "buttons",
    "description": "Dynamic fluid wave that fills the button container geometry upon hover or tap.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "shimmer-button": {
    "id": "shimmer-button",
    "name": "Shimmer Button",
    "category": "buttons",
    "description": "High-speed iridescent light beam sweeping across button surface with specular highlights.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "elastic-bounce-button": {
    "id": "elastic-bounce-button",
    "name": "Elastic Bounce Button",
    "category": "buttons",
    "description": "Bouncy spring reaction simulating physical elastic material with natural overshoot damping.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "border-beam-button": {
    "id": "border-beam-button",
    "name": "Border Beam Button",
    "category": "buttons",
    "description": "Luminous light particle that travels continuously along the perimeter border of the button.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "gradient-shift-button": {
    "id": "gradient-shift-button",
    "name": "Gradient Shift Button",
    "category": "buttons",
    "description": "Smooth multi-stop linear gradient that shifts continuously along angles on user interaction.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "particle-burst-button": {
    "id": "particle-burst-button",
    "name": "Particle Burst Button",
    "category": "buttons",
    "description": "Radial explosion of multi-colored particles bursting outwards when the button is clicked.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "cyber-glitch-button": {
    "id": "cyber-glitch-button",
    "name": "Cyber Glitch Button",
    "category": "buttons",
    "description": "High-frequency horizontal slice displacement and RGB channel split jitter on interaction.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "ripple-pulse-button": {
    "id": "ripple-pulse-button",
    "name": "Ripple Pulse Button",
    "category": "buttons",
    "description": "Concentric circular waves radiating outwards from touch coordinates with smooth decay.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "gravity-tilt-button": {
    "id": "gravity-tilt-button",
    "name": "Gravity Tilt Button",
    "category": "buttons",
    "description": "3D perspective plane pitch and roll tilting dynamically towards cursor position.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "morphing-pill-button": {
    "id": "morphing-pill-button",
    "name": "Morphing Pill Button",
    "category": "buttons",
    "description": "Elongated pill button that morphs into a circular progress spinner on action dispatch.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "corner-bracket-button": {
    "id": "corner-bracket-button",
    "name": "Corner Bracket Button",
    "category": "buttons",
    "description": "Targeting reticle brackets sliding inwards from the four corners to frame text on hover.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "slide-arrow-button": {
    "id": "slide-arrow-button",
    "name": "Slide Arrow Button",
    "category": "buttons",
    "description": "Directional chevron sliding forward with an elastic spring snap when hovered.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "confetti-blast-button": {
    "id": "confetti-blast-button",
    "name": "Confetti Blast Button",
    "category": "buttons",
    "description": "Eruption of multi-colored geometric confetti squares with realistic gravity and rotation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "jelly-squeeze-button": {
    "id": "jelly-squeeze-button",
    "name": "Jelly Squeeze Button",
    "category": "buttons",
    "description": "Squash and stretch gelatin dynamics compressing on press and wobbling to a rest.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "outline-draw-button": {
    "id": "outline-draw-button",
    "name": "Outline Draw Button",
    "category": "buttons",
    "description": "Continuous vector outline stroke drawn dynamically around the button perimeter.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "floating-halo-button": {
    "id": "floating-halo-button",
    "name": "Floating Halo Button",
    "category": "buttons",
    "description": "Breathing multi-chromatic neon halo suspended beneath an elevated floating button.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "radar-sweep-button": {
    "id": "radar-sweep-button",
    "name": "Radar Sweep Button",
    "category": "buttons",
    "description": "Conic gradient radar beam scanning 360 degrees across button face with phosphor trail.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "segmented-toggle-button": {
    "id": "segmented-toggle-button",
    "name": "Segmented Toggle Button",
    "category": "buttons",
    "description": "Sliding pill capsule indicator gliding between active segment states with haptic feedback.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "split-reveal-button": {
    "id": "split-reveal-button",
    "name": "Split Reveal Button",
    "category": "buttons",
    "description": "Button surface splits vertically in half on hover, revealing an underlying action icon.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "audio-click-button": {
    "id": "audio-click-button",
    "name": "Audio Click Button",
    "category": "buttons",
    "description": "Miniature reactive equalizer bars embedded in button face jumping to click transients.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "laser-scan-button": {
    "id": "laser-scan-button",
    "name": "Laser Scan Button",
    "category": "buttons",
    "description": "Horizontal neon laser line sweeping continuously up and down across button surface.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "firefly-swarm-button": {
    "id": "firefly-swarm-button",
    "name": "Firefly Swarm Button",
    "category": "buttons",
    "description": "Orbiting luminous micro-particles buzzing around button borders in organic flight paths.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "cursor-follow-card": {
    "id": "cursor-follow-card",
    "name": "Cursor-Follow Card",
    "category": "cards",
    "description": "Dynamic illumination spotlight that follows cursor coordinates with soft radial diffusion.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "glassmorphism-card": {
    "id": "glassmorphism-card",
    "name": "Glassmorphism Card",
    "category": "cards",
    "description": "Frosted acrylic surface utilizing BackdropFilter blur and specular border highlighting.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "holographic-card": {
    "id": "holographic-card",
    "name": "Holographic Card",
    "category": "cards",
    "description": "Iridescent holographic foil with shifting rainbow color gradients responsive to pointer angle.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "spotlight-card": {
    "id": "spotlight-card",
    "name": "Spotlight Card",
    "category": "cards",
    "description": "Subtle high-contrast spotlight revealing hidden micro-details and textures under cursor.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "floating-card": {
    "id": "floating-card",
    "name": "Floating Elevation Card",
    "category": "cards",
    "description": "Gentle vertical levitation animation paired with dynamic soft shadow expansion.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "flip-profile-card": {
    "id": "flip-profile-card",
    "name": "Flip Profile Card",
    "category": "cards",
    "description": "Full 180-degree 3D flip card alternating between profile avatar and detailed specifications.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "expandable-card": {
    "id": "expandable-card",
    "name": "Expandable Card",
    "category": "cards",
    "description": "Smooth height and width interpolation unlocking secondary controls and deep content.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "isometric-layer-card": {
    "id": "isometric-layer-card",
    "name": "Isometric Layer Card",
    "category": "cards",
    "description": "Card body splits into 3 floating isometric planes with staggered vertical separation on hover.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "frosted-glass-card": {
    "id": "frosted-glass-card",
    "name": "Frosted Glass Card",
    "category": "cards",
    "description": "Deep Gaussian backdrop refraction coupled with dynamic translucent border luminance.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "glitch-reveal-card": {
    "id": "glitch-reveal-card",
    "name": "Glitch Reveal Card",
    "category": "cards",
    "description": "Cybernetic card with momentary horizontal scanline slices revealing hidden metadata.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "depth-perspective-card": {
    "id": "depth-perspective-card",
    "name": "Depth Perspective Card",
    "category": "cards",
    "description": "Matrix4 3D transform applying pitch and roll rotation proportional to pointer position.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "accordion-fold-card": {
    "id": "accordion-fold-card",
    "name": "Accordion Fold Card",
    "category": "cards",
    "description": "Multi-tiered vertical card that unfolds its lower compartments like an accordion bellows.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "mesh-gradient-card": {
    "id": "mesh-gradient-card",
    "name": "Mesh Gradient Card",
    "category": "cards",
    "description": "Multi-point organic mesh gradient flowing smoothly underneath translucent card typography.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "swipeable-stack-card": {
    "id": "swipeable-stack-card",
    "name": "Swipeable Stack Card",
    "category": "cards",
    "description": "Interactive card deck where the topmost card can be dragged, rotated, and dismissed.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "neon-outline-card": {
    "id": "neon-outline-card",
    "name": "Neon Outline Card",
    "category": "cards",
    "description": "Electroluminescent neon glow pulse wrapping the outer boundary of dark glass surface.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "shimmer-sheen-card": {
    "id": "shimmer-sheen-card",
    "name": "Shimmer Sheen Card",
    "category": "cards",
    "description": "High-speed diagonal specular light beam gliding continuously across glossy card face.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "magnifier-zoom-card": {
    "id": "magnifier-zoom-card",
    "name": "Magnifier Zoom Card",
    "category": "cards",
    "description": "Virtual optical loupe magnifying card typography and graphics under cursor locus.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "parchment-peel-card": {
    "id": "parchment-peel-card",
    "name": "Parchment Peel Card",
    "category": "cards",
    "description": "Corner curling animation with simulated paper drop shadow revealing underside info.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "kinetic-tilt-card": {
    "id": "kinetic-tilt-card",
    "name": "Kinetic Tilt Card",
    "category": "cards",
    "description": "Inertial spring physics card with heavy mass damping settling gently after drag releases.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "border-trail-card": {
    "id": "border-trail-card",
    "name": "Border Trail Card",
    "category": "cards",
    "description": "Blazing neon light particle tracing the rounded rectangle perimeter in infinite loop.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "reveal-drawer-card": {
    "id": "reveal-drawer-card",
    "name": "Reveal Drawer Card",
    "category": "cards",
    "description": "Hidden lower utility tray that glides downward smoothly upon cursor engagement.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "cuboid-flip-card": {
    "id": "cuboid-flip-card",
    "name": "Cuboid Flip Card",
    "category": "cards",
    "description": "3D cuboid block rolling 90 degrees around Y-axis to expose alternative data facet.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "liquid-portal-card": {
    "id": "liquid-portal-card",
    "name": "Liquid Portal Card",
    "category": "cards",
    "description": "Swirling circular chromatic liquid vortex expanding inside the center of card body.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "word-reveal": {
    "id": "word-reveal",
    "name": "Word Reveal Animation",
    "category": "text",
    "description": "Words cascading in sequence with gentle upward translation and opacity fading.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "gradient-flow-text": {
    "id": "gradient-flow-text",
    "name": "Gradient Flow Text",
    "category": "text",
    "description": "Animated linear gradient shader sliding across letter glyph boundaries continuously.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "glitch-text": {
    "id": "glitch-text",
    "name": "Glitch Text Effect",
    "category": "text",
    "description": "High-frequency horizontal slice displacement and RGB channel split jitter.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "scramble-text": {
    "id": "scramble-text",
    "name": "Scramble Text Decoder",
    "category": "text",
    "description": "Randomized alphanumeric glyph scramble resolving character by character into target string.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "text-wave": {
    "id": "text-wave",
    "name": "Sine Wave Text",
    "category": "text",
    "description": "Individual characters oscillating along a continuous vertical sine wave frequency.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "morphing-text": {
    "id": "morphing-text",
    "name": "Morphing Text Transition",
    "category": "text",
    "description": "Seamless blur cross-dissolve transitioning between multiple promotional phrases.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "neon-flicker-text": {
    "id": "neon-flicker-text",
    "name": "Neon Flicker Text",
    "category": "text",
    "description": "Authentic gas-discharge neon tube with intermittent phosphor voltage flickering.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "3d-text-extrusion": {
    "id": "3d-text-extrusion",
    "name": "3D Text Extrusion",
    "category": "text",
    "description": "Multi-layer isometric text extrusion casting dynamic ambient occlusion drop shadow.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "split-character-stagger": {
    "id": "split-character-stagger",
    "name": "Split Character Stagger",
    "category": "text",
    "description": "Characters alternating entry from top and bottom coordinates into balanced baseline.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "blur-focus-text": {
    "id": "blur-focus-text",
    "name": "Blur Focus Text",
    "category": "text",
    "description": "Text resolving from a heavy Gaussian defocus state into pin-sharp optical clarity.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "kinetic-counter-text": {
    "id": "kinetic-counter-text",
    "name": "Kinetic Odometer Counter",
    "category": "text",
    "description": "Mechanical roller wheel spinning digits vertically with spring-loaded deceleration.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "mask-clip-text": {
    "id": "mask-clip-text",
    "name": "Mask Clip Video Text",
    "category": "text",
    "description": "Typography serving as an alpha mask revealing vibrant flowing background graphics.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "vaporwave-gradient-text": {
    "id": "vaporwave-gradient-text",
    "name": "Vaporwave Gradient Text",
    "category": "text",
    "description": "Pastel magenta-to-cyan 80s gradient shimmering smoothly across typography.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "smoke-dissolve-text": {
    "id": "smoke-dissolve-text",
    "name": "Smoke Dissolve Text",
    "category": "text",
    "description": "Letter glyphs breaking apart into wisps of swirling volumetric smoke on click.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "matrix-decode-text": {
    "id": "matrix-decode-text",
    "name": "Matrix Glyph Decoder",
    "category": "text",
    "description": "High-speed green matrix glyph waterfall stabilizing into readable plaintext message.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bouncing-letters-text": {
    "id": "bouncing-letters-text",
    "name": "Bouncing Letters Text",
    "category": "text",
    "description": "Interactive character string reacting to cursor collisions with playful elastic bounce.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "laser-burn-text": {
    "id": "laser-burn-text",
    "name": "Laser Burn Text",
    "category": "text",
    "description": "Incandescent laser sparks tracing vector glyph strokes across a dark titanium plate.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "typewriter-cursor-text": {
    "id": "typewriter-cursor-text",
    "name": "Typewriter Block Cursor",
    "category": "text",
    "description": "Classic mechanical terminal typewriter sequence with solid blinking rectangle block.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "curved-path-text": {
    "id": "curved-path-text",
    "name": "Curved Path Kinetic Text",
    "category": "text",
    "description": "Text string animated continuously along an undulating mathematical sine bezier curve.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "rotary-dial-text": {
    "id": "rotary-dial-text",
    "name": "Rotary Dial 3D Text",
    "category": "text",
    "description": "Words revolving around an invisible 3D cylinder carousel with perspective curvature.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "chromatic-zoom-text": {
    "id": "chromatic-zoom-text",
    "name": "Chromatic Zoom Text",
    "category": "text",
    "description": "High-impact scale punch accompanied by transient red-cyan chromatic aberration flares.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "aurora-glow-text": {
    "id": "aurora-glow-text",
    "name": "Aurora Glow Typography",
    "category": "text",
    "description": "Ethereal northern lights luminescence wavering dynamically behind dark letter shapes.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "orbit-loader": {
    "id": "orbit-loader",
    "name": "Orbit Rings Spinner",
    "category": "loaders",
    "description": "Triple concentric planetary orbital rings rotating along distinct axes.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "particle-loader": {
    "id": "particle-loader",
    "name": "Swirling Particle Swarm",
    "category": "loaders",
    "description": "Centripetal swarm of luminous particles circulating around focal point.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "liquid-loader": {
    "id": "liquid-loader",
    "name": "Liquid Blob Loader",
    "category": "loaders",
    "description": "Organic metaball fluid droplets merging and parting via distance field calculations.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "circular-progress-ring": {
    "id": "circular-progress-ring",
    "name": "Circular Progress Ring",
    "category": "loaders",
    "description": "Neon arc gradient ring with smooth percentage interpolation and round stroke caps.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "wave-loader": {
    "id": "wave-loader",
    "name": "Waveform Loader",
    "category": "loaders",
    "description": "Vertical frequency bars pulsating sequentially to emulate fluid audio waves.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "dot-matrix-loader": {
    "id": "dot-matrix-loader",
    "name": "Dot Matrix Loader",
    "category": "loaders",
    "description": "3x3 grid of dots pulsing and fading in circular clockwise domino cascade.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "morphing-blob-loader": {
    "id": "morphing-blob-loader",
    "name": "Morphing Blob Loader",
    "category": "loaders",
    "description": "Smooth closed cubic bezier blob deforming its control vertices smoothly in continuous loop.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "segmented-progress-bar": {
    "id": "segmented-progress-bar",
    "name": "Segmented Progress Bar",
    "category": "loaders",
    "description": "Discrete futuristic energy segments illuminating sequentially to indicate task loading.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-number-counter": {
    "id": "animated-number-counter",
    "name": "Animated Number Counter",
    "category": "loaders",
    "description": "Digital percentage metric rolling from 0 to 100 with ease-out cubic deceleration.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "quantum-spinner-loader": {
    "id": "quantum-spinner-loader",
    "name": "Quantum Spinner Loader",
    "category": "loaders",
    "description": "Triple interlocking electron orbits revolving around pulsating core particle.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "liquid-hourglass-loader": {
    "id": "liquid-hourglass-loader",
    "name": "Liquid Hourglass Loader",
    "category": "loaders",
    "description": "Stylized glass vessel dripping luminous liquid droplets from upper chamber to lower.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "radar-sweep-loader": {
    "id": "radar-sweep-loader",
    "name": "Radar Sweep Loader",
    "category": "loaders",
    "description": "Military circular grid with neon green rotating beam revealing blips.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "dna-helix-loader": {
    "id": "dna-helix-loader",
    "name": "DNA Helix Loader",
    "category": "loaders",
    "description": "Double helix sine strands oscillating with dynamic horizontal bridge rungs.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "gear-mesh-loader": {
    "id": "gear-mesh-loader",
    "name": "Gear Mesh Loader",
    "category": "loaders",
    "description": "Pair of precision intermeshed mechanical gears turning in synchronized harmony.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "cube-grid-loader": {
    "id": "cube-grid-loader",
    "name": "Cube Grid Loader",
    "category": "loaders",
    "description": "3x3 array of cubes flipping 90 degrees sequentially in diagonal wave motion.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "infinity-loop-loader": {
    "id": "infinity-loop-loader",
    "name": "Infinity Loop Loader",
    "category": "loaders",
    "description": "Glowing particle beam traveling effortlessly along a figure-eight infinity path.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pacman-chomp-loader": {
    "id": "pacman-chomp-loader",
    "name": "Pacman Chomp Loader",
    "category": "loaders",
    "description": "Playful yellow chomping character gobbling up pulsating food pellets.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "fidget-spinner-loader": {
    "id": "fidget-spinner-loader",
    "name": "Fidget Spinner Loader",
    "category": "loaders",
    "description": "Tri-lobe aerodynamic spinner with inertial flick momentum and rotational decay.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "battery-charge-loader": {
    "id": "battery-charge-loader",
    "name": "Battery Charge Loader",
    "category": "loaders",
    "description": "Transparent battery cell filling up with vibrant green energy and electrical bolts.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "audio-equalizer-loader": {
    "id": "audio-equalizer-loader",
    "name": "Audio Equalizer Loader",
    "category": "loaders",
    "description": "Dynamic multi-bar spectrum analyzer bouncing rhythmically to procedural beat.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "concentric-ripple-loader": {
    "id": "concentric-ripple-loader",
    "name": "Concentric Ripple Loader",
    "category": "loaders",
    "description": "Multiple concentric ring shockwaves expanding smoothly from central hub.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pulse-ring-loader": {
    "id": "pulse-ring-loader",
    "name": "Pulse Ring Loader",
    "category": "loaders",
    "description": "Ethereal glowing halo rings breathing and radiating outwards in hypnotic rhythm.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "hypnotic-spiral-loader": {
    "id": "hypnotic-spiral-loader",
    "name": "Hypnotic Spiral Loader",
    "category": "loaders",
    "description": "Archimedean spiral rotating continuously to create deep optical tunnel illusion.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bar-shuffler-loader": {
    "id": "bar-shuffler-loader",
    "name": "Bar Shuffler Loader",
    "category": "loaders",
    "description": "Staggered vertical rounded pills shuffling heights in graceful sine wave motion.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "digital-clock-loader": {
    "id": "digital-clock-loader",
    "name": "Digital Dial Loader",
    "category": "loaders",
    "description": "High-speed circular needle sweeping across calibrated radial tick marks.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-bottom-nav": {
    "id": "animated-bottom-nav",
    "name": "Animated Bottom Navigation",
    "category": "navigation",
    "description": "Bouncing icon transitions and sliding active indicator pill for mobile viewports.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "floating-dock": {
    "id": "floating-dock",
    "name": "Mac OS Floating Dock",
    "category": "navigation",
    "description": "Proximity magnification algorithm scaling neighboring icons via Gaussian distance curve.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "expanding-menu": {
    "id": "expanding-menu",
    "name": "Expanding Speed Dial",
    "category": "navigation",
    "description": "FAB expanding into a staggered fan of secondary action triggers with rotation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "radial-menu": {
    "id": "radial-menu",
    "name": "Radial Menu",
    "category": "navigation",
    "description": "360-degree circular menu bursting from center origin with angular item positioning.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "morphing-hamburger": {
    "id": "morphing-hamburger",
    "name": "Morphing Hamburger Icon",
    "category": "navigation",
    "description": "Triple horizontal lines morphing cleanly into an X close mark using transform rotation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-sidebar": {
    "id": "animated-sidebar",
    "name": "Animated Sidebar Drawer",
    "category": "navigation",
    "description": "Smooth sliding lateral navigation panel with spring damping and backdrop scrim.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pill-tab-switcher": {
    "id": "pill-tab-switcher",
    "name": "Pill Tab Switcher",
    "category": "navigation",
    "description": "Sliding rounded pill background interpolating smoothly between category tabs.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "breadcrumb-reveal": {
    "id": "breadcrumb-reveal",
    "name": "Breadcrumb Path Reveal",
    "category": "navigation",
    "description": "Cascading hierarchical breadcrumb items revealing with chevron separators.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "elastic-bottom-bar": {
    "id": "elastic-bottom-bar",
    "name": "Elastic Curve Bottom Bar",
    "category": "navigation",
    "description": "SVG curve dipping dynamically towards active navigation icon with liquid fluid feel.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "circular-speed-dial": {
    "id": "circular-speed-dial",
    "name": "Circular Speed Dial",
    "category": "navigation",
    "description": "Floating button distributing circular micro-action pills along a 180-degree top arc.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "magic-indicator-nav": {
    "id": "magic-indicator-nav",
    "name": "Magic Indicator Nav",
    "category": "navigation",
    "description": "Liquid active indicator shape-shifting its width and position between uneven tab labels.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bubble-tab-nav": {
    "id": "bubble-tab-nav",
    "name": "Bubble Pop Tab Nav",
    "category": "navigation",
    "description": "Translucent bubble expanding with spring bounce to envelop the currently active icon.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "mega-menu-cascade": {
    "id": "mega-menu-cascade",
    "name": "Mega Menu Cascade",
    "category": "navigation",
    "description": "Multi-column architectural category dropdown panel cascading into view with blur.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bottom-sheet-nav": {
    "id": "bottom-sheet-nav",
    "name": "Bottom Sheet Navigation",
    "category": "navigation",
    "description": "Expandable swipeable bottom drawer hosting rich nested multi-tab sub-navigation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "carousel-indicator-nav": {
    "id": "carousel-indicator-nav",
    "name": "Snake Carousel Indicator",
    "category": "navigation",
    "description": "Stretching snake pill tracking carousel slide position with elastic length deformation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "drawer-morph-nav": {
    "id": "drawer-morph-nav",
    "name": "3D Perspective Drawer Nav",
    "category": "navigation",
    "description": "Side navigation panel that rotates and scales main content canvas into 3D background plane.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "floating-pill-dock": {
    "id": "floating-pill-dock",
    "name": "Floating Pill Dock",
    "category": "navigation",
    "description": "Compact floating glass pill housing core action icons with subtle proximity glow.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "segmented-control-nav": {
    "id": "segmented-control-nav",
    "name": "iOS Segmented Control",
    "category": "navigation",
    "description": "Tactile dual-state segmented switch with sliding frosted thumb and crisp tactile click.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "staggered-tree-nav": {
    "id": "staggered-tree-nav",
    "name": "Staggered Tree Hierarchy",
    "category": "navigation",
    "description": "Collapsible folder file tree with animated branch indent lines and chevron rotation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "sticky-header-morph": {
    "id": "sticky-header-morph",
    "name": "Sticky Header Morph Bar",
    "category": "navigation",
    "description": "Volumetric hero banner shrinking dynamically into a sleek compact glass navigation bar on scroll.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "magnetic-menu-item": {
    "id": "magnetic-menu-item",
    "name": "Magnetic Menu Links",
    "category": "navigation",
    "description": "Navigation link typography and bullet nodes gently tugged towards nearby cursor coordinates.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "corner-fab-menu": {
    "id": "corner-fab-menu",
    "name": "Corner Anchor Speed Menu",
    "category": "navigation",
    "description": "Bottom-right corner anchor radiating out a quarter-circle quadrant of contextual shortcuts.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "slide-indicator-tabs": {
    "id": "slide-indicator-tabs",
    "name": "Sliding Underline Tabs",
    "category": "navigation",
    "description": "Continuous horizontal neon line gliding effortlessly under the active tab title.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pie-menu-wheel": {
    "id": "pie-menu-wheel",
    "name": "8-Sector Pie Menu Wheel",
    "category": "navigation",
    "description": "Circular radial dial dividing 360-degree space into 8 clickable pie slice commands.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "fade-through-transition": {
    "id": "fade-through-transition",
    "name": "Fade Through Transition",
    "category": "transitions",
    "description": "Material Design cross-fade where outgoing element scales down and fades out before incoming element appears.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "shared-axis-transition": {
    "id": "shared-axis-transition",
    "name": "Shared Axis Transition",
    "category": "transitions",
    "description": "Coordinated translation along X, Y, or Z axis establishing spatial relationship between screens.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "hero-image-transition": {
    "id": "hero-image-transition",
    "name": "Hero Image Transition",
    "category": "transitions",
    "description": "Seamless bounding box expansion flying an image thumbnail from grid into full-bleed header.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "cube-transition-3d": {
    "id": "cube-transition-3d",
    "name": "3D Cube Page Turn",
    "category": "transitions",
    "description": "Pages mapping onto adjacent faces of a 3D revolving cube rotating around Y-axis.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "diagonal-wipe": {
    "id": "diagonal-wipe",
    "name": "Diagonal Wipe Transition",
    "category": "transitions",
    "description": "Angled linear mask boundary wiping across the viewport to unveil next screen.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "zoom-page-transition": {
    "id": "zoom-page-transition",
    "name": "Zoom Page Transition",
    "category": "transitions",
    "description": "Deep focal camera zoom scaling outgoing route up into oblivion while destination scales up from center.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "slide-fade-route": {
    "id": "slide-fade-route",
    "name": "Slide and Fade Route",
    "category": "transitions",
    "description": "Crisp horizontal slide offset synchronized with opacity ramp for fluid navigation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "morphing-container-transition": {
    "id": "morphing-container-transition",
    "name": "Morphing Container Transition",
    "category": "transitions",
    "description": "Compact card bounding box fluidly morphing into a full-screen modal scaffold.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "liquid-page-transition": {
    "id": "liquid-page-transition",
    "name": "Liquid Page Transition",
    "category": "transitions",
    "description": "Organic viscous wave curve sweeping across viewport to reveal underlying page layer.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "curtain-split-transition": {
    "id": "curtain-split-transition",
    "name": "Curtain Split Transition",
    "category": "transitions",
    "description": "Center vertical seam parting laterally outward to reveal incoming route content.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "iris-circle-transition": {
    "id": "iris-circle-transition",
    "name": "Iris Circle Transition",
    "category": "transitions",
    "description": "Camera lens aperture circle expanding radially outwards from click coordinate.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "shutter-blind-transition": {
    "id": "shutter-blind-transition",
    "name": "Shutter Blind Transition",
    "category": "transitions",
    "description": "Horizontal Venetian blind slats rotating 180 degrees in unison to reveal next screen.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "origami-fold-transition": {
    "id": "origami-fold-transition",
    "name": "Origami Fold Transition",
    "category": "transitions",
    "description": "Geometric paper plane folding along 45-degree diagonal crease lines.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pixelate-dissolve-transition": {
    "id": "pixelate-dissolve-transition",
    "name": "Pixelate Dissolve Transition",
    "category": "transitions",
    "description": "Screen resolving into coarse mosaic pixels before re-clustering into next layout.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "circular-mask-wipe": {
    "id": "circular-mask-wipe",
    "name": "Circular Mask Wipe",
    "category": "transitions",
    "description": "Growing circular clip mask revealing destination page from focal action origin.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "flip-page-book": {
    "id": "flip-page-book",
    "name": "Flip Page Book Turn",
    "category": "transitions",
    "description": "Realistic book page turning with physical curl geometry and realistic spine shadow.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "push-slide-parallax": {
    "id": "push-slide-parallax",
    "name": "Push Slide Parallax",
    "category": "transitions",
    "description": "Incoming view pushes outgoing view offscreen with distinct speed multipliers for depth.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "vertical-accordion-wipe": {
    "id": "vertical-accordion-wipe",
    "name": "Vertical Accordion Wipe",
    "category": "transitions",
    "description": "Vertical accordion compression collapsing current screen while expanding destination.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "kaleidoscope-transition": {
    "id": "kaleidoscope-transition",
    "name": "Kaleidoscope Transition",
    "category": "transitions",
    "description": "Symmetrical mirrored facets rotating dynamically during screen transition.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "burn-through-transition": {
    "id": "burn-through-transition",
    "name": "Burn Through Transition",
    "category": "transitions",
    "description": "Incandescent embers eating away at screen surface to expose underlying route.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "glitch-tear-transition": {
    "id": "glitch-tear-transition",
    "name": "Glitch Tear Transition",
    "category": "transitions",
    "description": "Horizontal screen tearing with transient RGB channel splitting.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "vortex-spin-transition": {
    "id": "vortex-spin-transition",
    "name": "Vortex Spin Transition",
    "category": "transitions",
    "description": "Centripetal whirlpool rotation sucking current view into focal point.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "card-shuffle-transition": {
    "id": "card-shuffle-transition",
    "name": "Card Shuffle Transition",
    "category": "transitions",
    "description": "Routes behaving like cards in a deck sliding over each other with tilt.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "elastic-scale-transition": {
    "id": "elastic-scale-transition",
    "name": "Elastic Scale Transition",
    "category": "transitions",
    "description": "Page pops into view with spring overshoot before damping to rest.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "tunnel-dive-transition": {
    "id": "tunnel-dive-transition",
    "name": "Tunnel Dive Transition",
    "category": "transitions",
    "description": "Camera dives through infinite perspective tunnel straight into new route.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "spring-modal": {
    "id": "spring-modal",
    "name": "Spring Modal Dialog",
    "category": "overlays",
    "description": "Bouncy spring dialog with overshoot damping and blurred backdrop scrim.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bottom-sheet-slide": {
    "id": "bottom-sheet-slide",
    "name": "Bottom Sheet Slide",
    "category": "overlays",
    "description": "Draggable bottom drawer with inertial snap points and modal barrier scrim.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "expandable-bottom-sheet": {
    "id": "expandable-bottom-sheet",
    "name": "Expandable Bottom Sheet",
    "category": "overlays",
    "description": "Multi-stage bottom sheet expanding between peek height, half screen, and full viewport.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "blur-backdrop-dialog": {
    "id": "blur-backdrop-dialog",
    "name": "Blur Backdrop Dialog",
    "category": "overlays",
    "description": "High-contrast frosted glass dialog casting deep Gaussian blur across ambient background.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "fullscreen-modal-reveal": {
    "id": "fullscreen-modal-reveal",
    "name": "Fullscreen Modal Reveal",
    "category": "overlays",
    "description": "Full-bleed viewport takeover expanding outward from origin button coordinates.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "toast-pop-in": {
    "id": "toast-pop-in",
    "name": "Toast Notification Pop-In",
    "category": "overlays",
    "description": "Floating notification pill dropping in with elastic overshoot and auto-dismiss timer.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "snackbar-slide": {
    "id": "snackbar-slide",
    "name": "Snackbar Slide & Dismiss",
    "category": "overlays",
    "description": "Bottom status bar sliding upward with action button and swipe-to-dismiss gesture.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "popover-morph": {
    "id": "popover-morph",
    "name": "Popover Bubble Morph",
    "category": "overlays",
    "description": "Contextual popover anchoring to target with animated pointer triangle arrow.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "notification-stack": {
    "id": "notification-stack",
    "name": "Cascading Notification Stack",
    "category": "overlays",
    "description": "Layered notification deck with vertical offset and scale decay between queue items.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "floating-action-sheet": {
    "id": "floating-action-sheet",
    "name": "Floating Action Sheet",
    "category": "overlays",
    "description": "iOS style action sheet rising from lower boundary with rubber bounce damping.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "spotlight-walkthrough": {
    "id": "spotlight-walkthrough",
    "name": "Spotlight Walkthrough Tour",
    "category": "overlays",
    "description": "Hole-punch circular spotlight cutting through dark scrim to guide user focus.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "dropdown-bubble-menu": {
    "id": "dropdown-bubble-menu",
    "name": "Dropdown Bubble Arrow Menu",
    "category": "overlays",
    "description": "Speech bubble menu anchoring to button with smooth scale expansion from corner.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "banner-alert-slide": {
    "id": "banner-alert-slide",
    "name": "Banner Alert Top Slide",
    "category": "overlays",
    "description": "Full-width urgent notification ribbon sliding down from top header edge.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "magnetic-cursor-tooltip": {
    "id": "magnetic-cursor-tooltip",
    "name": "Magnetic Cursor Tooltip",
    "category": "overlays",
    "description": "Sleek black glass tooltip capsule tracking pointer with spring latency delay.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "slide-panel-drawer": {
    "id": "slide-panel-drawer",
    "name": "Slide-out Inspector Drawer",
    "category": "overlays",
    "description": "Right-side property inspector panel sliding in with shadow blur separation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "interactive-dialog-shake": {
    "id": "interactive-dialog-shake",
    "name": "Interactive Dialog Shake",
    "category": "overlays",
    "description": "Modal window oscillating with rapid horizontal shake on validation error.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "toast-stack-queue": {
    "id": "toast-stack-queue",
    "name": "Toast Stack Multi-Queue",
    "category": "overlays",
    "description": "Sequential toasts stacking neatly on top of each other with auto-eviction.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "radial-context-overlay": {
    "id": "radial-context-overlay",
    "name": "Radial Context Menu",
    "category": "overlays",
    "description": "Circular radial options fan popping directly beneath right-click or long-press location.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "blur-lightbox-gallery": {
    "id": "blur-lightbox-gallery",
    "name": "Blur Lightbox Media View",
    "category": "overlays",
    "description": "Media asset elevating to center viewport while backdrop blurs to darkness.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "fab-speed-dial-overlay": {
    "id": "fab-speed-dial-overlay",
    "name": "Speed Dial Barrier Scrim",
    "category": "overlays",
    "description": "Translucent barrier dimming background while floating action sub-buttons deploy.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "command-palette-modal": {
    "id": "command-palette-modal",
    "name": "Command Palette Spotlight",
    "category": "overlays",
    "description": "Keyboard-first command search bar with instant autocomplete list and glass backdrop.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "floating-pip-window": {
    "id": "floating-pip-window",
    "name": "Picture-in-Picture Mini Overlay",
    "category": "overlays",
    "description": "Draggable mini window docking smoothly to screen corners with magnetic attraction.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "confetti-modal-burst": {
    "id": "confetti-modal-burst",
    "name": "Confetti Modal Celebration",
    "category": "overlays",
    "description": "Success confirmation dialog erupting with celebratory multi-color confetti.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "peeking-drawer-tab": {
    "id": "peeking-drawer-tab",
    "name": "Peeking Drawer Edge Tab",
    "category": "overlays",
    "description": "Miniature pill handle peeking from side of screen that unfolds into drawer.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bottom-snack-undo": {
    "id": "bottom-snack-undo",
    "name": "Bottom Snack with Undo Ring",
    "category": "overlays",
    "description": "Dismissible snackbar containing circular SVG progress timer for reversible actions.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "rubber-band-drag": {
    "id": "rubber-band-drag",
    "name": "Rubber Band Drag",
    "category": "gestures",
    "description": "Logarithmic resistance damping dragging elements beyond viewport boundaries.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "spring-drag-object": {
    "id": "spring-drag-object",
    "name": "Spring-Physics Drag Object",
    "category": "gestures",
    "description": "Draggable element tethered to anchor with second-order spring dynamics.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "swipe-carousel": {
    "id": "swipe-carousel",
    "name": "Swipeable Carousel Deck",
    "category": "gestures",
    "description": "Horizontal gesture carousel snapping to nearest card with velocity estimation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pull-to-refresh": {
    "id": "pull-to-refresh",
    "name": "Elastic Pull-to-Refresh",
    "category": "gestures",
    "description": "Elastic cord pulling downwards to reveal rotating progress indicator.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "draggable-floating-widget": {
    "id": "draggable-floating-widget",
    "name": "Draggable Floating Widget",
    "category": "gestures",
    "description": "Freeform draggable widget that snaps to nearest screen edge upon release.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "inertial-scrolling": {
    "id": "inertial-scrolling",
    "name": "Inertial Momentum Scroll",
    "category": "gestures",
    "description": "Smooth kinetic list scrolling with natural exponential friction decay.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "elastic-overscroll": {
    "id": "elastic-overscroll",
    "name": "Elastic Overscroll Glow",
    "category": "gestures",
    "description": "Container stretching vertically when dragged past scroll limit with rubber bounce.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "swipe-reveal-actions": {
    "id": "swipe-reveal-actions",
    "name": "Swipe-to-Reveal Actions",
    "category": "gestures",
    "description": "List row swiping left or right to expose actionable delete and archive buttons.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "gesture-driven-reveal": {
    "id": "gesture-driven-reveal",
    "name": "Gesture-Driven Reveal",
    "category": "gestures",
    "description": "Dragging curtain layer horizontally to interactively scrub between dual views.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pinch-to-zoom-target": {
    "id": "pinch-to-zoom-target",
    "name": "Pinch to Zoom Target",
    "category": "gestures",
    "description": "Two-finger multitouch gesture scaling image with clamped boundary bounds.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pan-tilt-surface": {
    "id": "pan-tilt-surface",
    "name": "Pan Tilt 3D Surface",
    "category": "gestures",
    "description": "Touch pan vector tilting card on 3D X/Y axes proportional to finger displacement.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "flick-dismiss-card": {
    "id": "flick-dismiss-card",
    "name": "Flick Dismiss Velocity Card",
    "category": "gestures",
    "description": "High-speed flick gesture ejecting card off screen with angular spin.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "gyroscope-parallax": {
    "id": "gyroscope-parallax",
    "name": "Gyroscope Tilt Parallax",
    "category": "gestures",
    "description": "Layers shifting depth parallax in response to device orientation angles.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "long-press-radial-fill": {
    "id": "long-press-radial-fill",
    "name": "Long Press Radial Fill",
    "category": "gestures",
    "description": "Concentric circular progress ring filling beneath finger until confirmation threshold.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "double-tap-heart-burst": {
    "id": "double-tap-heart-burst",
    "name": "Double Tap Heart Burst",
    "category": "gestures",
    "description": "Pulsing heart graphic popping up and fading on quick double tap.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "drag-to-reorder-grid": {
    "id": "drag-to-reorder-grid",
    "name": "Drag-to-Reorder Grid",
    "category": "gestures",
    "description": "Grid item lifting up with elevated shadow and shifting adjacent tiles on hover.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "radial-swipe-stepper": {
    "id": "radial-swipe-stepper",
    "name": "Radial Swipe Stepper",
    "category": "gestures",
    "description": "Dragging clockwise or counter-clockwise around circle to increment values.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "stretch-pull-canvas": {
    "id": "stretch-pull-canvas",
    "name": "Stretch Pull Rubber Canvas",
    "category": "gestures",
    "description": "Elastic mesh membrane deforming under touch like physical rubber fabric.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "throw-and-catch-puck": {
    "id": "throw-and-catch-puck",
    "name": "Air Hockey Puck Physics",
    "category": "gestures",
    "description": "Draggable circular puck launched with finger flick bouncing off container walls.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "two-finger-rotate": {
    "id": "two-finger-rotate",
    "name": "Two Finger Multitouch Rotate",
    "category": "gestures",
    "description": "Rotating element continuously around Z-axis matching two-finger angle.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "swipe-to-complete-slider": {
    "id": "swipe-to-complete-slider",
    "name": "Swipe to Complete Slider",
    "category": "gestures",
    "description": "Thumb slider dragging horizontally across track to unlock action with haptic snap.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "edge-swipe-back": {
    "id": "edge-swipe-back",
    "name": "Edge Swipe Back Navigation",
    "category": "gestures",
    "description": "Swiping from left viewport bezel to reveal previous route underneath.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "hold-to-confirm-button": {
    "id": "hold-to-confirm-button",
    "name": "Hold to Confirm Button",
    "category": "gestures",
    "description": "Button filling with liquid progress over 1.5 seconds to prevent accidental actions.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "joystick-controller": {
    "id": "joystick-controller",
    "name": "Virtual 2D Thumbstick",
    "category": "gestures",
    "description": "Floating directional joystick returning to center with spring dampening.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "swipe-to-favorite-dock": {
    "id": "swipe-to-favorite-dock",
    "name": "Swipe-to-Favorite Toss",
    "category": "gestures",
    "description": "Dragging card upward to deposit it into top favorites tray with star burst.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "aurora-background": {
    "id": "aurora-background",
    "name": "Aurora Borealis Waves",
    "category": "backgrounds",
    "description": "Ethereal northern lights curtain shifting through cyan and lime hues.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "starfield-motion": {
    "id": "starfield-motion",
    "name": "Hyperspace Starfield",
    "category": "backgrounds",
    "description": "3D starfield with stars accelerating towards the viewer along Z-axis.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "interactive-constellation": {
    "id": "interactive-constellation",
    "name": "Interactive Constellation",
    "category": "backgrounds",
    "description": "Floating particle nodes connecting with dynamic lines when within proximity threshold.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "liquid-blob-background": {
    "id": "liquid-blob-background",
    "name": "Liquid Blob Ambience",
    "category": "backgrounds",
    "description": "Organic floating metaball color orbs drifting and merging softly behind UI.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-grid": {
    "id": "animated-grid",
    "name": "Perspective Cyber Grid",
    "category": "backgrounds",
    "description": "Infinite 3D perspective wireframe grid plane scrolling towards horizon.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "matrix-cyber-hex-bg": {
    "id": "matrix-cyber-hex-bg",
    "name": "Hexagonal Cyber Honeycomb",
    "category": "backgrounds",
    "description": "Hexagonal tessellation matrix with glowing nodes and laser interconnects.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "floating-dust-motes": {
    "id": "floating-dust-motes",
    "name": "Atmospheric Dust Motes",
    "category": "backgrounds",
    "description": "Microscopic illuminated dust motes drifting lazily through ambient spotlight beam.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "warp-speed-hyperdrive": {
    "id": "warp-speed-hyperdrive",
    "name": "Warp Speed Hyperdrive",
    "category": "backgrounds",
    "description": "Ultra-fast light streaks radiating from center vanishing point with motion blur.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "perlin-noise-terrain": {
    "id": "perlin-noise-terrain",
    "name": "Perlin Noise Wireframe Terrain",
    "category": "backgrounds",
    "description": "Procedural mathematical elevation landscape animated via Perlin noise octaves.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "voronoi-cell-mesh": {
    "id": "voronoi-cell-mesh",
    "name": "Organic Voronoi Cellular Mesh",
    "category": "backgrounds",
    "description": "Stained-glass cellular Voronoi tessellation with oscillating cell centroids.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "magnetic-gravity-particles": {
    "id": "magnetic-gravity-particles",
    "name": "Magnetic Gravity Field",
    "category": "backgrounds",
    "description": "Swarm of 500 responsive particle nodes attracted gravitationally to cursor locus.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "flowing-silk-ribbons": {
    "id": "flowing-silk-ribbons",
    "name": "Flowing Silk Sine Ribbons",
    "category": "backgrounds",
    "description": "Smooth translucent sinusoidal bezier ribbons waving in virtual breeze.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "cyberpunk-city-grid": {
    "id": "cyberpunk-city-grid",
    "name": "Synthwave Sunset Grid",
    "category": "backgrounds",
    "description": "Retro 80s neon horizon with striped glowing sun and receding perspective grid.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "digital-rain-code": {
    "id": "digital-rain-code",
    "name": "Digital Rain Waterfall",
    "category": "backgrounds",
    "description": "Vertical glyph rain streams falling at varying depths with luminescent tails.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "nebula-cloud-drift": {
    "id": "nebula-cloud-drift",
    "name": "Deep Space Nebula Cloud",
    "category": "backgrounds",
    "description": "Volumetric cosmic gas clouds drifting and billowing with multi-color stellar dust.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "subtle-dot-grid-shift": {
    "id": "subtle-dot-grid-shift",
    "name": "Interactive Dot Grid Distort",
    "category": "backgrounds",
    "description": "Minimalist dot grid that repels gently away from cursor proximity in real time.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "plasma-energy-mesh": {
    "id": "plasma-energy-mesh",
    "name": "Electric Plasma Discharge",
    "category": "backgrounds",
    "description": "Violet high-voltage plasma filaments branching and dancing across canvas.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bokeh-blur-orbs": {
    "id": "bokeh-blur-orbs",
    "name": "Floating Bokeh Blur Orbs",
    "category": "backgrounds",
    "description": "Soft out-of-focus luminous lenses floating upward with gentle parallax.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "sunburst-radial-rays": {
    "id": "sunburst-radial-rays",
    "name": "Sunburst Rotating Rays",
    "category": "backgrounds",
    "description": "Continuous rotating pinwheel of contrasting color beam sectors.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "water-ripple-pool": {
    "id": "water-ripple-pool",
    "name": "Interactive Water Pool",
    "category": "backgrounds",
    "description": "2D wave equation buffer propagating liquid ripples outward on click.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "circuit-board-traces": {
    "id": "circuit-board-traces",
    "name": "Illuminated PCB Circuit Traces",
    "category": "backgrounds",
    "description": "Golden electronic pulse packets traversing 90-degree printed circuit pathways.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "flip-tile-3d": {
    "id": "flip-tile-3d",
    "name": "3D Flip Tile",
    "category": "three-d",
    "description": "Bespoke 3D card flipping along X or Y axis with realistic specular reflection.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "rotating-cube-3d": {
    "id": "rotating-cube-3d",
    "name": "Interactive 3D Cube",
    "category": "three-d",
    "description": "Six-sided volumetric cube responding to touch drag with smooth Euler rotation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "parallax-depth-card": {
    "id": "parallax-depth-card",
    "name": "Parallax Multi-Plane Card",
    "category": "three-d",
    "description": "Three distinct depth planes translating at varying rates to establish deep perspective.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "perspective-image-tilt": {
    "id": "perspective-image-tilt",
    "name": "Perspective Image Tilt",
    "category": "three-d",
    "description": "Photographic asset tilting in 3D space with a reactive surface glare highlight.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "orbiting-elements": {
    "id": "orbiting-elements",
    "name": "3D Orbiting Satellites",
    "category": "three-d",
    "description": "Floating icon badges revolving along tilted elliptical orbits with Z-index ordering.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "rotating-product-showcase": {
    "id": "rotating-product-showcase",
    "name": "3D Product Pedestal",
    "category": "three-d",
    "description": "Virtual product turntable revolving 360 degrees with dynamic floor reflection.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "layered-stack-3d": {
    "id": "layered-stack-3d",
    "name": "Exploding 3D Layer Stack",
    "category": "three-d",
    "description": "Stacked architectural UI sheets separating vertically into 3D isometric space.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "perspective-text": {
    "id": "perspective-text",
    "name": "Perspective Crawl Text",
    "category": "three-d",
    "description": "Text block angled into depth vanishing point, scrolling away into deep space.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "interactive-globe": {
    "id": "interactive-globe",
    "name": "Wireframe 3D Globe",
    "category": "three-d",
    "description": "Rotating latitude/longitude wireframe sphere with pulsing geographical location pins.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "3d-torus-donut": {
    "id": "3d-torus-donut",
    "name": "Volumetric 3D Torus Donut",
    "category": "three-d",
    "description": "Wireframe mathematical torus ring spinning along dual axes with vertex illumination.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "floating-isometric-islands": {
    "id": "floating-isometric-islands",
    "name": "Floating Isometric Island",
    "category": "three-d",
    "description": "Voxel island platform hovering gently in air with particle waterfalls.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "dna-helix-3d": {
    "id": "dna-helix-3d",
    "name": "3D DNA Double Helix",
    "category": "three-d",
    "description": "Two interlocking spiral strands with rotating molecular nucleotide rungs.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pyramid-prism-scatter": {
    "id": "pyramid-prism-scatter",
    "name": "Glass Pyramid Light Prism",
    "category": "three-d",
    "description": "3D triangular glass pyramid dispersing incident white light ray into rainbow fan.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "card-carousel-cylinder": {
    "id": "card-carousel-cylinder",
    "name": "3D Cylinder Card Carousel",
    "category": "three-d",
    "description": "Cards arrayed along the perimeter of a revolving 3D circular cylinder.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "3d-depth-shadow-box": {
    "id": "3d-depth-shadow-box",
    "name": "Layered Papercut Diorama",
    "category": "three-d",
    "description": "Multi-plane cutout silhouettes creating theatrical shadowbox depth illusion.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "wireframe-sphere-3d": {
    "id": "wireframe-sphere-3d",
    "name": "Geodesic Wireframe Sphere",
    "category": "three-d",
    "description": "Icosahedral geodesic sphere mesh with glowing vertices rotating smoothly.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "isometric-room-builder": {
    "id": "isometric-room-builder",
    "name": "3D Isometric Room Pop-In",
    "category": "three-d",
    "description": "Isometric architectural room with furniture elements popping into place sequentially.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "interactive-rubiks-cube": {
    "id": "interactive-rubiks-cube",
    "name": "Interactive Puzzle Cube",
    "category": "three-d",
    "description": "3x3 multi-colored puzzle cube with animated layer slice twisting.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "3d-coin-flip": {
    "id": "3d-coin-flip",
    "name": "Specular 3D Coin Flip",
    "category": "three-d",
    "description": "Golden token flipping vertically through air and settling with edge bounce.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "3d-portal-ring": {
    "id": "3d-portal-ring",
    "name": "Stargate 3D Portal Ring",
    "category": "three-d",
    "description": "Interlocking metal stargate chevron rings spinning with inner horizon wormhole.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "isometric-bar-chart-3d": {
    "id": "isometric-bar-chart-3d",
    "name": "3D Isometric Bar Graph",
    "category": "three-d",
    "description": "Extruded geometric bar pillars growing vertically out of 3D floor grid.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "3d-book-flip": {
    "id": "3d-book-flip",
    "name": "Hardcover 3D Book Open",
    "category": "three-d",
    "description": "Hardcover 3D book unlatching its front cover and flipping glossy inner pages.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "polyhedron-gem-crystal": {
    "id": "polyhedron-gem-crystal",
    "name": "Faceted Gemstone Crystal",
    "category": "three-d",
    "description": "Multi-faceted gemstone reflecting ambient studio lighting on facet rotations.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "floating-credit-card-3d": {
    "id": "floating-credit-card-3d",
    "name": "3D Titanium Credit Card",
    "category": "three-d",
    "description": "Floating dark metal card with holographic foil reflection tilting to pointer.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "3d-compass-gyroscope": {
    "id": "3d-compass-gyroscope",
    "name": "Triple Gimbal Gyroscope",
    "category": "three-d",
    "description": "Three concentric brass rings gimbaled together stabilizing an inner compass needle.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "image-zoom-reveal": {
    "id": "image-zoom-reveal",
    "name": "Zoom Image Reveal",
    "category": "media",
    "description": "Image scale interpolation with smooth ease-out and container clipping.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "ken-burns-image": {
    "id": "ken-burns-image",
    "name": "Ken Burns Pan & Zoom",
    "category": "media",
    "description": "Slow documentary-style panning and zooming across photography.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "image-comparison-slider": {
    "id": "image-comparison-slider",
    "name": "Before/After Comparison Slider",
    "category": "media",
    "description": "Interactive draggable vertical divider scrubbing between two images.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "diagonal-image-reveal": {
    "id": "diagonal-image-reveal",
    "name": "Diagonal Image Reveal",
    "category": "media",
    "description": "Angular diagonal mask curtain sweeping across photographic frame.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "image-blur-to-sharp": {
    "id": "image-blur-to-sharp",
    "name": "Progressive Blur-to-Sharp",
    "category": "media",
    "description": "Defocused thumbnail resolving into high-definition clarity.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "image-mask-transition": {
    "id": "image-mask-transition",
    "name": "Shape Mask Transition",
    "category": "media",
    "description": "Dynamic SVG path morphing shape mask constraining media viewport.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "circular-image-reveal": {
    "id": "circular-image-reveal",
    "name": "Circular Aperture Reveal",
    "category": "media",
    "description": "Expanding circle clipping path originating from image center.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "masonry-grid-entrance": {
    "id": "masonry-grid-entrance",
    "name": "Staggered Masonry Cascade",
    "category": "media",
    "description": "Heterogeneous image tiles cascading into place with staggered delays.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "video-thumbnail-hover": {
    "id": "video-thumbnail-hover",
    "name": "Video Thumbnail Scrub",
    "category": "media",
    "description": "Hover playback preview simulating animated GIF/video scrubbing.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "glitch-photo-distort": {
    "id": "glitch-photo-distort",
    "name": "Glitch Photo Distortion",
    "category": "media",
    "description": "Editorial photograph with momentary chromatic distortion and slice shifts.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "lens-flare-panorama": {
    "id": "lens-flare-panorama",
    "name": "Lens Flare Cinematic Pan",
    "category": "media",
    "description": "Horizontal panoramic image pan featuring an anamorphic lens flare streak.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "polaroid-scatter-desk": {
    "id": "polaroid-scatter-desk",
    "name": "Polaroid Scatter Desk",
    "category": "media",
    "description": "Instant film snapshots dropping onto desk with random rotation angles.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "film-strip-reel": {
    "id": "film-strip-reel",
    "name": "35mm Film Strip Reel",
    "category": "media",
    "description": "Celluloid 35mm film strip with sprocket holes sliding smoothly on drag.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "duotone-color-shift": {
    "id": "duotone-color-shift",
    "name": "Duotone Palette Shift",
    "category": "media",
    "description": "Media asset transitioning between complementary duotone color grades.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "hover-silhouette-reveal": {
    "id": "hover-silhouette-reveal",
    "name": "Silhouette to Color Reveal",
    "category": "media",
    "description": "Mysterious dark silhouette bursting into full vivid color on cursor hover.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "spotlight-magnifier-lens": {
    "id": "spotlight-magnifier-lens",
    "name": "Detail Magnifier Loupe",
    "category": "media",
    "description": "Circular magnifying loupe revealing high-resolution zoomed detail under mouse.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "card-stack-gallery": {
    "id": "card-stack-gallery",
    "name": "Card Stack Media Deck",
    "category": "media",
    "description": "Tinder-style photographic stack shuffling front card to back on swipe.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "split-image-curtain": {
    "id": "split-image-curtain",
    "name": "Split Vertical Slats Image",
    "category": "media",
    "description": "Image divided into alternating vertical strips sliding apart on reveal.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "dynamic-blur-reflection": {
    "id": "dynamic-blur-reflection",
    "name": "Ambient Glass Floor Reflection",
    "category": "media",
    "description": "Vibrant colors of media artwork casting a matching ambient blur reflection.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "audio-visualizer-artwork": {
    "id": "audio-visualizer-artwork",
    "name": "Album Artwork Audio Ring",
    "category": "media",
    "description": "Circular album art framed by reactive frequency spectrum visualizer bars.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "kaleidoscopic-photo": {
    "id": "kaleidoscopic-photo",
    "name": "Kaleidoscopic Photo Mirror",
    "category": "media",
    "description": "Hexagonal reflection symmetry transforming standard photo into kaleidoscope.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "brush-stroke-reveal": {
    "id": "brush-stroke-reveal",
    "name": "Artistic Watercolor Brush Reveal",
    "category": "media",
    "description": "Organic watercolor paint stroke sweeping across canvas to paint in picture.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pixel-grid-photo-mosaic": {
    "id": "pixel-grid-photo-mosaic",
    "name": "Pixel Mosaic Assembly",
    "category": "media",
    "description": "Digital photo resolving into view from hundreds of staggered mosaic tiles.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "3d-parallax-photo-layer": {
    "id": "3d-parallax-photo-layer",
    "name": "Subject-Separation Parallax",
    "category": "media",
    "description": "Foreground portrait subject lifting off background scenery with dual parallax.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "video-play-button-pulse": {
    "id": "video-play-button-pulse",
    "name": "Luminescent Video Play Ring",
    "category": "media",
    "description": "Pulsing circular play button radiating glowing shockwaves over thumbnail.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-line-chart": {
    "id": "animated-line-chart",
    "name": "Animated Spline Line Chart",
    "category": "charts",
    "description": "Hardware CustomPainter cubic spline drawing sequentially from left to right.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "growing-bar-chart": {
    "id": "growing-bar-chart",
    "name": "Staggered Bar Chart",
    "category": "charts",
    "description": "Categorical vertical metric columns growing with elastic spring overshoot.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "donut-chart-reveal": {
    "id": "donut-chart-reveal",
    "name": "Donut Segment Reveal",
    "category": "charts",
    "description": "Concentric ring wedges sweeping clockwise with sweep-gradient borders.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "radial-statistics": {
    "id": "radial-statistics",
    "name": "Multi-Ring Activity Tracker",
    "category": "charts",
    "description": "Apple Health-style concentric progress rings with round caps.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-area-chart": {
    "id": "animated-area-chart",
    "name": "Gradient Fill Area Chart",
    "category": "charts",
    "description": "Continuous spline line with a translucent glowing linear gradient fill.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "number-flip-counter": {
    "id": "number-flip-counter",
    "name": "Mechanical Number Flip",
    "category": "charts",
    "description": "Airport departure board mechanical split-flap digits rolling to target value.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "sparkline-reveal": {
    "id": "sparkline-reveal",
    "name": "Crypto Micro-Sparkline",
    "category": "charts",
    "description": "Ultra-compact trend sparkline drawing its path with animated glow point.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-heatmap": {
    "id": "animated-heatmap",
    "name": "Matrix Activity Heatmap",
    "category": "charts",
    "description": "GitHub contribution grid with tiles illuminating in cascading waves.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "progress-dashboard-cards": {
    "id": "progress-dashboard-cards",
    "name": "KPI Metric Dashboard Pill",
    "category": "charts",
    "description": "Card with animated percentage progress bar and differential arrow indicator.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "radar-spider-chart": {
    "id": "radar-spider-chart",
    "name": "Polygonal Radar Spider Chart",
    "category": "charts",
    "description": "Equi-angular multi-variable polygon expanding dynamically from center point.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "stacked-waterfall-chart": {
    "id": "stacked-waterfall-chart",
    "name": "Financial Waterfall Chart",
    "category": "charts",
    "description": "Floating positive and negative columns building cumulative metric totals.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "candlestick-trading-chart": {
    "id": "candlestick-trading-chart",
    "name": "Live Candlestick Trading Graph",
    "category": "charts",
    "description": "Real-time financial bars with green/red bodies and upper/lower volatility wicks.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bubble-scatter-chart": {
    "id": "bubble-scatter-chart",
    "name": "Physics Bubble Scatter Plot",
    "category": "charts",
    "description": "Floating circular bubble nodes clustering together with collision physics.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "semi-circle-speedometer": {
    "id": "semi-circle-speedometer",
    "name": "Semi-Circle Gauge Speedometer",
    "category": "charts",
    "description": "180-degree automotive dial with glowing needle sweeping to live speed value.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "step-line-chart": {
    "id": "step-line-chart",
    "name": "Discrete Step-Line Trajectory",
    "category": "charts",
    "description": "Right-angled step graph connecting discrete milestone data thresholds.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "radial-tree-map": {
    "id": "radial-tree-map",
    "name": "Sunburst Radial Hierarchy",
    "category": "charts",
    "description": "Nested radial wedges displaying multi-level category data percentages.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "live-ticker-sparkline": {
    "id": "live-ticker-sparkline",
    "name": "Real-Time Streaming Sparkline",
    "category": "charts",
    "description": "Infinite horizontally scrolling telemetry stream with live pulsing tip marker.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "funnel-conversion-chart": {
    "id": "funnel-conversion-chart",
    "name": "Sales Funnel Conversion Bar",
    "category": "charts",
    "description": "Trapezoidal multi-stage funnel tapering down with percentage drop-offs.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "interactive-sankey-flow": {
    "id": "interactive-sankey-flow",
    "name": "Bezier Sankey Flow Ribbons",
    "category": "charts",
    "description": "Fluid bezier flow channels distributing energy volume across network nodes.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "gauge-cluster-dashboard": {
    "id": "gauge-cluster-dashboard",
    "name": "Tri-Gauge Digital Cluster",
    "category": "charts",
    "description": "Three coordinated circular gauges displaying RPM, speed, and battery metrics.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "multi-line-comparison": {
    "id": "multi-line-comparison",
    "name": "Dual-Series Line Comparison",
    "category": "charts",
    "description": "Two contrasting colored splines racing together across time horizon.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "polar-area-rose-chart": {
    "id": "polar-area-rose-chart",
    "name": "Nightingale Rose Chart",
    "category": "charts",
    "description": "Cyclical polar coordinate sectors with variable radius petal areas.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bullet-metric-graph": {
    "id": "bullet-metric-graph",
    "name": "Executive Bullet Graph",
    "category": "charts",
    "description": "Horizontal performance bar compared against target marker and rating zones.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "dot-density-matrix": {
    "id": "dot-density-matrix",
    "name": "Dot Density Threshold Matrix",
    "category": "charts",
    "description": "100-dot demographic cluster array with interactive value highlights.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "circular-counter-dial": {
    "id": "circular-counter-dial",
    "name": "Concentric Percentage Wheel",
    "category": "charts",
    "description": "Concentric circular track drawing 360-degree perimeter to 100% completion.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "floating-label-input": {
    "id": "floating-label-input",
    "name": "Floating Label Text Field",
    "category": "forms",
    "description": "Material text field where placeholder ascends into a compact floating top label upon focus.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-focus-border": {
    "id": "animated-focus-border",
    "name": "Animated Focus Border",
    "category": "forms",
    "description": "Neon gradient border beam travelling along text input perimeter upon active focus.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "success-checkmark": {
    "id": "success-checkmark",
    "name": "Animated Success Checkmark",
    "category": "forms",
    "description": "Circular completion ring popping with an elastic spring-drawn checkmark stroke.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "error-shake-input": {
    "id": "error-shake-input",
    "name": "Error Shake Feedback",
    "category": "forms",
    "description": "Horizontal oscillation shake simulating physical rejection on invalid input validation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "password-strength-meter": {
    "id": "password-strength-meter",
    "name": "Password Strength Indicator",
    "category": "forms",
    "description": "Dynamic segmented color bar interpolating smoothly between red, amber, and green.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "otp-input-animation": {
    "id": "otp-input-animation",
    "name": "6-Digit OTP Verification Box",
    "category": "forms",
    "description": "Segmented individual PIN digit boxes with active blinking caret and auto-focus jump.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "checkbox-draw-animation": {
    "id": "checkbox-draw-animation",
    "name": "Animated Checkbox Draw",
    "category": "forms",
    "description": "Bespoke SVG check path drawing its stroke with elastic box scale on selection.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "radio-ripple": {
    "id": "radio-ripple",
    "name": "Radio Button Ripple Wave",
    "category": "forms",
    "description": "Concentric liquid ripple shockwave expanding outward when option is chosen.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "toggle-morph": {
    "id": "toggle-morph",
    "name": "Morphing Switch Toggle",
    "category": "forms",
    "description": "Smooth sliding thumb pill elongating during drag and snapping to state boundary.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "form-step-transition": {
    "id": "form-step-transition",
    "name": "Multi-Step Form Wizard",
    "category": "forms",
    "description": "Horizontal slide transitions between form step sections with coordinated progress bar.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "credit-card-input-morph": {
    "id": "credit-card-input-morph",
    "name": "Interactive 3D Credit Card",
    "category": "forms",
    "description": "Virtual credit card mirroring typed card number and flipping 180 degrees for CVV.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "slider-tooltip-bubble": {
    "id": "slider-tooltip-bubble",
    "name": "Floating Value Slider Bubble",
    "category": "forms",
    "description": "Interactive track thumb accompanied by a floating speech bubble displaying exact value.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "multi-select-chip-cloud": {
    "id": "multi-select-chip-cloud",
    "name": "Multi-Select Tag Cloud",
    "category": "forms",
    "description": "Selectable pill badges popping with scale spring when toggled active.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "file-upload-drag-drop": {
    "id": "file-upload-drag-drop",
    "name": "Drag & Drop Upload Zone",
    "category": "forms",
    "description": "Pulsing dashed perimeter highlighting file drop readiness with progress bar.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "segmented-switch-pill": {
    "id": "segmented-switch-pill",
    "name": "Sliding Segmented Form Pill",
    "category": "forms",
    "description": "Sliding glass capsule selecting between form input modes with tactile click.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "rating-star-burst": {
    "id": "rating-star-burst",
    "name": "5-Star Rating Burst",
    "category": "forms",
    "description": "Five interactive stars bouncing sequentially with golden particle explosions.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "inline-validation-badge": {
    "id": "inline-validation-badge",
    "name": "Inline Validation Shield",
    "category": "forms",
    "description": "Dynamic icon badge transitioning between spinner, checkmark, and alert triangle.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "dynamic-tag-input": {
    "id": "dynamic-tag-input",
    "name": "Dynamic Keyword Tag Input",
    "category": "forms",
    "description": "Typing keywords that wrap into colorful removable tag pills on Enter key.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "password-reveal-eye": {
    "id": "password-reveal-eye",
    "name": "Password Reveal Eye Morph",
    "category": "forms",
    "description": "Vector eye opening its pupil and crossing out with animated slash line.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "color-picker-wheel": {
    "id": "color-picker-wheel",
    "name": "Chromatic Color Picker Wheel",
    "category": "forms",
    "description": "Circular rainbow wheel with floating loupe thumb extracting exact hex color.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "stepper-counter-button": {
    "id": "stepper-counter-button",
    "name": "Numeric Stepper Slide",
    "category": "forms",
    "description": "Plus and minus buttons with numbers sliding vertically on value changes.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "address-autocomplete-pill": {
    "id": "address-autocomplete-pill",
    "name": "Address Autocomplete Drop",
    "category": "forms",
    "description": "Location search field dropping animated pin marker and sliding address list.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "character-countdown-ring": {
    "id": "character-countdown-ring",
    "name": "Character Countdown Ring",
    "category": "forms",
    "description": "Miniature circular progress indicator depleting as text length approaches limit.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "signature-pad-draw": {
    "id": "signature-pad-draw",
    "name": "Vector Signature Pad",
    "category": "forms",
    "description": "Smooth digital ink signature canvas with velocity-sensitive stroke thickness.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "toggle-switch-emoji": {
    "id": "toggle-switch-emoji",
    "name": "Day/Night Emoji Switch",
    "category": "forms",
    "description": "Switch track morphing daytime smiling sun into sleeping crescent night moon.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "submit-progress-button": {
    "id": "submit-progress-button",
    "name": "Submit Progress Transformation",
    "category": "forms",
    "description": "Wide button collapsing into spinner circle and finishing as checkmark.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "staggered-list-entrance": {
    "id": "staggered-list-entrance",
    "name": "Staggered List Entrance",
    "category": "lists",
    "description": "List items cascading into view with incremental delay and upward translation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-grid-entrance": {
    "id": "animated-grid-entrance",
    "name": "Staggered Grid Cascade",
    "category": "lists",
    "description": "2D grid cells popping in diagonally from top-left with elastic spring scale.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "expandable-list-item": {
    "id": "expandable-list-item",
    "name": "Expandable Accordion Row",
    "category": "lists",
    "description": "List tile expanding its vertical bounding box smoothly to reveal nested sub-items.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "drag-reorder-list": {
    "id": "drag-reorder-list",
    "name": "Reorderable List Row",
    "category": "lists",
    "description": "Long-press drag reordering with elevation shadow and slot displacement.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "swipeable-list-row": {
    "id": "swipeable-list-row",
    "name": "Swipe-to-Dismiss Row",
    "category": "lists",
    "description": "Row translating horizontally under gesture and ejecting with spring collapse.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-search-results": {
    "id": "animated-search-results",
    "name": "Search Result Highlight",
    "category": "lists",
    "description": "List rows filtering dynamically with highlighted matching character spans.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "filter-chip-transition": {
    "id": "filter-chip-transition",
    "name": "Filter Chip Bar",
    "category": "lists",
    "description": "Horizontal scrollable chips with animated selection checks and color fills.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "list-item-morph": {
    "id": "list-item-morph",
    "name": "Row-to-Detail Expansion",
    "category": "lists",
    "description": "Compact list tile morphing smoothly into full-screen hero detail scaffold.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "infinite-scroll-reveal": {
    "id": "infinite-scroll-reveal",
    "name": "Infinite Stream Skeleton",
    "category": "lists",
    "description": "Skeleton shimmer placeholder swapping instantly with incoming loaded cards.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-empty-state": {
    "id": "animated-empty-state",
    "name": "Animated Empty State Box",
    "category": "lists",
    "description": "Floating empty box illustration with gentle bobbing levitation loop.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "accordion-chevron-list": {
    "id": "accordion-chevron-list",
    "name": "Accordion FAQ Chevron List",
    "category": "lists",
    "description": "FAQ row expanding content height with rotating chevron arrow indicator.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "virtualized-infinite-stream": {
    "id": "virtualized-infinite-stream",
    "name": "Virtualized Infinite Feed",
    "category": "lists",
    "description": "Ultra-high-performance virtualized list recycling offscreen rows seamlessly.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "carousel-card-deck-list": {
    "id": "carousel-card-deck-list",
    "name": "Horizontal Card Deck List",
    "category": "lists",
    "description": "Horizontal card list scaling active item to full size while dimming neighbors.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "nested-tree-hierarchy-list": {
    "id": "nested-tree-hierarchy-list",
    "name": "Nested Folder Tree List",
    "category": "lists",
    "description": "Collapsible folder branches connected by vertical dashed line guides.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "selection-checkbox-list": {
    "id": "selection-checkbox-list",
    "name": "Bulk Selection Checklist",
    "category": "lists",
    "description": "Multiple selection mode popping animated floating action bottom bar.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "swipe-to-archive-row": {
    "id": "swipe-to-archive-row",
    "name": "Swipe-to-Archive Drawer Row",
    "category": "lists",
    "description": "Swiping row revealing colorful archive tray and ejecting row from list.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "masonry-cascade-feed": {
    "id": "masonry-cascade-feed",
    "name": "Pinterest Masonry Grid",
    "category": "lists",
    "description": "Multi-column staggered grid layout packing variable height cards tightly.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "notification-inbox-list": {
    "id": "notification-inbox-list",
    "name": "Notification Inbox List",
    "category": "lists",
    "description": "List rows featuring unread blue dot indicators that pop and vanish on click.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "contact-avatar-directory": {
    "id": "contact-avatar-directory",
    "name": "Alphabetical Scrubber List",
    "category": "lists",
    "description": "Vertical letter index scrubber snapping instantly to matching contact groups.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pill-badge-table-list": {
    "id": "pill-badge-table-list",
    "name": "Data Table Status Rows",
    "category": "lists",
    "description": "Tabular data row with colorful status badges and illuminated hover bar.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pull-to-refresh-list": {
    "id": "pull-to-refresh-list",
    "name": "Elastic Pulley Refresh List",
    "category": "lists",
    "description": "Stretching rubber cord indicator popping spinner on reaching pull threshold.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "timeline-milestone-list": {
    "id": "timeline-milestone-list",
    "name": "Vertical Roadmap Timeline",
    "category": "lists",
    "description": "Vertical progression track with glowing waypoint nodes and pulse lines.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "shuffled-rank-leaderboard": {
    "id": "shuffled-rank-leaderboard",
    "name": "Real-Time Rank Leaderboard",
    "category": "lists",
    "description": "Leaderboard rows gliding smoothly between positions when score changes.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "chat-bubble-thread": {
    "id": "chat-bubble-thread",
    "name": "Conversational Chat Feed",
    "category": "lists",
    "description": "Incoming and outgoing speech bubbles popping with spring origin bounce.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "filterable-catalog-grid": {
    "id": "filterable-catalog-grid",
    "name": "FLIP Layout Filter Grid",
    "category": "lists",
    "description": "Grid tiles translating smoothly to their new positions during category filtering.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "collapsible-section-headers": {
    "id": "collapsible-section-headers",
    "name": "Sticky Header Section Groups",
    "category": "lists",
    "description": "Section headers locking to top of list viewport until pushed by next header.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "heart-pop": {
    "id": "heart-pop",
    "name": "Heart Pop & Sparkle",
    "category": "micro-interactions",
    "description": "Favorite heart scale punch accompanied by radial halo ring and sparks.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bell-ring": {
    "id": "bell-ring",
    "name": "Notification Bell Ring",
    "category": "micro-interactions",
    "description": "Pendulum bell swing with clapper oscillation and sound shockwave ring.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "bookmark-morph": {
    "id": "bookmark-morph",
    "name": "Bookmark Morph & Fill",
    "category": "micro-interactions",
    "description": "Outline bookmark icon filling from bottom edge with dynamic liquid level.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "like-burst": {
    "id": "like-burst",
    "name": "Thumbs-Up Particle Burst",
    "category": "micro-interactions",
    "description": "Thumb icon bouncing with multi-colored radial particle burst.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "icon-spin-transition": {
    "id": "icon-spin-transition",
    "name": "Icon State Cross-Spin",
    "category": "micro-interactions",
    "description": "360-degree rotation transition between play and pause icon vectors.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "icon-draw-on": {
    "id": "icon-draw-on",
    "name": "Vector Path Draw-On",
    "category": "micro-interactions",
    "description": "Sequential SVG stroke path drawing from start coordinates to end.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "copy-success-animation": {
    "id": "copy-success-animation",
    "name": "Copy to Clipboard Feedback",
    "category": "micro-interactions",
    "description": "Clipboard document icon morphing into glowing green checkmark with toast.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "theme-switch-animation": {
    "id": "theme-switch-animation",
    "name": "Sun-to-Moon Theme Toggle",
    "category": "micro-interactions",
    "description": "Radiating sun rays collapsing inwards to form dark crescent moon crater.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "cart-add-animation": {
    "id": "cart-add-animation",
    "name": "Add to Cart Parabolic Arc",
    "category": "micro-interactions",
    "description": "Product thumbnail flying along bezier parabolic arc into shopping bag.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "drag-handle-feedback": {
    "id": "drag-handle-feedback",
    "name": "Drag Handle Haptic Grip",
    "category": "micro-interactions",
    "description": "Six-dot drag handle dots expanding and brightening under finger touch.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "share-action-fan": {
    "id": "share-action-fan",
    "name": "Share Icon Circular Fan",
    "category": "micro-interactions",
    "description": "Share icon bursting into circular fan of destination social platform icons.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "download-cloud-morph": {
    "id": "download-cloud-morph",
    "name": "Download Cloud Morph Arrow",
    "category": "micro-interactions",
    "description": "Cloud outline morphing its bottom lobe into downward arrow and progress bar.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "battery-charging-spark": {
    "id": "battery-charging-spark",
    "name": "Battery Spark Pulse",
    "category": "micro-interactions",
    "description": "Battery terminal pulsing with intermittent electrical lightning discharges.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "wifi-signal-bars-wave": {
    "id": "wifi-signal-bars-wave",
    "name": "Wi-Fi Signal Broadcast Wave",
    "category": "micro-interactions",
    "description": "Concentric signal curved bars lighting up in sequential radio wave sweep.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "thumbs-up-sparkle": {
    "id": "thumbs-up-sparkle",
    "name": "Thumbs Up Floating Stars",
    "category": "micro-interactions",
    "description": "Thumbs-up hand rising with floating yellow star icons orbiting wrist.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "trash-can-lid-flip": {
    "id": "trash-can-lid-flip",
    "name": "Trash Bin Lid Toss",
    "category": "micro-interactions",
    "description": "Trash can lid swinging open 45 degrees, shaking, and snapping shut.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "refresh-dual-arrow-spin": {
    "id": "refresh-dual-arrow-spin",
    "name": "Dual Arrow Spin Spring",
    "category": "micro-interactions",
    "description": "Interlocking circular arrows revolving 360 degrees with spring finish.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "search-to-close-morph": {
    "id": "search-to-close-morph",
    "name": "Search to Close Morph",
    "category": "micro-interactions",
    "description": "Magnifier glass handle sliding across glass circle to form X mark.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "volume-speaker-waves": {
    "id": "volume-speaker-waves",
    "name": "Speaker Acoustic Waves",
    "category": "micro-interactions",
    "description": "Sound acoustic wave arcs expanding outward from speaker cone in pulse.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "lock-to-unlock-shackle": {
    "id": "lock-to-unlock-shackle",
    "name": "Padlock Shackle Unlock",
    "category": "micro-interactions",
    "description": "Steel padlock shackle lifting vertically and revolving 90 degrees outward.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "star-rating-favorite": {
    "id": "star-rating-favorite",
    "name": "Star Liquid Fill Up",
    "category": "micro-interactions",
    "description": "Five-point star filling with golden honey liquid from bottom point to top.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pin-drop-bounce": {
    "id": "pin-drop-bounce",
    "name": "Location Pin Drop & Bounce",
    "category": "micro-interactions",
    "description": "Map marker dropping from sky, squash-bouncing against surface, and pulsing.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "trophy-cup-glow": {
    "id": "trophy-cup-glow",
    "name": "Trophy Cup Flash & Gleam",
    "category": "micro-interactions",
    "description": "Golden championship trophy flashing with specular starlight reflection.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "eye-peek-toggle": {
    "id": "eye-peek-toggle",
    "name": "Stylized Eye Blink Peek",
    "category": "micro-interactions",
    "description": "Cartoon eye blinking twice and darting pupil to look at cursor coordinates.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "link-chain-snap": {
    "id": "link-chain-snap",
    "name": "Chain Links Interlock Snap",
    "category": "micro-interactions",
    "description": "Two separate chain links sliding together and locking with metallic click.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "compass-needle-spin": {
    "id": "compass-needle-spin",
    "name": "Magnetic Compass True North",
    "category": "micro-interactions",
    "description": "Red magnetic needle swinging wildly before damping to settle true North.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "particle-explosion": {
    "id": "particle-explosion",
    "name": "Multi-Color Particle Blast",
    "category": "experiments",
    "description": "Radial explosion of 60 physics-driven particles with gravity and drag.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "text-to-particle": {
    "id": "text-to-particle",
    "name": "Text-to-Particle Dispersal",
    "category": "experiments",
    "description": "Letter glyphs exploding into hundreds of tiny floating dust motes.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "svg-path-drawing": {
    "id": "svg-path-drawing",
    "name": "Procedural Path Tracer",
    "category": "experiments",
    "description": "High-voltage lightning bolt SVG path drawn with glow trail.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "morphing-svg-shapes": {
    "id": "morphing-svg-shapes",
    "name": "Geometric Shape Morph",
    "category": "experiments",
    "description": "Cubic bezier spline morphing between circle, star, polygon, and triangle.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "liquid-metal-effect": {
    "id": "liquid-metal-effect",
    "name": "Liquid Metal Mercury",
    "category": "experiments",
    "description": "Chrome liquid reflection behaving like liquid mercury under cursor gravity.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "magnetic-cursor-field": {
    "id": "magnetic-cursor-field",
    "name": "Magnetic Compass Field",
    "category": "experiments",
    "description": "Grid of vector needles deflecting to track cursor coordinates across viewport.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "waveform-visualizer": {
    "id": "waveform-visualizer",
    "name": "Real-Time Audio Spectrum",
    "category": "experiments",
    "description": "Real-time procedural audio spectrum analyzer with glowing vertical frequency bars.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "animated-logo-reveal": {
    "id": "animated-logo-reveal",
    "name": "DartNova Lightning Reveal",
    "category": "experiments",
    "description": "DartNova lightning bolt drawing its path with radial neon halo explosion.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "confetti-celebration": {
    "id": "confetti-celebration",
    "name": "Two-Cannon Confetti Blast",
    "category": "experiments",
    "description": "Two-cannon confetti blast with physical rotation, fluttering, and gravity drag.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "gravity-cloth-mesh": {
    "id": "gravity-cloth-mesh",
    "name": "Verlet Cloth Mesh Physics",
    "category": "experiments",
    "description": "Interactive 2D cloth sheet responding to cursor tugs and tearing under stress.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "boids-flocking-simulation": {
    "id": "boids-flocking-simulation",
    "name": "Autonomous Boid Flocking",
    "category": "experiments",
    "description": "Swarm of autonomous bird agents exhibiting emergent cohesion and separation.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "fireworks-sky-display": {
    "id": "fireworks-sky-display",
    "name": "Cascading Willow Fireworks",
    "category": "experiments",
    "description": "Multi-stage mortar rockets exploding into weeping willow gold sparks.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "chaos-pendulum-fractal": {
    "id": "chaos-pendulum-fractal",
    "name": "Chaotic Double Pendulum",
    "category": "experiments",
    "description": "Double pendulum joints tracing non-repeating chaotic mathematical trajectories.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "gravitational-attractor": {
    "id": "gravitational-attractor",
    "name": "Lorenz Butterfly Attractor",
    "category": "experiments",
    "description": "Differential equation system drawing the famous 3D butterfly strange attractor.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "sound-frequency-mandala": {
    "id": "sound-frequency-mandala",
    "name": "Acoustic Sacred Mandala",
    "category": "experiments",
    "description": "Harmonic cymatic geometry breathing in symmetrical kaleidoscopic petals.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "ferrofluid-spike-magnet": {
    "id": "ferrofluid-spike-magnet",
    "name": "Ferrofluid Magnetic Spikes",
    "category": "experiments",
    "description": "Dark liquid gathering into sharp geometric spikes around cursor magnet.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "raymarched-metaball-swarm": {
    "id": "raymarched-metaball-swarm",
    "name": "Raymarched Organic Metaballs",
    "category": "experiments",
    "description": "Glossy liquid spheres coalescing smoothly with surface tension blend.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "smoke-ring-vortex": {
    "id": "smoke-ring-vortex",
    "name": "Toroidal Smoke Vortex Cannon",
    "category": "experiments",
    "description": "Toroidal smoke vortex rings propelling forward and expanding.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "slime-mold-physarum": {
    "id": "slime-mold-physarum",
    "name": "Physarum Slime Mold Network",
    "category": "experiments",
    "description": "Chemotactic agent trails connecting food nodes like intelligent fungal networks.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "aurora-borealis-canvas": {
    "id": "aurora-borealis-canvas",
    "name": "Atmospheric Aurora Sheets",
    "category": "experiments",
    "description": "Curtains of green and magenta solar plasma dancing across night sky.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "kinetic-typography-spiral": {
    "id": "kinetic-typography-spiral",
    "name": "Kinetic 3D Typography Vortex",
    "category": "experiments",
    "description": "Words revolving down an infinite conical funnel into the vanishing point.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "light-prism-refraction": {
    "id": "light-prism-refraction",
    "name": "Light Beam Glass Prism",
    "category": "experiments",
    "description": "White optical laser separating into rainbow spectral wavelengths through prism.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "fractal-tree-growth": {
    "id": "fractal-tree-growth",
    "name": "Recursive Fractal Tree Growth",
    "category": "experiments",
    "description": "L-system mathematical fractal tree branching and blooming dynamically.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "wave-interference-pool": {
    "id": "wave-interference-pool",
    "name": "Dual-Point Wave Interference",
    "category": "experiments",
    "description": "Two ripple sources generating constructive and destructive interference moiré.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "procedural-lightning-arc": {
    "id": "procedural-lightning-arc",
    "name": "High-Voltage Lightning Bolt",
    "category": "experiments",
    "description": "Jagged fractal electric plasma discharge arcing to mouse coordinates.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "glsl-fluid-smoke": {
    "id": "glsl-fluid-smoke",
    "name": "GLSL Fluid Smoke Shader",
    "category": "shaders",
    "description": "Real-time Navier-Stokes fluid smoke simulation rendered via custom FragmentProgram shader.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "crt-scanline-display": {
    "id": "crt-scanline-display",
    "name": "CRT Scanline Display",
    "category": "shaders",
    "description": "Vintage cathode ray tube raster scanlines, RGB chromatic aberration, and phosphorescent phosphor glow.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "iridescent-glass-refraction": {
    "id": "iridescent-glass-refraction",
    "name": "Iridescent Glass Refraction",
    "category": "shaders",
    "description": "Optical light dispersion through frosted glass with spectral rainbow caustic fringes.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "matrix-rain-terminal": {
    "id": "matrix-rain-terminal",
    "name": "Matrix Rain Terminal",
    "category": "shaders",
    "description": "Digital glyph streams falling vertically at staggered velocities with phosphorescent head pulses.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "vortex-tunnel": {
    "id": "vortex-tunnel",
    "name": "Vortex Tunnel 3D",
    "category": "shaders",
    "description": "Procedural spiral wormhole with rotating orbital rings and infinite focal depth illusion.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "plasma-energy-field": {
    "id": "plasma-energy-field",
    "name": "Plasma Energy Field",
    "category": "shaders",
    "description": "Multi-harmonic sine wave plasma synthesized entirely in GPU fragment shader registers at 120 FPS.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "dissolve-burn-shader": {
    "id": "dissolve-burn-shader",
    "name": "Noise Dissolve Burn Shader",
    "category": "shaders",
    "description": "Simplex noise threshold mask with incandescent burning ember edges dissolving widget geometry.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "caustics-water-reflection": {
    "id": "caustics-water-reflection",
    "name": "Water Caustics Reflection",
    "category": "shaders",
    "description": "Procedural Voronoi water mesh refracting ambient light beams beneath aquatic ripple surface.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "heat-distortion-wave": {
    "id": "heat-distortion-wave",
    "name": "Heat Distortion Wave",
    "category": "shaders",
    "description": "High-temperature atmospheric refraction displacing pixels vertically with turbulent phase offset.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "neon-laser-wireframe": {
    "id": "neon-laser-wireframe",
    "name": "Neon Laser Wireframe",
    "category": "shaders",
    "description": "Volumetric perspective grid bathed in ultraviolet laser light with glowing gridline pulses.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "raymarched-black-hole": {
    "id": "raymarched-black-hole",
    "name": "Gravitational Black Hole Lensing",
    "category": "shaders",
    "description": "General relativistic gravitational lensing bending background starlight around event horizon.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "holographic-foil-iridescence": {
    "id": "holographic-foil-iridescence",
    "name": "Holographic Foil Iridescence",
    "category": "shaders",
    "description": "Micro-groove diffraction grating scattering incident light into rainbow spectral sheen.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "vaporwave-retro-sun": {
    "id": "vaporwave-retro-sun",
    "name": "Vaporwave Neon Horizon Sun",
    "category": "shaders",
    "description": "Segmented horizontal blinds slicing through glowing synthwave sun on purple sky.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "pixel-sorting-glitch": {
    "id": "pixel-sorting-glitch",
    "name": "Luminance Pixel Sorting Glitch",
    "category": "shaders",
    "description": "GPU fragment threshold sorting neighboring pixels by brightness into falling digital streaks.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "glassmorphic-blur-refractor": {
    "id": "glassmorphic-blur-refractor",
    "name": "Optical Glassmorphism Refractor",
    "category": "shaders",
    "description": "Physical Snell law refraction distorting backdrop elements beneath beveled frosted glass.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "liquid-mercury-blob": {
    "id": "liquid-mercury-blob",
    "name": "Liquid Mercury Viscosity",
    "category": "shaders",
    "description": "Viscous chrome metallic surface reflecting panoramic sky with high specular highlights.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "frosted-ice-frosting": {
    "id": "frosted-ice-frosting",
    "name": "Crystalline Ice Frosting",
    "category": "shaders",
    "description": "Procedural dendrite crystal growth freezing across widget boundary with icy refraction.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "cyberpunk-scanline-hud": {
    "id": "cyberpunk-scanline-hud",
    "name": "Tactical HUD Scanline Shader",
    "category": "shaders",
    "description": "Green night-vision military viewfinder with digital telemetry overlay and noise grain.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "voronoi-water-ripples": {
    "id": "voronoi-water-ripples",
    "name": "Voronoi Liquid Wave Pool",
    "category": "shaders",
    "description": "Moving Voronoi distance fields creating sunlit underwater swimming pool caustics.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "fire-ember-convection": {
    "id": "fire-ember-convection",
    "name": "Volumetric Fire & Ember Smoke",
    "category": "shaders",
    "description": "Perlin noise turbulence driving incandescent flame tongues and glowing rising sparks.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "aurora-spectral-bands": {
    "id": "aurora-spectral-bands",
    "name": "Spectral Aurora Ribbon Shader",
    "category": "shaders",
    "description": "Harmonic sine curtains waving in upper ionosphere with green and purple gradients.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "crt-color-aberration": {
    "id": "crt-color-aberration",
    "name": "CRT Barrel Distortion & RGB Aberration",
    "category": "shaders",
    "description": "Convex glass tube curvature displacing red and blue color channels towards screen corners.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "neon-contour-topography": {
    "id": "neon-contour-topography",
    "name": "Fluorescent Contour Topography",
    "category": "shaders",
    "description": "Equal-elevation contour isolines scrolling across undulating digital terrain.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "speed-line-anime-burst": {
    "id": "speed-line-anime-burst",
    "name": "Anime Action Speed Lines",
    "category": "shaders",
    "description": "Intense high-velocity radial speed line streaks radiating outward from focal origin.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "metallic-flow-sheen": {
    "id": "metallic-flow-sheen",
    "name": "Brushed Titanium Sheen",
    "category": "shaders",
    "description": "Anisotropic specular highlight beam sweeping across finely brushed gunmetal plate.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "dither-halftone-dots": {
    "id": "dither-halftone-dots",
    "name": "Retro Newspaper Halftone Dither",
    "category": "shaders",
    "description": "Rotated CMYK dot rosette matrix modulating circle diameters to render tonal imagery.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "voice-orb-pulsar": {
    "id": "voice-orb-pulsar",
    "name": "Voice Orb Pulsar",
    "category": "ai-interactions",
    "description": "Multi-chromatic glowing energy orb that expands, rotates, and morphs in response to vocal amplitude.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "thinking-dots-wave": {
    "id": "thinking-dots-wave",
    "name": "AI Thinking Dots Wave",
    "category": "ai-interactions",
    "description": "Synchronized levitating color nodes indicating active LLM chain-of-thought cognitive processing.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "waveform-speech-streamer": {
    "id": "waveform-speech-streamer",
    "name": "Waveform Speech Streamer",
    "category": "ai-interactions",
    "description": "16-band reactive equalizer reacting to real-time audio chunk decoding and text-to-speech cadence.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "prompt-input-morph": {
    "id": "prompt-input-morph",
    "name": "Prompt Input Morph Bar",
    "category": "ai-interactions",
    "description": "Elastic pill input field that morphs into multi-line query composer with animated neon focus border.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "streaming-token-cascade": {
    "id": "streaming-token-cascade",
    "name": "Streaming Token Cascade",
    "category": "ai-interactions",
    "description": "Smooth kinetic token delivery mimicking real-time server-sent LLM completions with glowing caret.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "context-pill-radar": {
    "id": "context-pill-radar",
    "name": "Context Pill Radar Scanner",
    "category": "ai-interactions",
    "description": "Radial radar beacon highlighting working memory embeddings and active document references.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "agentic-step-progress": {
    "id": "agentic-step-progress",
    "name": "Agentic Step Progressor",
    "category": "ai-interactions",
    "description": "Autonomous agent lifecycle tracker featuring checkmark transitions and live pulsing status beacons.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "sparkle-ai-badge": {
    "id": "sparkle-ai-badge",
    "name": "Sparkle AI Agent Badge",
    "category": "ai-interactions",
    "description": "Chameleon gradient pill with periodic starburst flares highlighting generative AI features.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "neural-synapse-network": {
    "id": "neural-synapse-network",
    "name": "Neural Synapse Network",
    "category": "ai-interactions",
    "description": "Interactive node graph demonstrating electrical pulse propagation across multi-layer perceptron layers.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "voice-listening-ring": {
    "id": "voice-listening-ring",
    "name": "Voice Listening Active Ring",
    "category": "ai-interactions",
    "description": "Concentric audio-responsive rings radiating outward to indicate microphone readiness and listening state.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "llm-reasoning-tree": {
    "id": "llm-reasoning-tree",
    "name": "Chain-of-Thought Reasoning Tree",
    "category": "ai-interactions",
    "description": "Visual decision tree expanding alternative hypothesis paths with probabilistic certainty weights.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "multimodal-attachment-drop": {
    "id": "multimodal-attachment-drop",
    "name": "Multimodal Attachment Drop Dock",
    "category": "ai-interactions",
    "description": "Magnetic dock accepting image, audio, and PDF attachments with thumbnail pill morphs.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "sentiment-spectrum-pulse": {
    "id": "sentiment-spectrum-pulse",
    "name": "Sentiment Spectrum Aura Pulse",
    "category": "ai-interactions",
    "description": "Real-time conversational mood aura shifting between calm blue, eager emerald, and urgent amber.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "code-diff-synthesizer": {
    "id": "code-diff-synthesizer",
    "name": "AI Code Diff Synthesizer",
    "category": "ai-interactions",
    "description": "Side-by-side terminal card highlighting inserted and deleted syntax with glowing cursor.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "ai-persona-avatar-switch": {
    "id": "ai-persona-avatar-switch",
    "name": "AI Persona Morphing Avatar",
    "category": "ai-interactions",
    "description": "Circular assistant badge morphing icons and color schemes when switching specialist roles.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "context-window-gauge": {
    "id": "context-window-gauge",
    "name": "Context Window Token Gauge",
    "category": "ai-interactions",
    "description": "Circular needle gauge showing active LLM context memory consumption with threshold warnings.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "prompt-template-builder": {
    "id": "prompt-template-builder",
    "name": "Modular Prompt Building Blocks",
    "category": "ai-interactions",
    "description": "Magnetic variable token pills snapping together to construct structured system prompts.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "soundwave-voice-mic": {
    "id": "soundwave-voice-mic",
    "name": "Live Mic Soundwave Button",
    "category": "ai-interactions",
    "description": "Circular microphone action button surrounded by reactive circular frequency arcs.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "agent-tool-execution-pill": {
    "id": "agent-tool-execution-pill",
    "name": "Agent Tool Call Indicator",
    "category": "ai-interactions",
    "description": "Compact status chip with spinning cog icon indicating active external tool function calls.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "memory-retrieval-cascade": {
    "id": "memory-retrieval-cascade",
    "name": "RAG Vector Memory Cascade",
    "category": "ai-interactions",
    "description": "Retrieved document chunks cascading into working memory with similarity percentage scores.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "dynamic-thought-bubble": {
    "id": "dynamic-thought-bubble",
    "name": "Cognitive Thought Bubble",
    "category": "ai-interactions",
    "description": "Frosted expandable thought bubble showing internal LLM reasoning steps before final answer.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "confidence-score-dial": {
    "id": "confidence-score-dial",
    "name": "Model Confidence Arc Dial",
    "category": "ai-interactions",
    "description": "Calibrated percentage arc indicator displaying model certainty and calibration metrics.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "speech-to-text-streamer": {
    "id": "speech-to-text-streamer",
    "name": "Real-Time Speech Transcription",
    "category": "ai-interactions",
    "description": "Word stream populating live alongside vocal cadence with confidence color underlines.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "agent-decision-matrix": {
    "id": "agent-decision-matrix",
    "name": "Multi-Agent Decision Matrix",
    "category": "ai-interactions",
    "description": "Multi-column matrix showing competing agent proposals reaching weighted consensus.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "citation-source-card": {
    "id": "citation-source-card",
    "name": "Interactive Source Citation Badge",
    "category": "ai-interactions",
    "description": "Numbered source pill expanding on click to show verbatim quoted text and reference URL.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  },
  "voice-waveform-sphere": {
    "id": "voice-waveform-sphere",
    "name": "Deformable 3D Speech Mesh Sphere",
    "category": "ai-interactions",
    "description": "Volumetric 3D wireframe sphere whose vertices ripple in real time matching vocal frequency.",
    "defaultProps": {
      "duration": 350,
      "accentColor": "#C5FF35"
    },
    "controls": [
      {
        "type": "slider",
        "label": "Duration (ms)",
        "prop": "duration",
        "min": 100,
        "max": 1000,
        "step": 50,
        "unit": "ms"
      },
      {
        "type": "color",
        "label": "Accent Color",
        "prop": "accentColor"
      }
    ],
    "params": [
      {
        "name": "duration",
        "type": "Duration",
        "defaultVal": "const Duration(milliseconds: 350)",
        "description": "Animation transition duration"
      },
      {
        "name": "accentColor",
        "type": "Color",
        "defaultVal": "const Color(0xFFC5FF35)",
        "description": "Primary interactive accent color"
      }
    ],
    "notes": "Designed using core Flutter AnimationController and CustomPainter."
  }
};
