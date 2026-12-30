import { CATEGORIES } from './categories.js';
import { ROADMAP_COMPONENTS } from './roadmap-components.js';

export { CATEGORIES };

const LIVE_COMPONENTS = [
  // =========================================================================
  // CATEGORY A — BUTTONS & MICRO-INTERACTIONS
  // =========================================================================
  {
    id: 'pop-button',
    name: 'Pop Button',
    category: 'buttons',
    badge: 'Micro-interaction',
    description: 'Spring-like responsive button with bouncy scale press feedback and dynamic glow aura.',
    defaultProps: {
      label: 'Explore Motion',
      scaleHover: 1.08,
      scaleActive: 0.92,
      duration: 250,
      accentColor: '#C5FF35'
    },
    controls: [
      { type: 'text', label: 'Button Text', prop: 'label' },
      { type: 'slider', label: 'Hover Scale', prop: 'scaleHover', min: 1.0, max: 1.3, step: 0.02 },
      { type: 'slider', label: 'Press Scale', prop: 'scaleActive', min: 0.8, max: 0.98, step: 0.02 },
      { type: 'slider', label: 'Duration (ms)', prop: 'duration', min: 100, max: 600, step: 50, unit: 'ms' },
      { type: 'color', label: 'Accent Color', prop: 'accentColor' }
    ],
    render: (container, props) => {
      const btn = document.createElement('button');
      btn.className = 'dn-pop-btn';
      btn.innerHTML = `<span>${props.label}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
      btn.style.backgroundColor = props.accentColor;
      btn.style.transitionDuration = `${props.duration}ms`;

      btn.addEventListener('mouseenter', () => {
        btn.style.transform = `scale(${props.scaleHover}) translateY(-2px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'scale(1) translateY(0)';
      });
      btn.addEventListener('mousedown', () => {
        btn.style.transform = `scale(${props.scaleActive}) translateY(2px)`;
      });
      btn.addEventListener('mouseup', () => {
        btn.style.transform = `scale(${props.scaleHover}) translateY(-2px)`;
      });

      container.innerHTML = '';
      container.appendChild(btn);

      return {
        restart: () => {
          btn.style.transform = 'scale(0.8)';
          setTimeout(() => {
            btn.style.transform = 'scale(1)';
          }, 80);
        },
        destroy: () => {}
      };
    },
    params: [
      { name: 'text', type: 'String', defaultVal: "'Explore Motion'", description: 'Button text label' },
      { name: 'accentColor', type: 'Color', defaultVal: 'Color(0xFFC5FF35)', description: 'Primary button background color' },
      { name: 'scaleHover', type: 'double', defaultVal: '1.08', description: 'Scale factor on pointer hover' },
      { name: 'scaleActive', type: 'double', defaultVal: '0.92', description: 'Scale factor while pressed' },
      { name: 'duration', type: 'Duration', defaultVal: '250ms', description: 'Animation transition duration' }
    ],
    notes: 'Uses SingleTickerProviderStateMixin with Tween and CurvedAnimation for springy physics.'
  },

  {
    id: 'radial-glow-button',
    name: 'Radial Glow Button',
    category: 'buttons',
    badge: 'Shader Effect',
    description: 'Dynamic button that tracks pointer coordinates to cast a high-precision radial gradient spotlight across its surface.',
    defaultProps: {
      label: 'Radial Glow',
      glowSize: 140,
      glowColor: '#C5FF35'
    },
    controls: [
      { type: 'text', label: 'Button Label', prop: 'label' },
      { type: 'slider', label: 'Glow Radius', prop: 'glowSize', min: 80, max: 240, step: 10, unit: 'px' },
      { type: 'color', label: 'Glow Color', prop: 'glowColor' }
    ],
    render: (container, props) => {
      const btn = document.createElement('button');
      btn.className = 'dn-radial-glow-btn';
      btn.innerHTML = `<span>${props.label}</span>`;
      btn.style.setProperty('--glow-size', `${props.glowSize}px`);

      let rect = null;
      let gx = 0;
      let gy = 0;
      let rafId = null;

      const handleEnter = () => { rect = btn.getBoundingClientRect(); };
      const handleMove = (e) => {
        if (!rect) rect = btn.getBoundingClientRect();
        gx = e.clientX - rect.left;
        gy = e.clientY - rect.top;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            btn.style.setProperty('--glow-x', `${gx}px`);
            btn.style.setProperty('--glow-y', `${gy}px`);
            rafId = null;
          });
        }
      };
      const handleLeave = () => { rect = null; };

      btn.addEventListener('pointerenter', handleEnter, { passive: true });
      btn.addEventListener('pointermove', handleMove, { passive: true });
      btn.addEventListener('pointerleave', handleLeave, { passive: true });

      container.innerHTML = '';
      container.appendChild(btn);

      return {
        restart: () => {
          btn.style.setProperty('--glow-x', '50%');
          btn.style.setProperty('--glow-y', '50%');
        },
        destroy: () => {
          if (rafId) cancelAnimationFrame(rafId);
          btn.removeEventListener('pointerenter', handleEnter);
          btn.removeEventListener('pointermove', handleMove);
          btn.removeEventListener('pointerleave', handleLeave);
        }
      };
    },
    params: [
      { name: 'text', type: 'String', defaultVal: "'Radial Glow'", description: 'Button label' },
      { name: 'glowColor', type: 'Color', defaultVal: 'Color(0xFFC5FF35)', description: 'Color of radial glow bloom' },
      { name: 'glowRadius', type: 'double', defaultVal: '140.0', description: 'Radius of spotlight falloff' }
    ],
    notes: 'Implements MouseRegion combined with CustomPainter to render hardware-accelerated radial shader in Flutter.'
  },

  {
    id: 'corner-button',
    name: 'Corner Button',
    category: 'buttons',
    badge: 'Sci-Fi UI',
    description: 'Chiseled 45-degree polygon corner button with glowing status accent dot and high-tech border feedback.',
    defaultProps: {
      label: 'INITIALIZE',
      accentColor: '#C5FF35',
      cutSize: 10
    },
    controls: [
      { type: 'text', label: 'Button Text', prop: 'label' },
      { type: 'slider', label: 'Corner Notch (px)', prop: 'cutSize', min: 4, max: 20, step: 2, unit: 'px' },
      { type: 'color', label: 'Accent Color', prop: 'accentColor' }
    ],
    render: (container, props) => {
      const btn = document.createElement('button');
      btn.className = 'dn-corner-btn';
      btn.textContent = props.label;
      btn.style.color = props.accentColor;
      btn.style.clipPath = `polygon(${props.cutSize}px 0%, 100% 0%, 100% calc(100% - ${props.cutSize}px), calc(100% - ${props.cutSize}px) 100%, 0% 100%, 0% ${props.cutSize}px)`;

      container.innerHTML = '';
      container.appendChild(btn);

      return {
        restart: () => {
          btn.classList.add('active');
          setTimeout(() => btn.classList.remove('active'), 300);
        },
        destroy: () => {}
      };
    },
    params: [
      { name: 'label', type: 'String', defaultVal: "'INITIALIZE'", description: 'Button text' },
      { name: 'accentColor', type: 'Color', defaultVal: 'Color(0xFFC5FF35)', description: 'Accent border & text tint' },
      { name: 'notchSize', type: 'double', defaultVal: '10.0', description: 'Bevel chamfer cut size' }
    ],
    notes: 'Uses Flutter CustomPainter Path with lineTo polygon clipping for sharp sci-fi geometry.'
  },

  {
    id: 'magnetic-button',
    name: 'Magnetic Button',
    category: 'buttons',
    badge: 'Physics',
    description: 'Calculates cursor proximity and attracts the button toward the pointer like a magnetic field.',
    defaultProps: {
      label: 'Pull Me',
      attraction: 0.35,
      radius: 90
    },
    controls: [
      { type: 'text', label: 'Label', prop: 'label' },
      { type: 'slider', label: 'Magnet Strength', prop: 'attraction', min: 0.1, max: 0.7, step: 0.05 },
      { type: 'slider', label: 'Button Size', prop: 'radius', min: 70, max: 130, step: 5, unit: 'px' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-magnetic-wrapper';
      wrap.style.padding = '4rem';

      const btn = document.createElement('button');
      btn.className = 'dn-magnetic-btn';
      btn.textContent = props.label;
      btn.style.width = `${props.radius}px`;
      btn.style.height = `${props.radius}px`;

      wrap.appendChild(btn);

      let rect = null;
      let dx = 0;
      let dy = 0;
      let rafId = null;

      const handleEnter = () => { rect = wrap.getBoundingClientRect(); };
      const handleMove = (e) => {
        if (!rect) rect = wrap.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        dx = (e.clientX - centerX) * props.attraction;
        dy = (e.clientY - centerY) * props.attraction;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
            rafId = null;
          });
        }
      };

      const handleLeave = () => {
        rect = null;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        btn.style.transform = 'translate3d(0px, 0px, 0)';
      };

      wrap.addEventListener('pointerenter', handleEnter, { passive: true });
      wrap.addEventListener('pointermove', handleMove, { passive: true });
      wrap.addEventListener('pointerleave', handleLeave, { passive: true });

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: handleLeave,
        destroy: () => {
          if (rafId) cancelAnimationFrame(rafId);
          wrap.removeEventListener('pointerenter', handleEnter);
          wrap.removeEventListener('pointermove', handleMove);
          wrap.removeEventListener('pointerleave', handleLeave);
        }
      };
    },
    params: [
      { name: 'text', type: 'String', defaultVal: "'Pull Me'", description: 'Centered button text' },
      { name: 'strength', type: 'double', defaultVal: '0.35', description: 'Magnetic attraction sensitivity' },
      { name: 'size', type: 'double', defaultVal: '90.0', description: 'Diameter of circular button' }
    ],
    notes: 'Calculates delta relative to RenderBox center and translates container with spring smoothing.'
  },

  // =========================================================================
  // CATEGORY B — TEXT & TRANSITIONS
  // =========================================================================
  {
    id: 'typing-text',
    name: 'Typing Text',
    category: 'text',
    badge: 'Sequential',
    description: 'Realistic typewriter character-by-character text reveal with blinking neon cursor and restart trigger.',
    defaultProps: {
      text: 'Build modern Flutter apps at hyperspeed.',
      speed: 45
    },
    controls: [
      { type: 'text', label: 'Message', prop: 'text' },
      { type: 'slider', label: 'Speed (ms)', prop: 'speed', min: 20, max: 120, step: 5, unit: 'ms' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-typing-container';

      const textSpan = document.createElement('span');
      const cursor = document.createElement('span');
      cursor.className = 'dn-typing-cursor';

      wrap.appendChild(textSpan);
      wrap.appendChild(cursor);

      let timer = null;
      let idx = 0;

      const run = () => {
        clearInterval(timer);
        textSpan.textContent = '';
        idx = 0;
        timer = setInterval(() => {
          if (idx < props.text.length) {
            textSpan.textContent += props.text[idx];
            idx++;
          } else {
            clearInterval(timer);
          }
        }, props.speed);
      };

      run();

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: run,
        destroy: () => clearInterval(timer)
      };
    },
    params: [
      { name: 'text', type: 'String', defaultVal: "'...'", description: 'String to type out' },
      { name: 'speed', type: 'Duration', defaultVal: '45ms', description: 'Delay per character' },
      { name: 'cursorColor', type: 'Color', defaultVal: 'Color(0xFFC5FF35)', description: 'Blinking cursor tint' }
    ],
    notes: 'Uses Timer.periodic for character appending alongside an AnimationController repeating blink cycle.'
  },

  {
    id: 'text-reveal',
    name: 'Text Reveal',
    category: 'text',
    badge: 'Mask Transition',
    description: 'Editorial slide-up reveal with geometric bounding mask and smooth cubic-bezier easing.',
    defaultProps: {
      headline: 'Next-Gen Motion',
      duration: 800
    },
    controls: [
      { type: 'text', label: 'Headline', prop: 'headline' },
      { type: 'slider', label: 'Duration (ms)', prop: 'duration', min: 300, max: 1500, step: 100, unit: 'ms' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-reveal-container';

      const h2 = document.createElement('h2');
      h2.className = 'dn-reveal-text';
      h2.textContent = props.headline;
      h2.style.animationDuration = `${props.duration}ms`;

      wrap.appendChild(h2);

      const trigger = () => {
        h2.style.animation = 'none';
        void h2.offsetHeight;
        h2.style.animation = `dnSlideUp ${props.duration}ms cubic-bezier(0.16, 1, 0.3, 1) forwards`;
      };

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: trigger,
        destroy: () => {}
      };
    },
    params: [
      { name: 'text', type: 'String', defaultVal: "'Next-Gen Motion'", description: 'Content to reveal' },
      { name: 'duration', type: 'Duration', defaultVal: '800ms', description: 'Transition speed' }
    ],
    notes: 'Combines ClipRect with SlideTransition to ensure text stays completely clipped until translated into view.'
  },

  {
    id: 'staggered-text',
    name: 'Staggered Text',
    category: 'text',
    badge: 'Stagger Animation',
    description: 'Sequentially animates words into view with staggered index delays and springy overshoot.',
    defaultProps: {
      phrase: 'Fluid expressive delightful interfaces for Flutter',
      staggerDelay: 60
    },
    controls: [
      { type: 'text', label: 'Sentence', prop: 'phrase' },
      { type: 'slider', label: 'Delay Step (ms)', prop: 'staggerDelay', min: 30, max: 150, step: 10, unit: 'ms' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-stagger-container';

      const renderWords = () => {
        wrap.innerHTML = '';
        const words = (props.phrase || 'Flutter Motion Design').split(' ');
        words.forEach((w, idx) => {
          const span = document.createElement('span');
          span.className = 'dn-stagger-word';
          span.textContent = w;
          span.style.animationDelay = `${idx * props.staggerDelay}ms`;
          wrap.appendChild(span);
        });
      };

      renderWords();

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: renderWords,
        destroy: () => {}
      };
    },
    params: [
      { name: 'text', type: 'String', defaultVal: "'...'", description: 'String split by whitespace' },
      { name: 'staggerDelay', type: 'Duration', defaultVal: '60ms', description: 'Offset delay between each word' }
    ],
    notes: 'Constructs staggered AnimationControllers inside Wrap widget with easeOutBack curves.'
  },

  // =========================================================================
  // CATEGORY C — CARDS & IMAGES
  // =========================================================================
  {
    id: 'cursor-card',
    name: 'Cursor Card',
    category: 'cards',
    badge: '3D Parallax',
    description: '3D perspective card tilting with pointer tracking and real-time glossy specular light reflection.',
    defaultProps: {
      title: 'Vengeance UI Pro',
      subtitle: 'FLUTTER MOTION KIT',
      maxTilt: 15
    },
    controls: [
      { type: 'text', label: 'Card Title', prop: 'title' },
      { type: 'text', label: 'Subtitle', prop: 'subtitle' },
      { type: 'slider', label: 'Max Tilt Angle', prop: 'maxTilt', min: 5, max: 30, step: 1, unit: 'deg' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-cursor-card-wrapper';

      const card = document.createElement('div');
      card.className = 'dn-cursor-card';
      card.innerHTML = `
        <div style="font-family:monospace; font-size:10px; color:#C5FF35; margin-bottom:auto;">⚡ DARTNOVA</div>
        <h4>${props.title}</h4>
        <p>${props.subtitle}</p>
      `;

      wrap.appendChild(card);

      let rect = null;
      let px = 0;
      let py = 0;
      let rafId = null;

      const handleEnter = () => { rect = card.getBoundingClientRect(); };
      const handleMove = (e) => {
        if (!rect) rect = card.getBoundingClientRect();
        px = e.clientX - rect.left;
        py = e.clientY - rect.top;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            if (!rect || !rect.width || !rect.height) {
              rafId = null;
              return;
            }
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const tiltX = ((py - cy) / cy) * -props.maxTilt;
            const tiltY = ((px - cx) / cx) * props.maxTilt;
            card.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(1.03, 1.03, 1)`;
            card.style.setProperty('--card-shine-x', `${((px / rect.width) * 100).toFixed(1)}%`);
            card.style.setProperty('--card-shine-y', `${((py / rect.height) * 100).toFixed(1)}%`);
            rafId = null;
          });
        }
      };

      const handleLeave = () => {
        rect = null;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      };

      card.addEventListener('pointerenter', handleEnter, { passive: true });
      card.addEventListener('pointermove', handleMove, { passive: true });
      card.addEventListener('pointerleave', handleLeave, { passive: true });

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: handleLeave,
        destroy: () => {
          if (rafId) cancelAnimationFrame(rafId);
          card.removeEventListener('pointerenter', handleEnter);
          card.removeEventListener('pointermove', handleMove);
          card.removeEventListener('pointerleave', handleLeave);
        }
      };
    },
    params: [
      { name: 'title', type: 'String', defaultVal: "'Vengeance UI Pro'", description: 'Main heading text' },
      { name: 'subtitle', type: 'String', defaultVal: "'FLUTTER MOTION KIT'", description: 'Subheading badge' },
      { name: 'maxTilt', type: 'double', defaultVal: '15.0', description: 'Maximum angular tilt in degrees' }
    ],
    notes: 'Sets Matrix4 entry(3, 2, 0.001) for real 3D perspective projection on pointer hover.'
  },

  {
    id: 'image-trail',
    name: 'Image Trail',
    category: 'experiments',
    badge: 'Pointer Physics',
    description: 'Renders dynamic thumbnail stamps along pointer motion path with organic rotational drift.',
    defaultProps: {
      trailDistance: 35
    },
    controls: [
      { type: 'slider', label: 'Trail Spacing (px)', prop: 'trailDistance', min: 20, max: 80, step: 5, unit: 'px' }
    ],
    render: (container, props) => {
      const canvas = document.createElement('div');
      canvas.className = 'dn-trail-canvas';
      canvas.innerHTML = '<div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); color:#666; font-size:13px; pointer-events:none;">Move pointer across canvas</div>';

      const colors = ['#C5FF35', '#38DDF8', '#A78BFA', '#F59E0B', '#EF4444'];
      const minDistSq = props.trailDistance * props.trailDistance;
      let rect = null;
      let lastX = -9999;
      let lastY = -9999;
      let colorIdx = 0;
      const timers = new Set();

      const handleEnter = () => { rect = canvas.getBoundingClientRect(); };
      const handleLeave = () => { rect = null; };
      const handleMove = (e) => {
        if (!rect) rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const dx = x - lastX;
        const dy = y - lastY;
        if (dx * dx + dy * dy > minDistSq) {
          lastX = x;
          lastY = y;
          const item = document.createElement('div');
          item.className = 'dn-trail-item';
          item.style.left = `${x}px`;
          item.style.top = `${y}px`;
          item.style.background = `linear-gradient(135deg, ${colors[colorIdx % colors.length]}, #111)`;
          item.style.setProperty('--trail-rot', `${(Math.random() - 0.5) * 30}deg`);
          colorIdx++;

          canvas.appendChild(item);
          const tid = setTimeout(() => {
            timers.delete(tid);
            item.remove();
          }, 800);
          timers.add(tid);
        }
      };

      canvas.addEventListener('pointerenter', handleEnter, { passive: true });
      canvas.addEventListener('pointermove', handleMove, { passive: true });
      canvas.addEventListener('pointerleave', handleLeave, { passive: true });

      container.innerHTML = '';
      container.appendChild(canvas);

      return {
        restart: () => {
          canvas.querySelectorAll('.dn-trail-item').forEach(el => el.remove());
        },
        destroy: () => {
          timers.forEach((tid) => clearTimeout(tid));
          timers.clear();
          canvas.removeEventListener('pointerenter', handleEnter);
          canvas.removeEventListener('pointermove', handleMove);
          canvas.removeEventListener('pointerleave', handleLeave);
        }
      };
    },
    params: [
      { name: 'spacing', type: 'double', defaultVal: '35.0', description: 'Pixel distance between spawned trail stamps' }
    ],
    notes: 'Listens to pointer movement distance and uses delayed particle purge for seamless performance.'
  },

  {
    id: 'diagonal-carousel',
    name: 'Diagonal Carousel',
    category: 'three-d',
    badge: '3D Gallery',
    description: 'Angled skew card track with smooth prev/next translation and dynamic focal card magnification.',
    defaultProps: {
      activeIndex: 1
    },
    controls: [
      { type: 'slider', label: 'Active Card Index', prop: 'activeIndex', min: 0, max: 2, step: 1 }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-diagonal-wrapper';

      const items = [
        { title: 'Motion 01', subtitle: 'Kinetic', color: '#38DDF8' },
        { title: 'Motion 02', subtitle: 'Dynamic', color: '#C5FF35' },
        { title: 'Motion 03', subtitle: 'Expressive', color: '#A78BFA' }
      ];

      items.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = `dn-diagonal-card ${idx === props.activeIndex ? 'active' : ''}`;
        card.innerHTML = `
          <div style="font-size:11px; font-family:monospace; color:${item.color}">${item.subtitle}</div>
          <h4 style="color:#FFF; font-size:16px;">${item.title}</h4>
          <div style="font-size:11px; color:#888;">Tap to focus</div>
        `;
        card.addEventListener('click', () => {
          wrap.querySelectorAll('.dn-diagonal-card').forEach((c, i) => {
            c.classList.toggle('active', i === idx);
          });
        });
        wrap.appendChild(card);
      });

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: () => {
          wrap.querySelectorAll('.dn-diagonal-card').forEach((c, i) => {
            c.classList.toggle('active', i === 1);
          });
        },
        destroy: () => {}
      };
    },
    params: [
      { name: 'initialIndex', type: 'int', defaultVal: '1', description: 'Index of active highlighted card' }
    ],
    notes: 'Rotates and skews container transform while animating card elevation on tap.'
  },

  {
    id: 'animated-card-stack',
    name: 'Animated Card Stack',
    category: 'cards',
    badge: 'Stack Layout',
    description: 'Overlapping physical card deck that cascades and fans out on tap with 3D depth layering.',
    defaultProps: {
      isExpanded: false
    },
    controls: [
      { type: 'toggle', label: 'Fan Out Stack', prop: 'isExpanded' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = `dn-stack-wrapper ${props.isExpanded ? 'expanded' : ''}`;

      for (let i = 1; i <= 3; i++) {
        const card = document.createElement('div');
        card.className = 'dn-stack-card';
        card.innerHTML = `
          <div style="font-size:11px; font-family:monospace; color:#A0A0A0">CARD #0${i}</div>
          <div style="font-weight:700; color:#FFF; font-size:15px;">Interactive Deck Layer</div>
          <div style="font-size:11px; color:#C5FF35;">Tap to Toggle</div>
        `;
        wrap.appendChild(card);
      }

      wrap.addEventListener('click', () => {
        wrap.classList.toggle('expanded');
      });

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: () => wrap.classList.remove('expanded'),
        destroy: () => {}
      };
    },
    params: [],
    notes: 'Leverages AnimatedPositioned and AnimatedRotation for effortless multi-card deck transitions.'
  },

  // =========================================================================
  // CATEGORY D — AVATARS & TOOLTIPS
  // =========================================================================
  {
    id: 'avatar-group',
    name: 'Avatar Group',
    category: 'media',
    badge: 'Hover Expansion',
    description: 'Overlapping social avatar avatars that expand, scale, and bring individual profiles to the front.',
    defaultProps: {
      count: 4,
      avatarSize: 46
    },
    controls: [
      { type: 'slider', label: 'Avatars Count', prop: 'count', min: 2, max: 6, step: 1 },
      { type: 'slider', label: 'Avatar Size', prop: 'avatarSize', min: 36, max: 60, step: 2, unit: 'px' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-avatar-group';

      const faces = [
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80'
      ];

      for (let i = 0; i < props.count; i++) {
        const item = document.createElement('div');
        item.className = 'dn-avatar-item';
        item.style.width = `${props.avatarSize}px`;
        item.style.height = `${props.avatarSize}px`;
        item.style.backgroundImage = `url(${faces[i % faces.length]})`;
        item.style.zIndex = i + 1;
        wrap.appendChild(item);
      }

      const overflow = document.createElement('div');
      overflow.className = 'dn-avatar-item dn-avatar-overflow';
      overflow.style.width = `${props.avatarSize}px`;
      overflow.style.height = `${props.avatarSize}px`;
      overflow.textContent = '+8';
      wrap.appendChild(overflow);

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: () => {},
        destroy: () => {}
      };
    },
    params: [
      { name: 'imageUrls', type: 'List<String>', defaultVal: '[]', description: 'List of avatar image links' },
      { name: 'size', type: 'double', defaultVal: '46.0', description: 'Avatar diameter' },
      { name: 'overlap', type: 'double', defaultVal: '14.0', description: 'Margin overlap in pixels' }
    ],
    notes: 'Coordinates negative margin overlap with MouseRegion hovered scale states.'
  },

  {
    id: 'tooltip-avatars',
    name: 'Tooltip Avatars',
    category: 'overlays',
    badge: 'Interactive Popover',
    description: 'Detailed user badge with animated floating card popover on hover or tap.',
    defaultProps: {
      username: 'Alex River',
      role: 'Flutter Motion Engineer'
    },
    controls: [
      { type: 'text', label: 'Name', prop: 'username' },
      { type: 'text', label: 'Role', prop: 'role' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-tooltip-avatar-container';

      const trigger = document.createElement('div');
      trigger.className = 'dn-tooltip-trigger';
      trigger.style.backgroundImage = 'url(https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80)';
      trigger.style.backgroundSize = 'cover';

      const popover = document.createElement('div');
      popover.className = 'dn-tooltip-popover';
      popover.innerHTML = `
        <div style="font-weight:700; color:#FFF; font-size:13px;">${props.username}</div>
        <div style="font-size:11px; color:#38DDF8; margin-bottom:6px;">${props.role}</div>
        <div style="display:flex; gap:4px;">
          <span class="badge badge-lime" style="font-size:9px;">Active</span>
          <span class="badge" style="font-size:9px;">Pro</span>
        </div>
      `;

      wrap.appendChild(trigger);
      wrap.appendChild(popover);

      // Support mobile tap toggle
      trigger.addEventListener('click', () => {
        wrap.classList.toggle('active');
      });

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: () => wrap.classList.remove('active'),
        destroy: () => {}
      };
    },
    params: [
      { name: 'name', type: 'String', defaultVal: "'Alex River'", description: 'User display name' },
      { name: 'role', type: 'String', defaultVal: "'...'", description: 'Subtext role badge' }
    ],
    notes: 'Renders an animated floating overlay card with Stack and Clip.none positioning.'
  },

  // =========================================================================
  // CATEGORY E — BACKGROUNDS & VISUAL EFFECTS
  // =========================================================================
  {
    id: 'animated-gradient',
    name: 'Animated Gradient',
    category: 'backgrounds',
    badge: 'Atmosphere',
    description: 'Smooth shifting multi-stop mesh ambient gradient background with infinite continuous movement.',
    defaultProps: {
      speed: 10
    },
    controls: [
      { type: 'slider', label: 'Speed (seconds)', prop: 'speed', min: 3, max: 20, step: 1, unit: 's' }
    ],
    render: (container, props) => {
      const box = document.createElement('div');
      box.className = 'dn-animated-gradient-box';
      box.style.animationDuration = `${props.speed}s`;
      box.innerHTML = `
        <div style="text-align:center;">
          <h3 style="color:#FFF; font-size:22px; margin-bottom:4px;">Mesh Gradient Field</h3>
          <p style="font-size:12px; color:#A0A0A0;">Atmospheric background ambient animation</p>
        </div>
      `;

      container.innerHTML = '';
      container.appendChild(box);

      return {
        restart: () => {
          box.style.animation = 'none';
          void box.offsetHeight;
          box.style.animation = `dnGradShift ${props.speed}s ease infinite`;
        },
        destroy: () => {}
      };
    },
    params: [
      { name: 'duration', type: 'Duration', defaultVal: '10s', description: 'Period of full gradient cycle' }
    ],
    notes: 'Uses AnimatedBuilder with mutating LinearGradient alignment offsets.'
  },

  {
    id: 'wave-animation',
    name: 'Wave Animation',
    category: 'backgrounds',
    badge: 'Procedural Wave',
    description: 'Multi-layer organic sine waves rendered on canvas with customizable amplitude and frequency.',
    defaultProps: {
      amplitude: 22,
      frequency: 0.02,
      speed: 0.04
    },
    controls: [
      { type: 'slider', label: 'Wave Amplitude', prop: 'amplitude', min: 10, max: 45, step: 2, unit: 'px' },
      { type: 'slider', label: 'Wave Speed', prop: 'speed', min: 0.01, max: 0.1, step: 0.01 }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-wave-container';

      const canvas = document.createElement('canvas');
      canvas.className = 'dn-wave-canvas';
      wrap.appendChild(canvas);

      let animId = null;
      let phase = 0;
      let lastTime = 0;
      let cssW = 360;
      let cssH = 220;
      let destroyed = false;
      const ctx = canvas.getContext('2d');

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cssW = wrap.clientWidth || 360;
        cssH = wrap.clientHeight || 220;
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const draw = (now = performance.now()) => {
        if (destroyed || !ctx) return;
        if (document.hidden) {
          lastTime = 0;
          animId = null;
          return;
        }
        const dt = lastTime ? Math.min((now - lastTime) / 16.6667, 2.5) : 1;
        lastTime = now;

        ctx.clearRect(0, 0, cssW, cssH);

        // Wave 1
        ctx.beginPath();
        ctx.moveTo(0, cssH);
        for (let x = 0; x <= cssW; x += 6) {
          const y = cssH * 0.6 + Math.sin(x * props.frequency + phase) * props.amplitude;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(cssW, cssH);
        ctx.fillStyle = 'rgba(56, 221, 248, 0.2)';
        ctx.fill();

        // Wave 2
        ctx.beginPath();
        ctx.moveTo(0, cssH);
        for (let x = 0; x <= cssW; x += 6) {
          const y = cssH * 0.65 + Math.sin(x * (props.frequency * 1.2) + phase * 1.3) * (props.amplitude * 0.8);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(cssW, cssH);
        ctx.fillStyle = 'rgba(197, 255, 53, 0.25)';
        ctx.fill();

        phase += props.speed * dt;
        animId = requestAnimationFrame(draw);
      };

      const onVisibility = () => {
        if (!document.hidden && !destroyed && !animId) {
          lastTime = 0;
          animId = requestAnimationFrame(draw);
        }
      };

      container.innerHTML = '';
      container.appendChild(wrap);
      resize();
      document.addEventListener('visibilitychange', onVisibility);
      draw();

      return {
        restart: () => { phase = 0; },
        destroy: () => {
          destroyed = true;
          document.removeEventListener('visibilitychange', onVisibility);
          if (animId) cancelAnimationFrame(animId);
        }
      };
    },
    params: [
      { name: 'amplitude', type: 'double', defaultVal: '22.0', description: 'Peak wave crest height' },
      { name: 'speed', type: 'double', defaultVal: '1.0', description: 'Wave translation velocity factor' }
    ],
    notes: 'Implements sine curve plotting inside CustomPainter with continuously progressing phase angle.'
  },

  {
    id: 'neon-gradient',
    name: 'Neon Gradient Effect',
    category: 'backgrounds',
    badge: 'Cyberpunk Glow',
    description: 'Electric animated gradient border aura with double-layer soft gaussian blur diffusion.',
    defaultProps: {
      blurRadius: 14
    },
    controls: [
      { type: 'slider', label: 'Glow Intensity', prop: 'blurRadius', min: 6, max: 28, step: 2, unit: 'px' }
    ],
    render: (container, props) => {
      const card = document.createElement('div');
      card.className = 'dn-neon-gradient-card';
      card.innerHTML = `
        <div style="text-align:center; padding:1rem;">
          <div style="font-family:monospace; font-size:10px; color:#C5FF35;">CYBERPUNK GLOW</div>
          <h4 style="color:#FFF; font-size:17px; margin-top:4px;">Neon Border Aura</h4>
        </div>
      `;

      container.innerHTML = '';
      container.appendChild(card);

      return {
        restart: () => {},
        destroy: () => {}
      };
    },
    params: [
      { name: 'child', type: 'Widget', defaultVal: '...', description: 'Card content widget' }
    ],
    notes: 'Uses animated SweepGradient with GradientRotation inside container padding border.'
  },

  {
    id: 'particle-motion',
    name: 'Particle Motion',
    category: 'backgrounds',
    badge: 'Physics Canvas',
    description: 'Dynamic constellation of particles connected by distance-based affinity vectors with pointer repulsion.',
    defaultProps: {
      particleCount: 28,
      speed: 1
    },
    controls: [
      { type: 'slider', label: 'Particle Count', prop: 'particleCount', min: 10, max: 60, step: 2 },
      { type: 'slider', label: 'Velocity', prop: 'speed', min: 0.5, max: 2.5, step: 0.25 }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-particle-box';

      const canvas = document.createElement('canvas');
      canvas.className = 'dn-particle-canvas';
      wrap.appendChild(canvas);

      let animId = null;
      let lastTime = 0;
      let cssW = 400;
      let cssH = 260;
      let destroyed = false;
      let particles = [];
      const ctx = canvas.getContext('2d');
      const LINK_DIST = 65;
      const LINK_DIST_SQ = LINK_DIST * LINK_DIST;

      const init = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cssW = wrap.clientWidth || 400;
        cssH = wrap.clientHeight || 260;
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        particles = [];
        for (let i = 0; i < props.particleCount; i++) {
          particles.push({
            x: Math.random() * cssW,
            y: Math.random() * cssH,
            vx: (Math.random() - 0.5) * 1.5 * props.speed,
            vy: (Math.random() - 0.5) * 1.5 * props.speed,
            r: Math.random() * 2 + 1.5
          });
        }
      };

      const draw = (now = performance.now()) => {
        if (destroyed || !ctx) return;
        if (document.hidden) {
          lastTime = 0;
          animId = null;
          return;
        }
        const dt = lastTime ? Math.min((now - lastTime) / 16.6667, 2.5) : 1;
        lastTime = now;

        ctx.clearRect(0, 0, cssW, cssH);
        ctx.fillStyle = '#C5FF35';

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          if (p.x < 0 || p.x > cssW) p.vx *= -1;
          if (p.y < 0 || p.y > cssH) p.vy *= -1;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          // Squared-distance early exit skips ~85% of sqrt calls
          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p.x - p2.x;
            const dy = p.y - p2.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < LINK_DIST_SQ) {
              const dist = Math.sqrt(distSq);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `rgba(197, 255, 53, ${(0.4 * (1 - dist / LINK_DIST)).toFixed(3)})`;
              ctx.stroke();
            }
          }
        }

        animId = requestAnimationFrame(draw);
      };

      const onVisibility = () => {
        if (!document.hidden && !destroyed && !animId) {
          lastTime = 0;
          animId = requestAnimationFrame(draw);
        }
      };

      container.innerHTML = '';
      container.appendChild(wrap);
      init();
      document.addEventListener('visibilitychange', onVisibility);
      draw();

      return {
        restart: init,
        destroy: () => {
          destroyed = true;
          document.removeEventListener('visibilitychange', onVisibility);
          if (animId) cancelAnimationFrame(animId);
        }
      };
    },
    params: [
      { name: 'count', type: 'int', defaultVal: '28', description: 'Number of floating particles' }
    ],
    notes: 'Calculates particle collision and distance thresholds in CustomPainter paint loop.'
  },

  {
    id: 'animated-welcome-screen',
    name: 'Animated Welcome Screen',
    category: 'transitions',
    badge: 'Full Canvas Flow',
    description: 'Onboarding hero sequence with progressive staggered typography entrance, radial backdrop, and glowing action button.',
    defaultProps: {
      title: 'Welcome to DartNova',
      subtitle: 'The Interactive Motion Standard for Flutter'
    },
    controls: [
      { type: 'text', label: 'Hero Title', prop: 'title' },
      { type: 'text', label: 'Hero Subtitle', prop: 'subtitle' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-welcome-screen';

      const renderContent = () => {
        wrap.innerHTML = `
          <div style="font-family:monospace; font-size:11px; color:#C5FF35; letter-spacing:0.12em;">● INITIALIZED</div>
          <h2 class="dn-welcome-title">${props.title}</h2>
          <p class="dn-welcome-sub">${props.subtitle}</p>
          <button class="dn-pop-btn" style="margin-top:10px; font-size:13px; padding:0.5rem 1.25rem;">Get Started</button>
        `;
      };

      renderContent();

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: renderContent,
        destroy: () => {}
      };
    },
    params: [
      { name: 'title', type: 'String', defaultVal: "'Welcome to DartNova'", description: 'Hero title' },
      { name: 'subtitle', type: 'String', defaultVal: "'...'", description: 'Supporting descriptor' }
    ],
    notes: 'Combines FadeTransition and SlideTransition with easeOutCubic curve for welcoming entrance.'
  },

  {
    id: 'spotlight-effect',
    name: 'Spotlight Effect',
    category: 'backgrounds',
    badge: 'Pointer Mask',
    description: 'Pointer-following circular beam that illuminates hidden textured grid surfaces in real-time.',
    defaultProps: {
      spotlightRadius: 180
    },
    controls: [
      { type: 'slider', label: 'Spotlight Beam Radius', prop: 'spotlightRadius', min: 100, max: 300, step: 20, unit: 'px' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-spotlight-wrapper';
      wrap.innerHTML = `
        <div style="text-align:center; pointer-events:none; z-index:2;">
          <h4 style="color:#FFF; font-size:17px;">Spotlight Flashlight</h4>
          <p style="font-size:12px; color:#A0A0A0;">Hover around to illuminate grid</p>
        </div>
      `;

      const beam = document.createElement('div');
      beam.className = 'dn-spotlight-beam';
      beam.style.width = `${props.spotlightRadius}px`;
      beam.style.height = `${props.spotlightRadius}px`;
      wrap.appendChild(beam);

      let rect = null;
      let sx = 0;
      let sy = 0;
      let rafId = null;

      const handleEnter = () => { rect = wrap.getBoundingClientRect(); };
      const handleMove = (e) => {
        if (!rect) rect = wrap.getBoundingClientRect();
        sx = e.clientX - rect.left;
        sy = e.clientY - rect.top;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            beam.style.setProperty('--spot-x', `${sx}px`);
            beam.style.setProperty('--spot-y', `${sy}px`);
            rafId = null;
          });
        }
      };
      const handleLeave = () => { rect = null; };

      wrap.addEventListener('pointerenter', handleEnter, { passive: true });
      wrap.addEventListener('pointermove', handleMove, { passive: true });
      wrap.addEventListener('pointerleave', handleLeave, { passive: true });

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: () => {
          beam.style.setProperty('--spot-x', '190px');
          beam.style.setProperty('--spot-y', '100px');
        },
        destroy: () => {
          if (rafId) cancelAnimationFrame(rafId);
          wrap.removeEventListener('pointerenter', handleEnter);
          wrap.removeEventListener('pointermove', handleMove);
          wrap.removeEventListener('pointerleave', handleLeave);
        }
      };
    },
    params: [
      { name: 'radius', type: 'double', defaultVal: '180.0', description: 'Illumination radius' }
    ],
    notes: 'Uses foregroundPainter on CustomPaint to overlay a dynamic illuminated spotlight.'
  },

  {
    id: 'shimmer-effect',
    name: 'Shimmer Effect',
    category: 'loaders',
    badge: 'Loading Skeleton',
    description: 'Iridescent high-speed linear gradient wave sweeping across placeholder skeleton surfaces.',
    defaultProps: {
      speed: 2.2
    },
    controls: [
      { type: 'slider', label: 'Sweep Duration (s)', prop: 'speed', min: 1.0, max: 4.0, step: 0.2, unit: 's' }
    ],
    render: (container, props) => {
      const card = document.createElement('div');
      card.className = 'dn-shimmer-card';
      card.innerHTML = `
        <div class="dn-shimmer-line title"></div>
        <div class="dn-shimmer-line"></div>
        <div class="dn-shimmer-line short"></div>
      `;

      card.style.setProperty('--shimmer-speed', `${props.speed}s`);

      container.innerHTML = '';
      container.appendChild(card);

      return {
        restart: () => {},
        destroy: () => {}
      };
    },
    params: [
      { name: 'duration', type: 'Duration', defaultVal: '2200ms', description: 'Duration of single shimmer cycle' },
      { name: 'child', type: 'Widget', defaultVal: '...', description: 'Skeleton layout widget to mask' }
    ],
    notes: 'Implements ShaderMask with BlendMode.srcATop for hardware-accelerated skeleton shimmer.'
  },

  {
    id: 'spring-fab',
    name: 'Spring Speed Dial FAB',
    category: 'navigation',
    badge: 'Elastic Spring',
    description: 'Floating action button that rotates and bursts into staggered circular secondary actions with spring overshoot.',
    defaultProps: {
      actionCount: 3,
      isOpen: false
    },
    controls: [
      { type: 'toggle', label: 'Toggle Speed Dial', prop: 'isOpen' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.className = 'dn-speed-dial-wrap';
      wrap.style.cssText = 'position:relative; width:160px; height:200px; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding-bottom:10px;';

      const icons = ['⚡', '💡', '🚀'];
      const actionsContainer = document.createElement('div');
      actionsContainer.className = 'dn-speed-dial-actions';
      actionsContainer.style.cssText = 'display:flex; flex-direction:column; gap:12px; margin-bottom:14px;';

      for (let i = 0; i < props.actionCount; i++) {
        const item = document.createElement('div');
        item.className = 'dn-speed-dial-item';
        item.style.cssText = `
          width:42px; height:42px; border-radius:50%; background:#161616; border:1.5px solid var(--accent-cyan);
          display:flex; align-items:center; justify-content:center; color:var(--accent-cyan); font-size:16px;
          box-shadow:0 0 16px rgba(56, 221, 248, 0.35); transition:all 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          transform:${props.isOpen ? 'scale(1) translateY(0)' : 'scale(0) translateY(40px)'};
          opacity:${props.isOpen ? '1' : '0'};
          transition-delay:${props.isOpen ? `${i * 60}ms` : '0ms'};
          cursor:pointer;
        `;
        item.textContent = icons[i % icons.length];
        actionsContainer.appendChild(item);
      }

      const mainBtn = document.createElement('button');
      mainBtn.className = 'dn-speed-dial-main';
      mainBtn.style.cssText = `
        width:56px; height:56px; border-radius:50%; background:var(--accent-primary);
        display:flex; align-items:center; justify-content:center; color:#080808; font-size:24px; font-weight:bold;
        box-shadow:0 4px 20px var(--accent-primary-glow); transition:transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        transform:${props.isOpen ? 'rotate(45deg)' : 'rotate(0deg)'};
        cursor:pointer;
      `;
      mainBtn.innerHTML = '+';

      wrap.appendChild(actionsContainer);
      wrap.appendChild(mainBtn);

      let openState = Boolean(props.isOpen);
      const applyOpenState = (nextOpen) => {
        openState = nextOpen;
        mainBtn.style.transform = openState ? 'rotate(45deg)' : 'rotate(0deg)';
        const items = actionsContainer.children;
        for (let j = 0; j < items.length; j++) {
          items[j].style.transform = openState ? 'scale(1) translateY(0)' : 'scale(0) translateY(40px)';
          items[j].style.opacity = openState ? '1' : '0';
          items[j].style.pointerEvents = openState ? 'auto' : 'none';
          items[j].style.transitionDelay = openState ? `${j * 60}ms` : '0ms';
        }
      };

      const toggle = () => applyOpenState(!openState);
      mainBtn.addEventListener('click', toggle);

      // Start closed -> pop open smoothly if not explicitly toggled off on Replay
      let replayTimer = null;
      applyOpenState(openState);

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: () => {
          clearTimeout(replayTimer);
          applyOpenState(false);
          replayTimer = setTimeout(() => applyOpenState(true), 120);
        },
        destroy: () => clearTimeout(replayTimer)
      };
    },
    params: [
      { name: 'actionIcons', type: 'List<IconData>', defaultVal: '[Icons.bolt, ...]', description: 'Child action button icons' },
      { name: 'onActionTap', type: 'ValueChanged<int>?', defaultVal: 'null', description: 'Callback with tapped child index' }
    ],
    notes: 'Coordinates an elasticOut curve on an expanding distance scale alongside smooth 45-degree rotation.'
  },

  {
    id: 'fluid-tab-bar',
    name: 'Fluid Elastic Tab Bar',
    category: 'navigation',
    badge: 'Liquid Navigation',
    description: 'Segmented indicator pill that dynamically snaps and stretches between tab targets with spring inertia.',
    defaultProps: {
      initialTab: 0
    },
    controls: [
      { type: 'slider', label: 'Active Tab Index', prop: 'initialTab', min: 0, max: 3, step: 1 }
    ],
    render: (container, props) => {
      const tabs = ['Motion', 'Physics', 'Shader', 'Gesture'];
      const wrap = document.createElement('div');
      wrap.className = 'dn-fluid-tab-wrap';
      wrap.style.cssText = 'display:inline-flex; background:#141414; padding:4px; border-radius:30px; border:1px solid #262626; position:relative; align-items:center;';

      const pill = document.createElement('div');
      pill.className = 'dn-fluid-tab-pill';
      pill.style.cssText = 'position:absolute; top:4px; left:4px; height:calc(100% - 8px); border-radius:24px; background:var(--accent-primary); box-shadow:0 0 16px var(--accent-primary-glow); transition:transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); pointer-events:none; z-index:1;';
      wrap.appendChild(pill);

      const initialIdx = Math.max(0, Math.min(tabs.length - 1, Number(props.initialTab) || 0));
      let activeIdx = initialIdx;
      const buttons = [];

      const updateActive = (idx) => {
        activeIdx = idx;
        buttons.forEach((b, i) => {
          b.style.color = i === idx ? '#080808' : '#A0A0A0';
        });
        const target = buttons[idx];
        if (target) {
          const width = target.offsetWidth || 78;
          const offset = target.offsetLeft ? target.offsetLeft - 4 : idx * 78;
          pill.style.width = `${width}px`;
          pill.style.transform = `translateX(${offset}px)`;
        }
      };

      tabs.forEach((tab, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = tab;
        btn.style.cssText = 'position:relative; z-index:2; min-width:74px; padding:10px 16px; border-radius:24px; font-size:13px; font-weight:700; cursor:pointer; background:transparent; border:none; transition:color 0.22s ease;';
        btn.addEventListener('click', () => updateActive(idx));
        buttons.push(btn);
        wrap.appendChild(btn);
      });

      container.innerHTML = '';
      container.appendChild(wrap);
      updateActive(initialIdx);
      const rafId = requestAnimationFrame(() => updateActive(initialIdx));

      return {
        restart: () => updateActive((activeIdx + 1) % tabs.length),
        destroy: () => cancelAnimationFrame(rafId)
      };
    },
    params: [
      { name: 'tabs', type: 'List<String>', defaultVal: "['Motion', ...]", description: 'Tab text labels' },
      { name: 'onTabSelected', type: 'ValueChanged<int>?', defaultVal: 'null', description: 'Callback when tab is selected' }
    ],
    notes: 'Uses AnimatedContainer with Curves.easeOutBack to achieve elastic pill stretching.'
  },

  {
    id: 'swipeable-card',
    name: 'Swipeable Physics Card',
    category: 'gestures',
    badge: 'Physics Gesture',
    description: 'Interactive draggable card that calculates horizontal displacement and angular tilt, with spring snap-back physics.',
    defaultProps: {
      title: 'Swipe Me',
      subtitle: 'Interactive Physics Spring'
    },
    controls: [
      { type: 'text', label: 'Card Title', prop: 'title' },
      { type: 'text', label: 'Subtitle', prop: 'subtitle' }
    ],
    render: (container, props) => {
      const card = document.createElement('div');
      card.className = 'dn-swipeable-card';
      card.style.cssText = `
        width:280px; height:180px; padding:20px; background:#141414; border-radius:16px;
        border:1.5px solid #292929; display:flex; flex-direction:column; justify-content:space-between;
        cursor:grab; user-select:none; transition:box-shadow 0.2s ease;
        box-shadow:0 10px 30px rgba(0,0,0,0.7);
      `;
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between;">
          <span style="font-family:monospace; font-size:10px; color:var(--accent-primary);">PHYSICS GESTURE</span>
          <span style="color:#666; font-size:12px;">✋ Drag left/right</span>
        </div>
        <div>
          <h4 style="color:#FFF; font-size:20px;">${props.title}</h4>
          <p style="color:var(--accent-cyan); font-size:12px;">${props.subtitle}</p>
        </div>
        <div style="font-size:11px; color:#555;">Releases with spring return</div>
      `;

      card.style.touchAction = 'pan-y';
      card.style.willChange = 'transform';

      let isDragging = false;
      let startX = 0;
      let curX = 0;
      let rafId = null;

      const onStart = (e) => {
        isDragging = true;
        startX = e.clientX ?? (e.touches && e.touches[0]?.clientX) ?? 0;
        card.style.cursor = 'grabbing';
        card.style.transition = 'none';
        if (e.pointerId !== undefined && card.setPointerCapture) {
          try { card.setPointerCapture(e.pointerId); } catch (_) {}
        }
      };

      const onMove = (e) => {
        if (!isDragging) return;
        curX = (e.clientX ?? (e.touches && e.touches[0]?.clientX) ?? startX) - startX;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            const rot = (curX / 200) * 15;
            card.style.transform = `translate3d(${curX}px, 0px, 0) rotate(${rot.toFixed(2)}deg)`;
            card.style.borderColor = Math.abs(curX) > 40 ? 'var(--accent-primary)' : '#292929';
            rafId = null;
          });
        }
      };

      const onEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        card.style.cursor = 'grab';
        card.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275), border-color 0.3s ease';
        card.style.transform = 'translate3d(0px, 0px, 0) rotate(0deg)';
        card.style.borderColor = '#292929';
      };

      card.addEventListener('pointerdown', onStart, { passive: true });
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onEnd, { passive: true });
      window.addEventListener('pointercancel', onEnd, { passive: true });

      container.innerHTML = '';
      container.appendChild(card);

      return {
        restart: () => {
          card.style.transform = 'translate3d(0px, 0px, 0) rotate(0deg)';
        },
        destroy: () => {
          if (rafId) cancelAnimationFrame(rafId);
          card.removeEventListener('pointerdown', onStart);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onEnd);
          window.removeEventListener('pointercancel', onEnd);
        }
      };
    },
    params: [
      { name: 'title', type: 'String', defaultVal: "'Swipe Me'", description: 'Primary card label' },
      { name: 'subtitle', type: 'String', defaultVal: "'...'", description: 'Subheading badge' }
    ],
    notes: 'Handles pan gestures and smoothly resets dragOffset using elasticOut animation controller.'
  },

  {
    id: 'glow-pulse-card',
    name: 'Glow Pulse Card',
    category: 'cards',
    badge: 'Breathing Glow',
    description: 'High-end card with continuous sinusoidal breathing border glow aura and specular ambient reflection.',
    defaultProps: {
      pulseSpeed: 2
    },
    controls: [
      { type: 'slider', label: 'Pulse Period (s)', prop: 'pulseSpeed', min: 1, max: 5, step: 0.5, unit: 's' }
    ],
    render: (container, props) => {
      const card = document.createElement('div');
      card.className = 'dn-pulse-card';
      card.style.cssText = `
        width:280px; height:180px; border-radius:16px; background:#121212;
        padding:20px; display:flex; flex-direction:column; justify-content:space-between;
        position:relative; animation:dnBorderPulse ${props.pulseSpeed}s infinite ease-in-out;
      `;
      card.innerHTML = `
        <div style="font-family:monospace; font-size:10px; color:var(--accent-primary);">BREATHING PULSE</div>
        <div>
          <h4 style="color:#FFF; font-size:18px;">Ambient Neon Glow</h4>
          <p style="color:#888; font-size:12px; margin-top:4px;">Dynamic border lumen cycle</p>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <span class="status-dot" style="color:var(--accent-primary);"></span>
          <span style="font-size:11px; color:#A0A0A0; font-family:var(--font-mono);">Active loop</span>
        </div>
      `;

      container.innerHTML = '';
      container.appendChild(card);

      return {
        restart: () => {},
        destroy: () => {}
      };
    },
    params: [
      { name: 'pulseColor', type: 'Color', defaultVal: 'Color(0xFFC5FF35)', description: 'Color of pulsating glow perimeter' },
      { name: 'duration', type: 'Duration', defaultVal: '2s', description: 'Period of full breathe cycle' }
    ],
    notes: 'Loops AnimationController in reverse:true with AnimatedBuilder modulating box shadow and alpha.'
  },

  {
    id: 'kinetic-marquee',
    name: 'Kinetic Marquee Banner',
    category: 'text',
    badge: 'Continuous Flow',
    description: 'Smooth, hardware-accelerated horizontal kinetic typography banner with infinite looping and pause-on-hover.',
    defaultProps: {
      message: 'MOTION FOR FLUTTER • DARTNOVA 1.0 • ZERO PUB DEPENDENCIES • 60-120 FPS NATIVE',
      speed: 12
    },
    controls: [
      { type: 'text', label: 'Marquee Text', prop: 'message' },
      { type: 'slider', label: 'Loop Speed (s)', prop: 'speed', min: 6, max: 24, step: 2, unit: 's' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'width:100%; max-width:440px; overflow:hidden; white-space:nowrap; border-radius:12px; background:#121212; border:1px solid #282828; padding:12px 0;';

      const track = document.createElement('div');
      track.style.cssText = `display:inline-block; animation:dnMarqueeScroll ${props.speed}s linear infinite;`;

      const content = `<span style="font-family:var(--font-mono); font-size:14px; font-weight:bold; color:var(--text-primary);">${props.message} • ${props.message} • </span>`;
      track.innerHTML = content + content;

      wrap.appendChild(track);

      wrap.addEventListener('mouseenter', () => {
        track.style.animationPlayState = 'paused';
      });
      wrap.addEventListener('mouseleave', () => {
        track.style.animationPlayState = 'running';
      });

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: () => {
          track.style.animation = 'none';
          void track.offsetHeight;
          track.style.animation = `dnMarqueeScroll ${props.speed}s linear infinite`;
        },
        destroy: () => {}
      };
    },
    params: [
      { name: 'text', type: 'String', defaultVal: "'...'", description: 'Content string to repeat in ticker' },
      { name: 'velocity', type: 'double', defaultVal: '50.0', description: 'Scroll translation speed factor' }
    ],
    notes: 'Leverages continuous ScrollController translation driven by a looping AnimationController.'
  },

  {
    id: 'neon-gauge',
    name: 'Procedural Neon Gauge',
    category: 'charts',
    badge: 'CustomPainter Arc',
    description: 'Hardware-accelerated procedural radial meter with glowing neon stroke sweep and digital percentage readout.',
    defaultProps: {
      percent: 85
    },
    controls: [
      { type: 'slider', label: 'Progress (%)', prop: 'percent', min: 10, max: 100, step: 5, unit: '%' }
    ],
    render: (container, props) => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:relative; width:180px; height:180px; display:flex; align-items:center; justify-content:center;';

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.style.cssText = 'width:100%; height:100%; transform:rotate(-90deg);';

      // Background Track
      const circleBg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circleBg.setAttribute('cx', '50');
      circleBg.setAttribute('cy', '50');
      circleBg.setAttribute('r', '40');
      circleBg.setAttribute('fill', 'none');
      circleBg.setAttribute('stroke', '#222222');
      circleBg.setAttribute('stroke-width', '8');

      // Active Arc
      const circumference = 2 * Math.PI * 40;
      const offset = circumference - (props.percent / 100) * circumference;

      const circleActive = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circleActive.setAttribute('cx', '50');
      circleActive.setAttribute('cy', '50');
      circleActive.setAttribute('r', '40');
      circleActive.setAttribute('fill', 'none');
      circleActive.setAttribute('stroke', 'var(--accent-primary)');
      circleActive.setAttribute('stroke-width', '8');
      circleActive.setAttribute('stroke-dasharray', `${circumference}`);
      circleActive.setAttribute('stroke-dashoffset', `${offset}`);
      circleActive.setAttribute('stroke-linecap', 'round');
      circleActive.style.cssText = 'transition:stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1); filter:drop-shadow(0 0 8px var(--accent-primary));';

      svg.appendChild(circleBg);
      svg.appendChild(circleActive);

      const label = document.createElement('div');
      label.style.cssText = 'position:absolute; text-align:center; font-family:var(--font-mono);';
      label.innerHTML = `
        <div style="font-size:26px; font-weight:bold; color:var(--accent-primary);">${props.percent}%</div>
        <div style="font-size:9px; color:#888; letter-spacing:1px;">FPS LOAD</div>
      `;

      wrap.appendChild(svg);
      wrap.appendChild(label);

      container.innerHTML = '';
      container.appendChild(wrap);

      return {
        restart: () => {
          circleActive.setAttribute('stroke-dashoffset', `${circumference}`);
          setTimeout(() => {
            circleActive.setAttribute('stroke-dashoffset', `${offset}`);
          }, 50);
        },
        destroy: () => {}
      };
    },
    params: [
      { name: 'value', type: 'double', defaultVal: '0.75', description: 'Normalized gauge percentage (0.0 to 1.0)' },
      { name: 'neonColor', type: 'Color', defaultVal: 'Color(0xFFC5FF35)', description: 'Arc stroke & glow color' }
    ],
    notes: 'Draws dual arcs with Canvas.drawArc and StrokeCap.round for high-precision procedural rendering.'
  }
];

export const COMPONENTS = [
  ...LIVE_COMPONENTS.map(c => ({
    ...c,
    status: 'complete',
    difficulty: c.difficulty || 'intermediate',
    dependencies: c.dependencies || []
  })),
  ...ROADMAP_COMPONENTS
];

export function getComponentById(id) {
  return COMPONENTS.find(c => c.id === id) || COMPONENTS[0];
}

export function getComponentsByCategory(catId) {
  if (catId === 'all') return COMPONENTS;
  return COMPONENTS.filter(c => c.category === catId);
}

