import { describe, it, expect } from 'vitest';
import { getComponentsByCategory } from '../src/registry/components.js';

describe('Navigation & Menus Motion UI Visualizers (26 Components)', () => {
  const navComponents = getComponentsByCategory('navigation');

  it('has all 26 navigation & menu components registered', () => {
    expect(navComponents).toHaveLength(26);
  });

  it('renders every navigation component with interactive elements, valid CSS, and clean lifecycle', () => {
    for (const comp of navComponents) {
      const container = document.createElement('div');
      document.body.appendChild(container);

      const props = { ...comp.defaultProps, accentColor: '#38DDF8', duration: 420 };
      const instance = comp.render(container, props);

      // Must produce visible DOM and never leak uninterpolated template literals
      expect(container.children.length, `${comp.id} must mount DOM`).toBeGreaterThan(0);
      expect(container.innerHTML, `${comp.id} must not contain raw \${accent}`).not.toContain('${accent}');

      // Must have clickable/interactive controls or SVG slices
      const interactive = container.querySelectorAll('button, g, .shm-bar, .dm-canvas');
      expect(interactive.length, `${comp.id} must expose interactive motion triggers`).toBeGreaterThan(0);

      // Clicking interactive triggers must not throw
      interactive.forEach(el => {
        expect(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true }))).not.toThrow();
      });

      // Restart and destroy lifecycles must work cleanly
      expect(() => instance.restart()).not.toThrow();
      expect(() => instance.destroy()).not.toThrow();

      container.remove();
    }
  });

  it('binds custom duration and accentColor into roadmap navigation visualizers', () => {
    const roadmapNavs = navComponents.filter(c => !['spring-fab', 'fluid-tab-bar'].includes(c.id));
    for (const comp of roadmapNavs) {
      const container = document.createElement('div');
      const instance = comp.render(container, { accentColor: '#FF00AA', duration: 600 });
      const html = container.innerHTML.toLowerCase();

      // Custom accent color should appear in inline styles (hex or rgb)
      expect(
        html.includes('#ff00aa') || html.includes('rgb(255, 0, 170)'),
        `${comp.id} should apply custom accentColor`
      ).toBe(true);

      // Custom duration (600ms or proportional) should appear in transitions unless rAF-driven
      if (comp.id !== 'elastic-bottom-bar') {
        expect(
          html.includes('600ms') || html.includes('360ms') || html.includes('330ms'),
          `${comp.id} should apply custom duration`
        ).toBe(true);
      }

      instance.destroy();
    }
  });

  it('switches active state interactively on previously static navigation components', () => {
    const tabIds = [
      'animated-bottom-nav',
      'pill-tab-switcher',
      'elastic-bottom-bar',
      'magic-indicator-nav',
      'bubble-tab-nav',
      'floating-pill-dock',
      'segmented-control-nav',
      'slide-indicator-tabs',
      'fluid-tab-bar'
    ];

    for (const id of tabIds) {
      const comp = navComponents.find(c => c.id === id);
      const container = document.createElement('div');
      const instance = comp.render(container, { ...comp.defaultProps, accentColor: '#C5FF35', duration: 300 });
      const buttons = container.querySelectorAll('button');
      expect(buttons.length, `${id} should render tab buttons`).toBeGreaterThanOrEqual(2);

      const beforeHtml = container.innerHTML;
      buttons[1].click();
      const afterHtml = container.innerHTML;
      expect(afterHtml, `${id} must visibly update state when clicking tab 2`).not.toBe(beforeHtml);

      instance.destroy();
    }
  });
});
