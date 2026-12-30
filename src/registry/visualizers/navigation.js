/**
 * DartNova Navigation & Menus Visualizers (Interactive Motion UI)
 * Full interactive animations with live accentColor & duration binding and clean teardown
 */

export function renderNavigationVisualizer(id, name, icon, accent, duration, stage) {
  const dur = Math.max(100, Number(duration) || 350);
  const spring = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
  const timers = new Set();
  const schedule = (fn, ms) => {
    const t = setTimeout(() => {
      timers.delete(t);
      fn();
    }, ms);
    timers.add(t);
    return t;
  };

  let restartFn = () => {};
  let customDestroy = () => {};

  const destroyFn = () => {
    for (const t of timers) clearTimeout(t);
    timers.clear();
    customDestroy();
  };

  // 1. Animated Bottom Navigation (Bouncing icon + sliding active indicator pill)
  if (id === 'animated-bottom-nav') {
    const tabs = [
      { label: 'Home', glyph: '⌂' },
      { label: 'Explore', glyph: '◎' },
      { label: 'Alerts', glyph: '◈' },
      { label: 'Profile', glyph: '●' }
    ];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:240px; height:58px; border-radius:16px; background:#141724; border:1px solid #293246; display:flex; align-items:center; justify-content:space-around; padding:0 6px; box-sizing:border-box; box-shadow:0 12px 28px rgba(0,0,0,0.45);';

    const indicator = document.createElement('div');
    indicator.style.cssText = `position:absolute; top:6px; left:6px; width:54px; height:44px; border-radius:12px; background:${accent}1F; border:1px solid ${accent}66; transition:transform ${dur}ms ${spring}; pointer-events:none;`;
    wrap.appendChild(indicator);

    const btns = tabs.map((t, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', t.label);
      btn.style.cssText = `position:relative; z-index:2; flex:1; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; background:none; border:none; cursor:pointer; color:#718096; transition:transform ${dur}ms ${spring}, color ${Math.round(dur * 0.7)}ms ease;`;
      btn.innerHTML = `<span class="bnav-g" style="font-size:16px; line-height:1;">${t.glyph}</span><span class="bnav-l" style="font-size:9px; font-weight:700; letter-spacing:0.02em;">${t.label}</span><span class="bnav-d" style="width:4px; height:4px; border-radius:50%; background:${accent}; opacity:0; transform:scale(0); transition:all ${dur}ms ${spring};"></span>`;
      wrap.appendChild(btn);
      return btn;
    });

    let active = 0;
    const select = (idx) => {
      active = idx;
      indicator.style.transform = `translateX(${idx * 57}px)`;
      btns.forEach((b, i) => {
        const isAct = i === idx;
        b.style.color = isAct ? accent : '#718096';
        b.style.transform = isAct ? 'translateY(-4px) scale(1.06)' : 'translateY(0) scale(1)';
        const dot = b.querySelector('.bnav-d');
        dot.style.opacity = isAct ? '1' : '0';
        dot.style.transform = isAct ? 'scale(1)' : 'scale(0)';
      });
    };

    btns.forEach((b, i) => b.addEventListener('click', () => select(i)));
    select(0);
    stage.appendChild(wrap);
    restartFn = () => select((active + 1) % tabs.length);

  // 2. Mac OS Floating Dock (Gaussian proximity magnification + click bounce)
  } else if (id === 'floating-dock') {
    const items = [
      { label: 'Home', glyph: '⌂' },
      { label: 'Motion', glyph: '⚡' },
      { label: 'Charts', glyph: '◔' },
      { label: 'Layers', glyph: '❖' },
      { label: 'Settings', glyph: '⚙' }
    ];
    const dock = document.createElement('div');
    dock.style.cssText = 'padding:10px 16px; border-radius:20px; background:rgba(20,24,36,0.9); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); display:flex; align-items:flex-end; gap:10px; box-shadow:0 16px 32px rgba(0,0,0,0.55);';

    let activeIdx = 1;
    const nodes = items.map((item, idx) => {
      const col = document.createElement('div');
      col.style.cssText = 'display:flex; flex-direction:column; align-items:center; gap:4px;';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = item.label;
      btn.setAttribute('aria-label', item.label);
      btn.style.cssText = `width:38px; height:38px; border-radius:12px; background:#1B2130; border:1px solid ${idx === activeIdx ? accent : '#2E374C'}; color:${idx === activeIdx ? accent : '#E2E8F0'}; font-size:17px; display:flex; align-items:center; justify-content:center; cursor:pointer; transform-origin:bottom center; transition:transform ${Math.round(dur * 0.6)}ms ${spring}, border-color 180ms ease, color 180ms ease, box-shadow 180ms ease;`;
      btn.textContent = item.glyph;

      const dot = document.createElement('span');
      dot.style.cssText = `width:4px; height:4px; border-radius:50%; background:${accent}; opacity:${idx === activeIdx ? '1' : '0'}; transition:opacity 180ms ease;`;

      btn.addEventListener('click', () => {
        activeIdx = idx;
        nodes.forEach((n, i) => { n.dot.style.opacity = i === activeIdx ? '1' : '0'; });
        btn.style.transform = 'translateY(-16px) scale(1.38)';
        btn.style.borderColor = accent;
        btn.style.color = accent;
        schedule(() => applyMagnify(idx), Math.round(dur * 0.55));
      });
      col.appendChild(btn);
      col.appendChild(dot);
      dock.appendChild(col);
      return { btn, dot };
    });

    const applyMagnify = (centerIdx) => {
      nodes.forEach((n, i) => {
        const isActive = i === activeIdx;
        if (centerIdx < 0) {
          n.btn.style.transform = 'translateY(0) scale(1)';
          n.btn.style.borderColor = isActive ? accent : '#2E374C';
          n.btn.style.color = isActive ? accent : '#E2E8F0';
          n.btn.style.boxShadow = isActive ? `0 4px 14px ${accent}33` : 'none';
          return;
        }
        const dist = Math.abs(i - centerIdx);
        const factor = Math.exp(-(dist * dist) / 1.8); // Gaussian curve
        const scale = 1 + 0.52 * factor;
        const lift = -10 * factor;
        n.btn.style.transform = `translateY(${lift.toFixed(1)}px) scale(${scale.toFixed(2)})`;
        n.btn.style.borderColor = dist < 0.5 || isActive ? accent : '#2E374C';
        n.btn.style.color = dist < 0.5 || isActive ? accent : '#E2E8F0';
        n.btn.style.boxShadow = dist < 0.5 ? `0 8px 18px ${accent}44` : 'none';
      });
    };

    const onMove = (e) => {
      const rect = dock.getBoundingClientRect();
      if (!rect.width) return;
      const rel = (e.clientX - rect.left) / rect.width;
      const idx = Math.max(0, Math.min(nodes.length - 1, rel * nodes.length - 0.5));
      applyMagnify(idx);
    };
    const onLeave = () => applyMagnify(-1);

    dock.addEventListener('mousemove', onMove);
    dock.addEventListener('mouseleave', onLeave);
    stage.appendChild(dock);

    // Subtle wave demo on Replay
    restartFn = () => {
      nodes.forEach((_, i) => schedule(() => applyMagnify(i), i * 80));
      schedule(() => applyMagnify(-1), nodes.length * 80 + 260);
    };

  // 3. Expanding Speed Dial (FAB fanning into staggered vertical action stack)
  } else if (id === 'expanding-menu') {
    const actions = [
      { label: 'Export', glyph: '↑' },
      { label: 'Share', glyph: '↗' },
      { label: 'Bookmark', glyph: '★' }
    ];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:190px; height:175px; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; gap:8px;';

    const actionEls = actions.map((a) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.style.cssText = `display:flex; align-items:center; gap:8px; padding:6px 12px; border-radius:99px; background:#171C28; border:1px solid ${accent}66; color:#F5F7FA; font-size:11px; font-weight:700; cursor:pointer; opacity:0; pointer-events:none; transform:translateY(18px) scale(0.75); transition:transform ${dur}ms ${spring}, opacity ${Math.round(dur * 0.7)}ms ease;`;
      row.innerHTML = `<span style="color:${accent}; font-size:13px;">${a.glyph}</span><span>${a.label}</span>`;
      row.addEventListener('click', (e) => {
        e.stopPropagation();
        row.style.background = `${accent}22`;
        schedule(() => { row.style.background = '#171C28'; }, 240);
      });
      wrap.appendChild(row);
      return row;
    });

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Toggle speed dial');
    fab.style.cssText = `width:46px; height:46px; border-radius:50%; background:${accent}; color:#08090B; border:none; font-size:24px; font-weight:800; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 6px 20px ${accent}55; transition:transform ${dur}ms ${spring};`;
    fab.textContent = '+';
    wrap.appendChild(fab);

    let open = false;
    const setOpen = (next) => {
      open = next;
      fab.style.transform = open ? 'rotate(45deg) scale(1.06)' : 'rotate(0deg) scale(1)';
      actionEls.forEach((el, idx) => {
        const delay = open ? (actionEls.length - 1 - idx) * 55 : idx * 35;
        el.style.transitionDelay = `${delay}ms`;
        el.style.opacity = open ? '1' : '0';
        el.style.pointerEvents = open ? 'auto' : 'none';
        el.style.transform = open ? 'translateY(0) scale(1)' : 'translateY(18px) scale(0.75)';
      });
    };

    fab.addEventListener('click', () => setOpen(!open));
    stage.appendChild(wrap);
    schedule(() => setOpen(true), 120);
    restartFn = () => {
      setOpen(false);
      schedule(() => setOpen(true), Math.min(260, dur));
    };

  // 4. Radial Menu (360-degree circular burst around center hub)
  } else if (id === 'radial-menu') {
    const items = [
      { glyph: '⌕', color: accent, angle: -90 },
      { glyph: '★', color: '#42E8F5', angle: -30 },
      { glyph: '↗', color: '#9B7CFF', angle: 30 },
      { glyph: '⚙', color: '#FFB300', angle: 90 },
      { glyph: '♥', color: '#FF4B72', angle: 150 },
      { glyph: '⚡', color: accent, angle: 210 }
    ];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:170px; height:170px; display:flex; align-items:center; justify-content:center;';

    const hub = document.createElement('button');
    hub.type = 'button';
    hub.setAttribute('aria-label', 'Toggle radial menu');
    hub.style.cssText = `width:46px; height:46px; border-radius:50%; background:${accent}; color:#08090B; border:none; display:flex; align-items:center; justify-content:center; font-size:20px; font-weight:900; cursor:pointer; z-index:3; box-shadow:0 0 22px ${accent}66; transition:transform ${dur}ms ${spring};`;
    hub.textContent = '+';
    wrap.appendChild(hub);

    const nodes = items.map((it) => {
      const rad = (it.angle * Math.PI) / 180;
      const x = Math.round(Math.cos(rad) * 58);
      const y = Math.round(Math.sin(rad) * 58);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = `position:absolute; width:34px; height:34px; border-radius:50%; background:#181E2B; border:1.5px solid ${it.color}; color:${it.color}; display:flex; align-items:center; justify-content:center; font-size:14px; cursor:pointer; opacity:0; pointer-events:none; transform:translate(0,0) scale(0.3); transition:transform ${dur}ms ${spring}, opacity ${Math.round(dur * 0.7)}ms ease; z-index:2;`;
      btn.textContent = it.glyph;
      btn.addEventListener('click', () => {
        btn.style.transform = `translate(${x}px, ${y}px) scale(1.28)`;
        schedule(() => setOpen(false), 200);
      });
      wrap.appendChild(btn);
      return { el: btn, x, y };
    });

    let open = false;
    const setOpen = (next) => {
      open = next;
      hub.style.transform = open ? 'rotate(45deg) scale(1.08)' : 'rotate(0deg) scale(1)';
      nodes.forEach((n, idx) => {
        n.el.style.transitionDelay = open ? `${idx * 35}ms` : '0ms';
        n.el.style.opacity = open ? '1' : '0';
        n.el.style.pointerEvents = open ? 'auto' : 'none';
        n.el.style.transform = open ? `translate(${n.x}px, ${n.y}px) scale(1)` : 'translate(0,0) scale(0.3)';
      });
    };

    hub.addEventListener('click', () => setOpen(!open));
    stage.appendChild(wrap);
    schedule(() => setOpen(true), 120);
    restartFn = () => {
      setOpen(false);
      schedule(() => setOpen(true), Math.min(260, dur));
    };

  // 5. Morphing Hamburger Icon (3 lines -> X mark)
  } else if (id === 'morphing-hamburger') {
    const wrap = document.createElement('button');
    wrap.type = 'button';
    wrap.setAttribute('aria-label', 'Toggle menu icon');
    wrap.style.cssText = `width:56px; height:56px; border-radius:14px; background:#151A24; border:1.5px solid #29344A; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:6px; cursor:pointer; transition:border-color 200ms ease, box-shadow 200ms ease;`;
    wrap.innerHTML = `
      <div class="h-line l1" style="width:26px; height:2.5px; background:${accent}; border-radius:2px; transition:transform ${dur}ms ${spring};"></div>
      <div class="h-line l2" style="width:26px; height:2.5px; background:${accent}; border-radius:2px; transition:opacity ${Math.round(dur * 0.6)}ms ease, transform ${dur}ms ease;"></div>
      <div class="h-line l3" style="width:26px; height:2.5px; background:${accent}; border-radius:2px; transition:transform ${dur}ms ${spring};"></div>
    `;
    let open = false;
    const [l1, l2, l3] = [wrap.querySelector('.l1'), wrap.querySelector('.l2'), wrap.querySelector('.l3')];
    const toggle = () => {
      open = !open;
      wrap.style.borderColor = open ? accent : '#29344A';
      wrap.style.boxShadow = open ? `0 0 18px ${accent}33` : 'none';
      l1.style.transform = open ? 'translateY(8.5px) rotate(45deg)' : 'none';
      l2.style.opacity = open ? '0' : '1';
      l2.style.transform = open ? 'scaleX(0.2)' : 'scaleX(1)';
      l3.style.transform = open ? 'translateY(-8.5px) rotate(-45deg)' : 'none';
    };
    wrap.addEventListener('click', toggle);
    stage.appendChild(wrap);
    restartFn = toggle;

  // 6. Animated Sidebar Drawer (Sliding lateral drawer + scrim + active item switch)
  } else if (id === 'animated-sidebar') {
    const shell = document.createElement('div');
    shell.style.cssText = 'position:relative; width:240px; height:140px; border-radius:12px; background:#0F1219; border:1px solid #262D3D; overflow:hidden; box-shadow:0 12px 28px rgba(0,0,0,0.45);';
    shell.innerHTML = `
      <div style="height:32px; background:#141824; border-bottom:1px solid #232A3A; display:flex; align-items:center; justify-content:space-between; padding:0 10px;">
        <button type="button" class="sb-toggle" style="padding:3px 8px; border-radius:6px; background:${accent}22; border:1px solid ${accent}66; color:${accent}; font-size:10px; font-weight:700; cursor:pointer;">☰ Menu</button>
        <span class="sb-view-label" style="font-size:10px; color:#A0AEC0; font-family:var(--font-mono);">Overview</span>
      </div>
      <div style="height:108px; display:flex; align-items:center; justify-content:center; font-size:11px; color:var(--text-muted);">App Canvas</div>
      <div class="sb-scrim" style="position:absolute; inset:0; background:rgba(0,0,0,0.55); opacity:0; pointer-events:none; transition:opacity ${dur}ms ease; z-index:2;"></div>
      <div class="sb-drawer" style="position:absolute; top:0; left:0; bottom:0; width:136px; background:#151A26; border-right:1px solid ${accent}55; padding:10px; display:flex; flex-direction:column; gap:5px; box-sizing:border-box; transform:translateX(-100%); transition:transform ${dur}ms ${spring}; z-index:3;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <span style="font-size:9px; font-weight:800; color:${accent}; letter-spacing:0.08em;">NAVIGATION</span>
          <button type="button" class="sb-close" style="background:none; border:none; color:#A0AEC0; font-size:12px; cursor:pointer;">✕</button>
        </div>
        <button type="button" class="sb-item" data-view="Overview" style="text-align:left; padding:5px 8px; border-radius:6px; background:${accent}22; color:${accent}; border:none; font-size:10px; font-weight:700; cursor:pointer;">Overview</button>
        <button type="button" class="sb-item" data-view="Components" style="text-align:left; padding:5px 8px; border-radius:6px; background:transparent; color:#A0AEC0; border:none; font-size:10px; font-weight:600; cursor:pointer;">Components</button>
        <button type="button" class="sb-item" data-view="Settings" style="text-align:left; padding:5px 8px; border-radius:6px; background:transparent; color:#A0AEC0; border:none; font-size:10px; font-weight:600; cursor:pointer;">Settings</button>
      </div>
    `;
    let open = false;
    const drawer = shell.querySelector('.sb-drawer');
    const scrim = shell.querySelector('.sb-scrim');
    const viewLabel = shell.querySelector('.sb-view-label');
    const items = shell.querySelectorAll('.sb-item');
    const setOpen = (next) => {
      open = next;
      drawer.style.transform = open ? 'translateX(0)' : 'translateX(-100%)';
      scrim.style.opacity = open ? '1' : '0';
      scrim.style.pointerEvents = open ? 'auto' : 'none';
    };
    shell.querySelector('.sb-toggle').addEventListener('click', () => setOpen(true));
    shell.querySelector('.sb-close').addEventListener('click', () => setOpen(false));
    scrim.addEventListener('click', () => setOpen(false));
    items.forEach((btn) => {
      btn.addEventListener('click', () => {
        items.forEach(b => { b.style.background = 'transparent'; b.style.color = '#A0AEC0'; });
        btn.style.background = `${accent}22`;
        btn.style.color = accent;
        viewLabel.textContent = btn.getAttribute('data-view');
        setOpen(false);
      });
    });
    stage.appendChild(shell);
    schedule(() => setOpen(true), 120);
    restartFn = () => setOpen(!open);

  // 7. Pill Tab Switcher (True sliding rounded pill thumb)
  } else if (id === 'pill-tab-switcher') {
    const labels = ['Motion', 'Physics', 'Assets'];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:234px; height:42px; padding:4px; border-radius:99px; background:#141824; border:1px solid #29344A; display:flex; align-items:center; box-sizing:border-box;';

    const thumb = document.createElement('div');
    thumb.style.cssText = `position:absolute; top:4px; left:4px; width:74px; height:32px; border-radius:99px; background:${accent}; box-shadow:0 0 14px ${accent}55; transition:transform ${dur}ms ${spring}; z-index:1;`;
    wrap.appendChild(thumb);

    const btns = labels.map((lbl, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = lbl;
      b.style.cssText = `position:relative; z-index:2; flex:1; height:32px; border:none; background:none; font-size:11px; font-weight:800; cursor:pointer; color:${i === 0 ? '#08090B' : '#A0AEC0'}; transition:color ${Math.round(dur * 0.6)}ms ease;`;
      wrap.appendChild(b);
      return b;
    });

    let active = 0;
    const select = (idx) => {
      active = idx;
      thumb.style.transform = `translateX(${idx * 75}px)`;
      btns.forEach((b, i) => { b.style.color = i === idx ? '#08090B' : '#A0AEC0'; });
    };
    btns.forEach((b, i) => b.addEventListener('click', () => select(i)));
    stage.appendChild(wrap);
    restartFn = () => select((active + 1) % labels.length);

  // 8. Breadcrumb Path Reveal (Staggered cascading entrance + interactive path depth)
  } else if (id === 'breadcrumb-reveal') {
    const fullPath = ['Workspace', 'Flutter', 'Navigation', 'Breadcrumb'];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex; flex-direction:column; align-items:center; gap:10px;';

    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex; align-items:center; gap:6px; padding:8px 14px; border-radius:10px; background:#141824; border:1px solid #263044; min-height:36px; flex-wrap:wrap; justify-content:center;';
    wrap.appendChild(bar);

    const controls = document.createElement('button');
    controls.type = 'button';
    controls.textContent = '+ Reveal Next Level';
    controls.style.cssText = `padding:4px 10px; border-radius:99px; background:${accent}1A; border:1px solid ${accent}66; color:${accent}; font-size:10px; font-weight:700; cursor:pointer;`;
    wrap.appendChild(controls);

    let depth = fullPath.length;
    const renderCrumbs = (targetDepth, animate = true) => {
      depth = targetDepth;
      bar.innerHTML = '';
      for (let i = 0; i < depth; i++) {
        if (i > 0) {
          const sep = document.createElement('span');
          sep.textContent = '›';
          sep.style.cssText = `color:${accent}; font-weight:700; opacity:${animate ? '0' : '1'}; transition:opacity ${dur}ms ease;`;
          bar.appendChild(sep);
          if (animate) schedule(() => { sep.style.opacity = '1'; }, i * 85);
        }
        const item = document.createElement('button');
        item.type = 'button';
        item.textContent = fullPath[i];
        const isLast = i === depth - 1;
        item.style.cssText = `background:none; border:none; padding:2px 4px; font-size:11px; font-weight:${isLast ? '800' : '600'}; color:${isLast ? accent : '#A0AEC0'}; cursor:pointer; opacity:${animate ? '0' : '1'}; transform:${animate ? 'translateX(-10px)' : 'none'}; transition:opacity ${dur}ms ease, transform ${dur}ms ${spring}, color 150ms ease;`;
        item.addEventListener('click', () => renderCrumbs(i + 1, false));
        bar.appendChild(item);
        if (animate) {
          schedule(() => {
            item.style.opacity = '1';
            item.style.transform = 'translateX(0)';
          }, i * 85 + 20);
        }
      }
      controls.textContent = depth < fullPath.length ? '+ Reveal Next Level' : '↻ Replay Cascade';
    };

    controls.addEventListener('click', () => {
      if (depth < fullPath.length) renderCrumbs(depth + 1, true);
      else renderCrumbs(fullPath.length, true);
    });

    renderCrumbs(fullPath.length, true);
    stage.appendChild(wrap);
    restartFn = () => renderCrumbs(fullPath.length, true);

  // 9. Elastic Curve Bottom Bar (Dynamic SVG dipping notch + bouncing active icon)
  } else if (id === 'elastic-bottom-bar') {
    const icons = ['⚡', '◎', '★', '●'];
    const W = 240;
    const H = 64;
    const wrap = document.createElement('div');
    wrap.style.cssText = `position:relative; width:${W}px; height:${H}px; display:flex; align-items:flex-end;`;

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.cssText = 'position:absolute; inset:0; width:100%; height:100%; overflow:visible;';

    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('fill', '#141824');
    path.setAttribute('stroke', '#2B354B');
    path.setAttribute('stroke-width', '1.2');
    svg.appendChild(path);
    wrap.appendChild(svg);

    const orb = document.createElement('div');
    orb.style.cssText = `position:absolute; top:2px; left:0; width:34px; height:34px; border-radius:50%; background:${accent}; color:#08090B; display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:900; box-shadow:0 6px 18px ${accent}66; transition:transform ${dur}ms ${spring}; pointer-events:none; z-index:2;`;
    wrap.appendChild(orb);

    const row = document.createElement('div');
    row.style.cssText = 'position:relative; z-index:3; width:100%; height:44px; display:flex; align-items:center; justify-content:space-around;';
    const btns = icons.map((g, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = g;
      b.style.cssText = `flex:1; height:100%; background:none; border:none; font-size:15px; color:#718096; cursor:pointer; transition:opacity ${Math.round(dur * 0.6)}ms ease, transform ${dur}ms ${spring};`;
      row.appendChild(b);
      return b;
    });
    wrap.appendChild(row);

    const makeCurve = (cx) =>
      `M 0 18 L ${cx - 34} 18 C ${cx - 20} 18, ${cx - 18} 42, ${cx} 42 C ${cx + 18} 42, ${cx + 20} 18, ${cx + 34} 18 L ${W} 18 L ${W} ${H} L 0 ${H} Z`;

    let active = 0;
    let currentCx = 0.5 * (W / icons.length);
    let curveRaf = null;
    customDestroy = () => {
      if (curveRaf) cancelAnimationFrame(curveRaf);
    };

    const animateCurveTo = (targetCx) => {
      if (curveRaf) cancelAnimationFrame(curveRaf);
      const startCx = currentCx;
      const startTime = performance.now();
      const stepFrame = (now) => {
        const t = Math.min(1, (now - startTime) / dur);
        // Overshoot ease-out-back for elastic dip feel
        const c1 = 1.70158;
        const c3 = c1 + 1;
        const eased = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
        currentCx = startCx + (targetCx - startCx) * eased;
        path.setAttribute('d', makeCurve(currentCx));
        if (t < 1) {
          curveRaf = requestAnimationFrame(stepFrame);
        } else {
          currentCx = targetCx;
          path.setAttribute('d', makeCurve(targetCx));
          curveRaf = null;
        }
      };
      curveRaf = requestAnimationFrame(stepFrame);
    };

    const select = (idx, animate = true) => {
      active = idx;
      const cx = (idx + 0.5) * (W / icons.length);
      if (animate) {
        animateCurveTo(cx);
      } else {
        currentCx = cx;
        path.setAttribute('d', makeCurve(cx));
      }
      orb.style.transform = `translateX(${Math.round(cx - 17)}px)`;
      orb.textContent = icons[idx];
      btns.forEach((b, i) => {
        b.style.opacity = i === idx ? '0' : '1';
        b.style.transform = i === idx ? 'translateY(-10px)' : 'none';
      });
    };

    btns.forEach((b, i) => b.addEventListener('click', () => select(i, true)));
    select(0, false);
    stage.appendChild(wrap);
    restartFn = () => select((active + 1) % icons.length, true);

  // 10. Circular Speed Dial (180-degree top arc fan-out)
  } else if (id === 'circular-speed-dial') {
    const items = [
      { glyph: '★', color: accent, angle: 180 },
      { glyph: '♥', color: '#42E8F5', angle: 135 },
      { glyph: '⚡', color: '#9B7CFF', angle: 90 },
      { glyph: '↗', color: '#FFB300', angle: 45 },
      { glyph: '⚙', color: '#FF4B72', angle: 0 }
    ];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:190px; height:120px; display:flex; align-items:flex-end; justify-content:center; padding-bottom:10px; box-sizing:border-box;';

    const hub = document.createElement('button');
    hub.type = 'button';
    hub.setAttribute('aria-label', 'Toggle circular speed dial');
    hub.style.cssText = `width:44px; height:44px; border-radius:50%; background:${accent}; color:#08090B; border:none; font-size:20px; font-weight:900; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:3; box-shadow:0 6px 18px ${accent}66; transition:transform ${dur}ms ${spring};`;
    hub.textContent = '+';
    wrap.appendChild(hub);

    const nodes = items.map((it) => {
      const rad = (it.angle * Math.PI) / 180;
      const x = Math.round(Math.cos(rad) * 66);
      const y = -Math.round(Math.sin(rad) * 66);
      const b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = `position:absolute; bottom:16px; width:32px; height:32px; border-radius:50%; background:#171C28; border:1.5px solid ${it.color}; color:${it.color}; display:flex; align-items:center; justify-content:center; font-size:13px; cursor:pointer; opacity:0; pointer-events:none; transform:translate(0,0) scale(0.3); transition:transform ${dur}ms ${spring}, opacity ${Math.round(dur * 0.7)}ms ease; z-index:2;`;
      b.textContent = it.glyph;
      b.addEventListener('click', () => setOpen(false));
      wrap.appendChild(b);
      return { el: b, x, y };
    });

    let open = false;
    const setOpen = (next) => {
      open = next;
      hub.style.transform = open ? 'rotate(135deg) scale(1.06)' : 'rotate(0deg) scale(1)';
      nodes.forEach((n, idx) => {
        n.el.style.transitionDelay = open ? `${idx * 40}ms` : '0ms';
        n.el.style.opacity = open ? '1' : '0';
        n.el.style.pointerEvents = open ? 'auto' : 'none';
        n.el.style.transform = open ? `translate(${n.x}px, ${n.y}px) scale(1)` : 'translate(0,0) scale(0.3)';
      });
    };

    hub.addEventListener('click', () => setOpen(!open));
    stage.appendChild(wrap);
    schedule(() => setOpen(true), 120);
    restartFn = () => {
      setOpen(false);
      schedule(() => setOpen(true), Math.min(260, dur));
    };

  // 11. Magic Indicator Nav (Width-morphing indicator across uneven tab labels)
  } else if (id === 'magic-indicator-nav') {
    const tabs = ['Home', 'Animations', 'API'];
    const widths = [58, 96, 50];
    const offsets = [4, 66, 166];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:220px; height:42px; border-radius:12px; background:#121622; border:1px solid #2A3346; display:flex; align-items:center; padding:4px; gap:4px; box-sizing:border-box;';

    const pill = document.createElement('div');
    pill.style.cssText = `position:absolute; top:4px; left:4px; height:32px; width:${widths[0]}px; border-radius:8px; background:${accent}; box-shadow:0 0 14px ${accent}55; transition:left ${dur}ms ${spring}, width ${dur}ms ${spring}; z-index:1;`;
    wrap.appendChild(pill);

    const btns = tabs.map((lbl, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = lbl;
      b.style.cssText = `position:relative; z-index:2; width:${widths[i]}px; height:32px; border:none; background:none; font-size:11px; font-weight:800; cursor:pointer; color:${i === 0 ? '#08090B' : '#A0AEC0'}; transition:color ${Math.round(dur * 0.6)}ms ease;`;
      wrap.appendChild(b);
      return b;
    });

    let active = 0;
    const select = (idx) => {
      active = idx;
      pill.style.left = `${offsets[idx]}px`;
      pill.style.width = `${widths[idx]}px`;
      btns.forEach((b, i) => { b.style.color = i === idx ? '#08090B' : '#A0AEC0'; });
    };
    btns.forEach((b, i) => b.addEventListener('click', () => select(i)));
    stage.appendChild(wrap);
    restartFn = () => select((active + 1) % tabs.length);

  // 12. Bubble Pop Tab Nav (Spring bubble enveloping active icon & revealing label)
  } else if (id === 'bubble-tab-nav') {
    const tabs = [
      { glyph: '💬', label: 'Chat' },
      { glyph: '🔔', label: 'Alerts' },
      { glyph: '⚙', label: 'Config' }
    ];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'padding:6px 10px; border-radius:99px; background:#151A26; border:1px solid #2B3448; display:flex; align-items:center; gap:8px; box-shadow:0 10px 24px rgba(0,0,0,0.4);';

    const btns = tabs.map((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = `padding:7px 12px; border-radius:99px; border:1.5px solid transparent; background:transparent; color:#94A3B8; font-size:12px; font-weight:700; display:flex; align-items:center; gap:6px; cursor:pointer; transition:all ${dur}ms ${spring};`;
      b.innerHTML = `<span>${t.glyph}</span><span class="bt-lbl" style="overflow:hidden; white-space:nowrap; transition:max-width ${dur}ms ${spring}, opacity ${Math.round(dur * 0.7)}ms ease;">${t.label}</span>`;
      wrap.appendChild(b);
      return b;
    });

    let active = 0;
    const select = (idx) => {
      active = idx;
      btns.forEach((b, i) => {
        const isAct = i === idx;
        const lbl = b.querySelector('.bt-lbl');
        b.style.background = isAct ? `${accent}22` : 'transparent';
        b.style.borderColor = isAct ? accent : 'transparent';
        b.style.color = isAct ? accent : '#94A3B8';
        b.style.transform = isAct ? 'scale(1.06)' : 'scale(1)';
        lbl.style.maxWidth = isAct ? '64px' : '0px';
        lbl.style.opacity = isAct ? '1' : '0';
      });
    };

    btns.forEach((b, i) => b.addEventListener('click', () => select(i)));
    select(0);
    stage.appendChild(wrap);
    restartFn = () => select((active + 1) % tabs.length);

  // 13. Mega Menu Cascade (Interactive cascading glass dropdown grid)
  } else if (id === 'mega-menu-cascade') {
    const cards = [
      { title: 'Shaders', sub: 'Impeller GLSL' },
      { title: '3D Views', sub: 'Matrix4 Tilt' },
      { title: 'Charts', sub: 'CustomPainter' },
      { title: 'AI Flows', sub: 'Streaming UI' }
    ];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:220px; display:flex; flex-direction:column; align-items:stretch; gap:6px;';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.style.cssText = `height:34px; padding:0 12px; border-radius:9px; background:#151A26; border:1px solid ${accent}66; color:#FFF; font-size:11px; font-weight:700; display:flex; align-items:center; justify-content:space-between; cursor:pointer;`;
    trigger.innerHTML = `<span style="color:${accent};">Explore Modules</span><span class="mm-chev" style="transition:transform ${dur}ms ${spring};">▾</span>`;
    wrap.appendChild(trigger);

    const panel = document.createElement('div');
    panel.style.cssText = `display:grid; grid-template-columns:1fr 1fr; gap:6px; padding:8px; border-radius:10px; background:rgba(17,21,30,0.95); border:1px solid #262E3E; transform-origin:top center; transition:transform ${dur}ms ${spring}, opacity ${Math.round(dur * 0.7)}ms ease;`;
    const itemEls = cards.map((c) => {
      const card = document.createElement('div');
      card.style.cssText = `background:#171D2A; padding:7px 8px; border-radius:7px; border:1px solid #273145; transition:transform ${dur}ms ${spring}, opacity ${Math.round(dur * 0.7)}ms ease, border-color 150ms ease; cursor:pointer;`;
      card.innerHTML = `<div style="font-size:10px; font-weight:700; color:#FFF;">${c.title}</div><div style="font-size:8.5px; color:#8A94A6;">${c.sub}</div>`;
      card.addEventListener('mouseenter', () => { card.style.borderColor = accent; });
      card.addEventListener('mouseleave', () => { card.style.borderColor = '#273145'; });
      panel.appendChild(card);
      return card;
    });
    wrap.appendChild(panel);

    let open = false;
    const chev = trigger.querySelector('.mm-chev');
    const setOpen = (next) => {
      open = next;
      chev.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
      panel.style.opacity = open ? '1' : '0';
      panel.style.pointerEvents = open ? 'auto' : 'none';
      panel.style.transform = open ? 'translateY(0) scaleY(1)' : 'translateY(-8px) scaleY(0.88)';
      itemEls.forEach((el, idx) => {
        el.style.transitionDelay = open ? `${idx * 45}ms` : '0ms';
        el.style.opacity = open ? '1' : '0';
        el.style.transform = open ? 'translateY(0)' : 'translateY(-8px)';
      });
    };

    trigger.addEventListener('click', () => setOpen(!open));
    stage.appendChild(wrap);
    schedule(() => setOpen(true), 120);
    restartFn = () => {
      setOpen(false);
      schedule(() => setOpen(true), Math.min(260, dur));
    };

  // 14. Bottom Sheet Navigation (Expandable sheet + interactive nested tabs)
  } else if (id === 'bottom-sheet-nav') {
    const tabs = ['Overview', 'Files', 'Config'];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:220px; height:140px; border-radius:12px; background:#0F1219; border:1px solid #262D3D; overflow:hidden; display:flex; flex-direction:column; justify-content:flex-end;';
    wrap.innerHTML = `
      <div class="bs-stage-msg" style="flex:1; display:flex; align-items:center; justify-content:center; font-size:10px; color:var(--text-muted); font-family:var(--font-mono);">Active: Overview</div>
      <div class="bs-sheet" style="background:#161C28; border-top:2px solid ${accent}; border-radius:12px 12px 0 0; padding:6px 10px 10px; display:flex; flex-direction:column; gap:8px; transform:translateY(0); transition:transform ${dur}ms ${spring};">
        <button type="button" class="bs-handle" aria-label="Toggle bottom sheet" style="margin:0 auto; width:38px; height:6px; border-radius:99px; background:#3A455C; border:none; cursor:pointer;"></button>
        <div class="bs-tabs" style="display:flex; justify-content:space-around; gap:4px;"></div>
      </div>
    `;
    const sheet = wrap.querySelector('.bs-sheet');
    const handle = wrap.querySelector('.bs-handle');
    const tabsRow = wrap.querySelector('.bs-tabs');
    const stageMsg = wrap.querySelector('.bs-stage-msg');

    let open = true;
    const toggleSheet = () => {
      open = !open;
      sheet.style.transform = open ? 'translateY(0)' : 'translateY(34px)';
    };
    handle.addEventListener('click', toggleSheet);

    const btns = tabs.map((lbl, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = lbl;
      b.style.cssText = `flex:1; padding:5px 6px; border-radius:6px; border:none; background:${idx === 0 ? `${accent}22` : 'transparent'}; color:${idx === 0 ? accent : '#A0AEC0'}; font-size:10px; font-weight:700; cursor:pointer; transition:all 180ms ease;`;
      b.addEventListener('click', () => {
        if (!open) toggleSheet();
        btns.forEach((o, i) => {
          o.style.background = i === idx ? `${accent}22` : 'transparent';
          o.style.color = i === idx ? accent : '#A0AEC0';
        });
        stageMsg.textContent = `Active: ${lbl}`;
      });
      tabsRow.appendChild(b);
      return b;
    });

    stage.appendChild(wrap);
    restartFn = toggleSheet;

  // 15. Snake Carousel Indicator (Elastic stretching pill across dots)
  } else if (id === 'carousel-indicator-nav') {
    const count = 5;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex; align-items:center; gap:8px; padding:10px 14px; border-radius:99px; background:#141824; border:1px solid #263044;';

    const dots = Array.from({ length: count }, (_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Slide ${i + 1}`);
      b.style.cssText = `height:9px; width:${i === 0 ? '28px' : '9px'}; border-radius:99px; border:none; background:${i === 0 ? accent : '#2A3346'}; box-shadow:${i === 0 ? `0 0 10px ${accent}66` : 'none'}; cursor:pointer; transition:width ${dur}ms ${spring}, background ${Math.round(dur * 0.6)}ms ease, box-shadow ${Math.round(dur * 0.6)}ms ease;`;
      wrap.appendChild(b);
      return b;
    });

    let active = 0;
    const select = (idx) => {
      active = idx;
      dots.forEach((d, i) => {
        const isAct = i === idx;
        d.style.width = isAct ? '28px' : '9px';
        d.style.background = isAct ? accent : '#2A3346';
        d.style.boxShadow = isAct ? `0 0 10px ${accent}66` : 'none';
      });
    };

    dots.forEach((d, i) => d.addEventListener('click', () => select(i)));
    stage.appendChild(wrap);
    restartFn = () => select((active + 1) % count);

  // 16. 3D Perspective Drawer Nav (Rotates & scales main canvas into 3D plane)
  } else if (id === 'drawer-morph-nav') {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; perspective:520px; width:236px; height:136px; border-radius:12px; background:#0B0E14; border:1px solid #262D3E; overflow:hidden; cursor:pointer;';
    wrap.innerHTML = `
      <div style="position:absolute; inset:0; padding:14px 12px; display:flex; flex-direction:column; gap:6px; justify-content:center; width:100px; box-sizing:border-box;">
        <div style="font-size:9px; font-weight:800; color:${accent}; letter-spacing:0.08em;">3D MENU</div>
        <div style="font-size:10px; color:#FFF; font-weight:700;">• Dashboard</div>
        <div style="font-size:10px; color:#94A3B8;">• Motion Lab</div>
        <div style="font-size:10px; color:#94A3B8;">• Settings</div>
      </div>
      <div class="dm-canvas" style="position:absolute; inset:0; background:linear-gradient(135deg, #171D2B, #111520); border:1px solid ${accent}55; border-radius:10px; padding:10px 12px; box-sizing:border-box; transform-origin:right center; transition:transform ${dur}ms ${spring}, box-shadow ${dur}ms ease; display:flex; flex-direction:column; justify-content:space-between;">
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <span style="font-size:10px; font-weight:800; color:${accent};">☰ App View</span>
          <span style="font-size:9px; color:#94A3B8;">Tap to fold</span>
        </div>
        <div style="height:54px; border-radius:8px; background:#0D1018; border:1px solid #252E42; display:flex; align-items:center; justify-content:center; font-size:10px; color:#CBD5E1;">3D Perspective Canvas</div>
      </div>
    `;
    let open = false;
    const canvas = wrap.querySelector('.dm-canvas');
    const setOpen = (next) => {
      open = next;
      canvas.style.transform = open
        ? 'translateX(92px) scale(0.84) rotateY(-24deg)'
        : 'translateX(0) scale(1) rotateY(0deg)';
      canvas.style.boxShadow = open ? '-14px 12px 28px rgba(0,0,0,0.65)' : 'none';
    };
    wrap.addEventListener('click', () => setOpen(!open));
    stage.appendChild(wrap);
    schedule(() => setOpen(true), 120);
    restartFn = () => setOpen(!open);

  // 17. Floating Pill Dock (Interactive glass pill with active indicator & lift)
  } else if (id === 'floating-pill-dock') {
    const items = [
      { glyph: '⚡', label: 'Motion' },
      { glyph: '◎', label: 'Search' },
      { glyph: '★', label: 'Saved' },
      { glyph: '⚙', label: 'Prefs' }
    ];
    const wrap = document.createElement('div');
    wrap.style.cssText = `padding:6px 10px; border-radius:99px; background:rgba(18,22,34,0.92); border:1.5px solid ${accent}88; display:flex; align-items:center; gap:6px; box-shadow:0 10px 24px ${accent}26;`;

    const btns = items.map((it, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.title = it.label;
      b.setAttribute('aria-label', it.label);
      b.style.cssText = `width:34px; height:34px; border-radius:99px; border:none; background:${i === 0 ? accent : 'transparent'}; color:${i === 0 ? '#08090B' : '#A0AEC0'}; font-size:15px; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:transform ${dur}ms ${spring}, background ${Math.round(dur * 0.6)}ms ease, color ${Math.round(dur * 0.6)}ms ease;`;
      b.textContent = it.glyph;
      b.addEventListener('mouseenter', () => { b.style.transform = 'translateY(-4px) scale(1.12)'; });
      b.addEventListener('mouseleave', () => { b.style.transform = 'none'; });
      wrap.appendChild(b);
      return b;
    });

    let active = 0;
    const select = (idx) => {
      active = idx;
      btns.forEach((b, i) => {
        b.style.background = i === idx ? accent : 'transparent';
        b.style.color = i === idx ? '#08090B' : '#A0AEC0';
      });
    };
    btns.forEach((b, i) => b.addEventListener('click', () => select(i)));
    stage.appendChild(wrap);
    restartFn = () => select((active + 1) % items.length);

  // 18. iOS Segmented Control (Direct click selection + sliding thumb + text contrast)
  } else if (id === 'segmented-control-nav') {
    const labels = ['Day', 'Week', 'Month'];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:216px; height:40px; border-radius:10px; background:#121622; border:1px solid #273144; display:flex; padding:4px; box-sizing:border-box;';

    const thumb = document.createElement('div');
    thumb.style.cssText = `position:absolute; top:4px; left:4px; width:68px; height:30px; border-radius:7px; background:#1E2536; border:1px solid ${accent}; box-shadow:0 2px 10px ${accent}33; transition:transform ${dur}ms ${spring}; z-index:1;`;
    wrap.appendChild(thumb);

    const btns = labels.map((lbl, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = lbl;
      b.style.cssText = `position:relative; z-index:2; flex:1; height:30px; border:none; background:none; font-size:11px; font-weight:700; cursor:pointer; color:${i === 0 ? accent : '#94A3B8'}; transition:color ${Math.round(dur * 0.6)}ms ease;`;
      wrap.appendChild(b);
      return b;
    });

    let active = 0;
    const select = (idx) => {
      active = idx;
      thumb.style.transform = `translateX(${idx * 69}px)`;
      btns.forEach((b, i) => { b.style.color = i === idx ? accent : '#94A3B8'; });
    };
    btns.forEach((b, i) => b.addEventListener('click', () => select(i)));
    stage.appendChild(wrap);
    restartFn = () => select((active + 1) % labels.length);

  // 19. Staggered Tree Hierarchy (Collapsible animated tree + rotating chevron)
  } else if (id === 'staggered-tree-nav') {
    const files = ['pop_button.dart', 'fluid_tab_bar.dart', 'neon_gauge.dart'];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:220px; border-radius:10px; background:#11151F; border:1px solid #273144; padding:10px 12px; box-sizing:border-box; display:flex; flex-direction:column; gap:6px; font-size:11px;';

    const header = document.createElement('button');
    header.type = 'button';
    header.style.cssText = `display:flex; align-items:center; gap:6px; background:none; border:none; color:${accent}; font-weight:800; font-size:11px; cursor:pointer; padding:2px 0; text-align:left;`;
    header.innerHTML = `<span class="tree-chev" style="display:inline-block; transition:transform ${dur}ms ${spring};">▸</span><span>lib / widgets</span>`;
    wrap.appendChild(header);

    const branch = document.createElement('div');
    branch.style.cssText = `margin-left:8px; padding-left:12px; border-left:1.5px dashed ${accent}66; display:flex; flex-direction:column; gap:5px; overflow:hidden; transition:max-height ${dur}ms ease, opacity ${Math.round(dur * 0.7)}ms ease;`;

    const rows = files.map((f) => {
      const r = document.createElement('div');
      r.textContent = `📄 ${f}`;
      r.style.cssText = `color:#CBD5E1; font-family:var(--font-mono); font-size:10px; transition:transform ${dur}ms ${spring}, opacity ${Math.round(dur * 0.7)}ms ease;`;
      branch.appendChild(r);
      return r;
    });
    wrap.appendChild(branch);

    let expanded = false;
    const chev = header.querySelector('.tree-chev');
    const setExpanded = (next) => {
      expanded = next;
      chev.style.transform = expanded ? 'rotate(90deg)' : 'rotate(0deg)';
      branch.style.maxHeight = expanded ? '110px' : '0px';
      branch.style.opacity = expanded ? '1' : '0';
      rows.forEach((r, idx) => {
        r.style.transitionDelay = expanded ? `${idx * 55}ms` : '0ms';
        r.style.opacity = expanded ? '1' : '0';
        r.style.transform = expanded ? 'translateX(0)' : 'translateX(-10px)';
      });
    };

    header.addEventListener('click', () => setExpanded(!expanded));
    stage.appendChild(wrap);
    schedule(() => setExpanded(true), 120);
    restartFn = () => {
      setExpanded(false);
      schedule(() => setExpanded(true), Math.min(260, dur));
    };

  // 20. Sticky Header Morph Bar (Scrollable hero shrinking into glass sticky bar)
  } else if (id === 'sticky-header-morph') {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:236px; height:148px; border-radius:12px; background:#0E1118; border:1px solid #262D3D; overflow:hidden; display:flex; flex-direction:column;';
    wrap.innerHTML = `
      <div class="shm-bar" style="position:relative; z-index:2; height:64px; background:linear-gradient(135deg, ${accent}22, #161C28); border-bottom:1px solid ${accent}66; display:flex; flex-direction:column; justify-content:center; padding:0 12px; transition:height ${dur}ms ${spring}, background ${dur}ms ease; cursor:pointer; flex-shrink:0;">
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <span class="shm-title" style="font-size:15px; font-weight:800; color:#FFF; transition:font-size ${dur}ms ease;">DartNova</span>
          <span style="font-size:9px; color:${accent}; font-family:var(--font-mono); font-weight:700;">LIVE</span>
        </div>
        <span class="shm-sub" style="font-size:9.5px; color:#94A3B8; transition:opacity ${Math.round(dur * 0.6)}ms ease, max-height ${dur}ms ease; max-height:20px; overflow:hidden;">Scroll or tap to morph bar</span>
      </div>
      <div class="shm-scroll" style="flex:1; overflow-y:auto; padding:10px 12px; display:flex; flex-direction:column; gap:8px;">
        <div style="height:28px; border-radius:6px; background:#151A25; border:1px solid #232A3A;"></div>
        <div style="height:28px; border-radius:6px; background:#151A25; border:1px solid #232A3A;"></div>
        <div style="height:28px; border-radius:6px; background:#151A25; border:1px solid #232A3A;"></div>
        <div style="height:28px; border-radius:6px; background:#151A25; border:1px solid #232A3A;"></div>
      </div>
    `;
    const bar = wrap.querySelector('.shm-bar');
    const title = wrap.querySelector('.shm-title');
    const sub = wrap.querySelector('.shm-sub');
    const scrollBox = wrap.querySelector('.shm-scroll');

    let compact = false;
    const applyCompact = (next) => {
      compact = next;
      bar.style.height = compact ? '34px' : '64px';
      bar.style.background = compact ? 'rgba(18,22,32,0.92)' : `linear-gradient(135deg, ${accent}22, #161C28)`;
      title.style.fontSize = compact ? '12px' : '15px';
      sub.style.opacity = compact ? '0' : '1';
      sub.style.maxHeight = compact ? '0px' : '20px';
    };

    scrollBox.addEventListener('scroll', () => applyCompact(scrollBox.scrollTop > 12));
    bar.addEventListener('click', () => applyCompact(!compact));
    stage.appendChild(wrap);
    restartFn = () => applyCompact(!compact);

  // 21. Magnetic Menu Links (Cursor-attracted links + spring snapback)
  } else if (id === 'magnetic-menu-item') {
    const links = ['Showcase', 'Motion', 'Docs'];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex; align-items:center; gap:10px; padding:12px;';

    const btns = links.map((lbl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = `padding:9px 14px; border-radius:10px; background:#151A24; border:1.5px solid ${idx === 0 ? accent : '#2A3448'}; color:#FFF; font-size:11.5px; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:6px; transition:transform ${Math.round(dur * 0.55)}ms ${spring}, border-color 180ms ease, box-shadow 180ms ease;`;
      btn.innerHTML = `<span style="width:6px; height:6px; border-radius:50%; background:${accent};"></span><span>${lbl}</span>`;
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 16;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 12;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.06)`;
        btn.style.borderColor = accent;
        btn.style.boxShadow = `0 6px 18px ${accent}33`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0) scale(1)';
        btn.style.boxShadow = 'none';
      });
      btn.addEventListener('click', () => {
        btns.forEach(o => { o.style.borderColor = '#2A3448'; });
        btn.style.borderColor = accent;
      });
      wrap.appendChild(btn);
      return btn;
    });

    stage.appendChild(wrap);
    restartFn = () => {
      btns.forEach((b, i) => {
        schedule(() => {
          b.style.transform = 'translate(6px, -6px) scale(1.08)';
          b.style.borderColor = accent;
        }, i * 70);
        schedule(() => { b.style.transform = 'none'; }, i * 70 + 240);
      });
    };

  // 22. Corner Anchor Speed Menu (90-degree quarter-circle quadrant fan-out)
  } else if (id === 'corner-fab-menu') {
    const items = [
      { glyph: '⚡', color: accent, angle: 180 },
      { glyph: '★', color: '#42E8F5', angle: 135 },
      { glyph: '⌕', color: '#9B7CFF', angle: 90 }
    ];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:168px; height:140px; border-radius:12px; background:#10131A; border:1px solid #262D3D; overflow:hidden;';

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Toggle corner speed menu');
    fab.style.cssText = `position:absolute; bottom:10px; right:10px; width:44px; height:44px; border-radius:50%; background:${accent}; color:#08090B; border:none; font-size:20px; font-weight:900; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:3; box-shadow:0 4px 16px ${accent}55; transition:transform ${dur}ms ${spring};`;
    fab.textContent = '+';
    wrap.appendChild(fab);

    const nodes = items.map((it) => {
      const rad = (it.angle * Math.PI) / 180;
      const x = Math.round(Math.cos(rad) * 70);
      const y = -Math.round(Math.sin(rad) * 70);
      const b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = `position:absolute; bottom:16px; right:16px; width:32px; height:32px; border-radius:50%; background:#1A202E; border:1.5px solid ${it.color}; color:${it.color}; display:flex; align-items:center; justify-content:center; font-size:13px; cursor:pointer; opacity:0; pointer-events:none; transform:translate(0,0) scale(0.3); transition:transform ${dur}ms ${spring}, opacity ${Math.round(dur * 0.7)}ms ease; z-index:2;`;
      b.textContent = it.glyph;
      b.addEventListener('click', () => setOpen(false));
      wrap.appendChild(b);
      return { el: b, x, y };
    });

    let open = false;
    const setOpen = (next) => {
      open = next;
      fab.style.transform = open ? 'rotate(45deg) scale(1.06)' : 'rotate(0deg) scale(1)';
      nodes.forEach((n, idx) => {
        n.el.style.transitionDelay = open ? `${idx * 45}ms` : '0ms';
        n.el.style.opacity = open ? '1' : '0';
        n.el.style.pointerEvents = open ? 'auto' : 'none';
        n.el.style.transform = open ? `translate(${n.x}px, ${n.y}px) scale(1)` : 'translate(0,0) scale(0.3)';
      });
    };

    fab.addEventListener('click', () => setOpen(!open));
    stage.appendChild(wrap);
    schedule(() => setOpen(true), 120);
    restartFn = () => {
      setOpen(false);
      schedule(() => setOpen(true), Math.min(260, dur));
    };

  // 23. Sliding Underline Tabs (Direct tab selection + glowing underline slide)
  } else if (id === 'slide-indicator-tabs') {
    const labels = ['All', 'Live', 'Docs'];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:216px; height:40px; display:flex; border-bottom:1.5px solid #283042;';

    const bar = document.createElement('div');
    bar.style.cssText = `position:absolute; bottom:-1.5px; left:0; width:72px; height:2.5px; border-radius:2px; background:${accent}; box-shadow:0 0 12px ${accent}; transition:transform ${dur}ms ${spring};`;
    wrap.appendChild(bar);

    const btns = labels.map((lbl, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = lbl;
      b.style.cssText = `flex:1; height:100%; border:none; background:none; font-size:12px; font-weight:700; cursor:pointer; color:${i === 0 ? accent : '#94A3B8'}; transition:color ${Math.round(dur * 0.6)}ms ease;`;
      wrap.appendChild(b);
      return b;
    });

    let active = 0;
    const select = (idx) => {
      active = idx;
      bar.style.transform = `translateX(${idx * 72}px)`;
      btns.forEach((b, i) => { b.style.color = i === idx ? accent : '#94A3B8'; });
    };
    btns.forEach((b, i) => b.addEventListener('click', () => select(i)));
    stage.appendChild(wrap);
    restartFn = () => select((active + 1) % labels.length);

  // 24. 8-Sector Pie Menu Wheel (Interactive 8-slice SVG radial menu)
  } else {
    const sectors = ['Cut', 'Copy', 'Paste', 'Undo', 'Redo', 'Find', 'Zoom', 'Save'];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; width:164px; height:164px; display:flex; align-items:center; justify-content:center;';

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 160 160');
    svg.style.cssText = `width:160px; height:160px; overflow:visible; transition:transform ${dur}ms ${spring}, opacity ${Math.round(dur * 0.7)}ms ease;`;

    const cx = 80;
    const cy = 80;
    const rOuter = 74;
    const rInner = 28;
    const slices = [];

    for (let i = 0; i < 8; i++) {
      const a0 = ((i * 45 - 90) * Math.PI) / 180;
      const a1 = (((i + 1) * 45 - 90) * Math.PI) / 180;
      const x1 = cx + rOuter * Math.cos(a0);
      const y1 = cy + rOuter * Math.sin(a0);
      const x2 = cx + rOuter * Math.cos(a1);
      const y2 = cy + rOuter * Math.sin(a1);
      const x3 = cx + rInner * Math.cos(a1);
      const y3 = cy + rInner * Math.sin(a1);
      const x4 = cx + rInner * Math.cos(a0);
      const y4 = cy + rInner * Math.sin(a0);

      const g = document.createElementNS(svgNS, 'g');
      g.style.cursor = 'pointer';

      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d', `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 0 0 ${x4} ${y4} Z`);
      path.setAttribute('fill', '#161C28');
      path.setAttribute('stroke', '#2B354B');
      path.setAttribute('stroke-width', '1.2');
      path.style.transition = `fill ${Math.round(dur * 0.5)}ms ease`;

      const mid = (a0 + a1) / 2;
      const tx = cx + 52 * Math.cos(mid);
      const ty = cy + 52 * Math.sin(mid);
      const text = document.createElementNS(svgNS, 'text');
      text.setAttribute('x', tx.toFixed(1));
      text.setAttribute('y', (ty + 3).toFixed(1));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '8.5');
      text.setAttribute('font-weight', '700');
      text.setAttribute('fill', '#CBD5E1');
      text.textContent = sectors[i];

      g.appendChild(path);
      g.appendChild(text);
      svg.appendChild(g);
      slices.push({ g, path, text, label: sectors[i] });
    }

    const centerBtn = document.createElement('button');
    centerBtn.type = 'button';
    centerBtn.style.cssText = `position:absolute; width:48px; height:48px; border-radius:50%; background:#10141E; border:2px solid ${accent}; color:${accent}; font-size:9px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; box-shadow:0 0 14px ${accent}44; z-index:2;`;
    centerBtn.textContent = 'Cut';

    let active = 0;
    const select = (idx) => {
      active = idx;
      centerBtn.textContent = sectors[idx];
      slices.forEach((s, i) => {
        const isAct = i === idx;
        s.path.setAttribute('fill', isAct ? accent : '#161C28');
        s.text.setAttribute('fill', isAct ? '#08090B' : '#CBD5E1');
      });
    };

    slices.forEach((s, i) => {
      s.g.addEventListener('click', () => select(i));
      s.g.addEventListener('mouseenter', () => {
        if (i !== active) s.path.setAttribute('fill', '#222B3D');
      });
      s.g.addEventListener('mouseleave', () => {
        if (i !== active) s.path.setAttribute('fill', '#161C28');
      });
    });

    centerBtn.addEventListener('click', () => select((active + 1) % 8));
    select(0);
    wrap.appendChild(svg);
    wrap.appendChild(centerBtn);
    stage.appendChild(wrap);

    restartFn = () => {
      svg.style.transform = 'scale(0.6) rotate(-45deg)';
      svg.style.opacity = '0.2';
      schedule(() => {
        svg.style.transform = 'scale(1) rotate(0deg)';
        svg.style.opacity = '1';
        select((active + 1) % 8);
      }, 60);
    };
  }

  return { restart: restartFn, destroy: destroyFn };
}
