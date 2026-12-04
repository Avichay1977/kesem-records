// 3D photos on the home page.
// The resting tilt comes from CSS (--rx/--ry in the kr-photos-3d style block), so the photos look 3D even without this script.
// With a mouse, each photo turns toward the pointer; on touch screens, photos tilt a little as they move through the screen.
// Nothing moves for visitors who ask their device for reduced motion.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const photos = [...document.querySelectorAll('.kr-catalog .ka-hero-media, .kr-catalog .ka-service-photo, .kr-catalog .ka-story-grid figure')];
  if (!photos.length) return;

  const rest = new Map();
  const readRest = () => {
    for (const el of photos) {
      ['--rx', '--ry', '--sx', '--sy'].forEach((p) => el.style.removeProperty(p));
      const cs = getComputedStyle(el);
      rest.set(el, {
        rx: parseFloat(cs.getPropertyValue('--rx')) || 0,
        ry: parseFloat(cs.getPropertyValue('--ry')) || 0,
      });
    }
  };
  const tilt = (el, rx, ry) => {
    el.style.setProperty('--rx', rx.toFixed(2) + 'deg');
    el.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    el.style.setProperty('--sx', (-ry * 0.9).toFixed(1));
    el.style.setProperty('--sy', (10 + rx * 0.6).toFixed(1));
  };
  readRest();

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    for (const el of photos) {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const base = rest.get(el);
        tilt(el, base.rx * 0.3 - y * 14, base.ry * 0.3 + x * 16);
      });
      el.addEventListener('pointerleave', () => {
        ['--rx', '--ry', '--sx', '--sy'].forEach((p) => el.style.removeProperty(p));
      });
    }
    return;
  }

  document.documentElement.classList.add('kr-3d-scroll');
  const visible = new Set();
  let queued = false;
  const update = () => {
    queued = false;
    const half = window.innerHeight / 2;
    for (const el of visible) {
      const r = el.getBoundingClientRect();
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - half) / half));
      const base = rest.get(el);
      tilt(el, base.rx + p * 9, base.ry * (1 - 0.3 * Math.abs(p)));
    }
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    queue();
  }, { rootMargin: '15% 0px' });
  photos.forEach((el) => io.observe(el));
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', () => {
    readRest();
    queue();
  });
})();
