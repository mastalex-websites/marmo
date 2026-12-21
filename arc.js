(() => {
  const arc = document.querySelector('.arc');
  if (!arc) return;

  const view = arc.querySelector('.arc-view');
  const stage = arc.querySelector('.arc-stage');
  const probe = arc.querySelector('.arc-probe');
  const photos = [...arc.querySelectorAll('.arc-source img')].map(img => img.getAttribute('src'));
  const words = [...arc.querySelectorAll('.arc-words li')];
  let shownWord = 0;
  if (!photos.length) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = 1400;
  const N = photos.length * Math.ceil(24 / photos.length);
  const AUTO = 3500;

  let H, ws, d, gap, U, XS = [];
  let s = 0;
  let T = 0;
  let hovered = null;
  let dragging = false;
  let idleSince = performance.now();

  const mod = (a, b) => ((a % b) + b) % b;
  const smooth = t => t * t * (3 - 2 * t);

  const slabs = Array.from({ length: N }, (_, v) => {
    const el = document.createElement('div');
    el.className = 'slab';
    el.innerHTML = '<div class="slab-edge"></div><div class="slab-face"></div>';
    const bg = `url("${photos[v % photos.length]}")`;
    el.firstChild.style.backgroundImage = bg;
    el.lastChild.style.backgroundImage = bg;
    stage.appendChild(el);
    return { el, v, edge: el.firstChild, face: el.lastChild, lift: 0, shown: true };
  });

  arc.classList.add('arc-on');

  function measure() {
    H = probe.offsetHeight;
    ws = H * 0.17;
    d = H * 1.6;
    gap = H * 0.035;
    U = H * (innerWidth < 768 ? 1.6 : 2);
    XS = [0];
    for (let u = 0; u < U * 3; u += 2) {
      XS.push(XS[XS.length - 1] + 2 / (1 + ((u + 1) / U) ** 1.6));
    }
    stage.style.setProperty('--ws', ws + 'px');
    stage.style.setProperty('--d', d + 'px');
  }

  const B = r => Math.abs(r) < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5;
  const F = r => r * (ws + gap) + (d - ws + 1.4 * gap) * B(r);
  const scl = u => 1 / (1 + (Math.abs(u) / U) ** 1.6);

  function xsc(u) {
    const a = Math.abs(u) / 2;
    const i = Math.min(XS.length - 2, Math.floor(a));
    const f = Math.min(1, a - i);
    return Math.sign(u) * (XS[i] + (XS[i + 1] - XS[i]) * f);
  }

  const rel = v => mod(v - s + N / 2, N) - N / 2;

  function touch() {
    idleSince = performance.now();
  }

  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!reduce && !dragging && !hovered && now - idleSince > AUTO && Math.abs(T - s) < 0.01) {
      T = Math.round(T) + 1;
      idleSince = now;
    }

    if (reduce) s = T;
    else s += (T - s) * (1 - Math.exp(-(dragging ? 18 : 5.2) * dt));
    if (Math.abs(T - s) < 0.0005) s = T;
    if (Math.abs(s) > N * 4) {
      const shift = Math.round(s / N) * N;
      s -= shift;
      T -= shift;
    }

    if (words.length) {
      const w = mod(Math.round(s), words.length);
      if (w !== shownWord) {
        words[shownWord].classList.remove('on');
        words[w].classList.add('on');
        shownWord = w;
      }
    }

    const le = reduce ? 1 : 1 - Math.exp(-12 * dt);

    for (const t of slabs) {
      const r = rel(t.v);
      const u = F(r);
      const visible = Math.abs(u) <= U * 1.95;
      if (visible !== t.shown) {
        t.shown = visible;
        t.el.style.display = visible ? '' : 'none';
      }
      if (!visible) continue;

      const goal = t === hovered && Math.abs(r) > 0.5 ? 1 : 0;
      t.lift += (goal - t.lift) * le;

      const o = smooth(Math.max(0, 1 - Math.abs(r)));
      const sc = scl(u);
      const k = 1 / sc;
      const z = P * (1 - k) + o * H * 0.1;
      const x = xsc(u) * k;
      const y = (H * 0.5 * (1 - sc) * 0.42 + o * H * 0.012 - t.lift * H * 0.05) * k;
      const ry = Math.sign(u) * Math.min(1, Math.abs(u) / U) * 26 * (1 - o) - 90 * o;

      t.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg)`;
      t.el.style.zIndex = Math.round(3000 + z);
      t.edge.style.setProperty('--shade', Math.min(0.6, o * 0.55 + (1 - sc) * 0.32).toFixed(3));
      t.face.style.setProperty('--shade', ((1 - o) * 0.82).toFixed(3));
    }

    requestAnimationFrame(frame);
  }

  const slabAt = target => {
    const el = target.closest && target.closest('.slab');
    return el ? slabs.find(t => t.el === el) : null;
  };

  let down = null;
  let wheelTimer = 0;

  view.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    down = { x: e.clientX, T0: T, slab: slabAt(e.target), id: e.pointerId };
    dragging = false;
    touch();
  });

  view.addEventListener('pointermove', e => {
    hovered = e.pointerType === 'mouse' ? slabAt(e.target) : null;
    if (!down || down.id !== e.pointerId) return;
    const dx = e.clientX - down.x;
    if (!dragging && Math.abs(dx) > 5) {
      dragging = true;
      view.setPointerCapture(e.pointerId);
      view.classList.add('dragging');
    }
    if (dragging) {
      T = down.T0 - dx / (ws + gap);
      touch();
    }
  });

  function release(e) {
    if (!down || down.id !== e.pointerId) return;
    if (dragging) T = Math.round(T);
    else if (e.type === 'pointerup' && down.slab) T = Math.round(T + rel(down.slab.v));
    dragging = false;
    down = null;
    view.classList.remove('dragging');
    touch();
  }

  view.addEventListener('pointerup', release);
  view.addEventListener('pointercancel', release);
  view.addEventListener('pointerleave', () => { hovered = null; });

  view.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    T += e.deltaX / (ws + gap) * 0.5;
    touch();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { T = Math.round(T); }, 160);
  }, { passive: false });

  view.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); T = Math.round(T) - 1; touch(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); T = Math.round(T) + 1; touch(); }
  });

  measure();
  addEventListener('resize', measure, { passive: true });
  requestAnimationFrame(frame);
})();
