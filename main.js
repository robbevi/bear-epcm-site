/* BEAR-EPCM option C: interactions (no dependencies) */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Header + mobile menu ---------- */
  const hdr = document.querySelector('.hdr');
  const menuBtn = document.querySelector('.menu-btn');
  const setMenu = open => {
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  document.querySelectorAll('.mmenu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width: 1001px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ---------- Hero: blueprint draw-in ---------- */
  const dwg = document.querySelector('.dwg');
  if (dwg) {
    let hatch = '';
    for (let x = 10; x <= 1600; x += 22) hatch += `M${x} 560l-8 9`;
    dwg.querySelector('#hatch').setAttribute('d', hatch);
    let rungs = '';
    for (let y = 280; y <= 536; y += 12) rungs += `M1021 ${y}h9`;
    dwg.querySelector('#rungs').setAttribute('d', rungs);

    if (reduce) {
      dwg.classList.add('go', 'drawn');
    } else {
      dwg.querySelectorAll('.part').forEach(g => {
        const t0 = parseFloat(g.dataset.t || 0) + 0.4;
        g.querySelectorAll('path, line, rect, circle, ellipse, polyline, polygon').forEach((el, i) => {
          let len = 1200;
          try { len = Math.ceil(el.getTotalLength()) + 2; } catch (_) { /* keep default */ }
          el.style.setProperty('--len', len);
          el.style.setProperty('--delay', `${(t0 + i * 0.05).toFixed(2)}s`);
        });
      });
      requestAnimationFrame(() => requestAnimationFrame(() => dwg.classList.add('go')));
      setTimeout(() => dwg.classList.add('drawn'), 3400);
    }
  }
  const hero = document.querySelector('.hero');
  if (hero && !reduce && canHover) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
      hero.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }

  /* ---------- Isometric module illustration ---------- */
  const iso = document.getElementById('iso');
  if (iso) {
    const NS = 'http://www.w3.org/2000/svg';
    const S = 35, OX = 160, OY = 62;
    const P = (x, y, z) => [OX + (x - y) * 0.866 * S, OY + (x + y) * 0.5 * S - z * S];
    const fmt = n => n.toFixed(1);
    const pts = list => list.map(p => P(...p).map(fmt).join(',')).join(' ');
    const mk = (tag, attrs, parent) => {
      const el = document.createElementNS(NS, tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      parent.appendChild(el);
      return el;
    };
    const line = (g, a, b, cls) => {
      const [x1, y1] = P(...a), [x2, y2] = P(...b);
      return mk('line', { x1: fmt(x1), y1: fmt(y1), x2: fmt(x2), y2: fmt(y2), class: cls }, g);
    };
    const group = i => mk('g', { class: 'mod', style: `--i:${i}` }, iso);
    const box = (g, x, y, z, w, d, h) => {
      const X = x + w, Y = y + d, Z = z + h;
      mk('polygon', { points: pts([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]]), class: 'f-l' }, g);
      mk('polygon', { points: pts([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]]), class: 'f-r' }, g);
      mk('polygon', { points: pts([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]]), class: 'f-t' }, g);
    };
    const pipe = (g, a, b) => {
      const d = `M${P(...a).map(fmt).join(' ')}L${P(...b).map(fmt).join(' ')}`;
      mk('path', { d, class: 'pipe-o' }, g);
      mk('path', { d, class: 'pipe-i' }, g);
    };
    const W = 4, D = 3, H = 1.7, ZT = 3.0;
    const module = (i, x, label) => {
      const g = group(i), X = x + W, mid = x + W / 2;
      box(g, x, 0, 0, W, D, H);
      line(g, [mid, D, 0], [mid, D, H], 'brace');
      line(g, [mid, D, 0], [X, D, H], 'brace');
      line(g, [X, D, 0], [mid, D, H], 'brace');
      line(g, [X, 0, 0], [X, D, H], 'brace');
      line(g, [X, D, 0], [X, 0, H], 'brace');
      const [tx, ty] = P(x + 0.28, D, 0.38);
      mk('text', { transform: `matrix(0.866 0.5 0 1 ${fmt(tx)} ${fmt(ty)})` }, g).textContent = label;
    };
    const floor = group(0);
    mk('polygon', { points: pts([[-0.8, -0.8, 0], [13.4, -0.8, 0], [13.4, 3.8, 0], [-0.8, 3.8, 0]]), class: 'floor' }, floor);
    for (let x = 0; x <= 13; x++) line(floor, [x, -0.8, 0], [x, 3.8, 0], 'grid');
    for (let y = 0; y <= 3; y++) line(floor, [-0.8, y, 0], [13.4, y, 0], 'grid');
    module(1, 0, 'MOD-01');
    module(2, 4.2, 'MOD-02');
    const rack = group(4);
    [0.2, 4.1, 8.0].forEach(x => {
      line(rack, [x, 0.5, H], [x, 0.5, ZT], 'frame');
      line(rack, [x, 0.5, ZT], [x, 2.5, ZT], 'frame');
    });
    line(rack, [0.2, 0.5, ZT], [8.0, 0.5, ZT], 'frame');
    const pipes = group(5);
    [0.9, 1.5, 2.1].forEach(y => pipe(pipes, [-0.6, y, ZT + 0.1], [8.3, y, ZT + 0.1]));
    [0.2, 4.1, 8.0].forEach(x => line(pipes, [x, 2.5, H], [x, 2.5, ZT], 'frame'));
    line(pipes, [0.2, 2.5, ZT], [8.0, 2.5, ZT], 'frame');
    const [rlx, rly] = P(-0.6, 0.5, ZT + 0.7);
    mk('text', { x: fmt(rlx), y: fmt(rly), class: 'callout' }, pipes).textContent = 'PR-01';
    module(3, 8.4, 'MOD-03');
    const col = group(6);
    const cx = 10.4, cy = 1.5, r = 0.65, z1 = 6.3;
    pipe(col, [8.3, 1.5, ZT + 0.1], [cx - r, 1.5, ZT + 0.1]);
    const [sx, syTop] = P(cx, cy, z1), [, syBot] = P(cx, cy, H);
    const rx = 1.2247 * r * S, ry = 0.7071 * r * S;
    mk('path', { d: `M${fmt(sx - rx)} ${fmt(syTop)}V${fmt(syBot)}A${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(sx + rx)} ${fmt(syBot)}V${fmt(syTop)}Z`, class: 'f-l' }, col);
    mk('ellipse', { cx: fmt(sx), cy: fmt(syTop), rx: fmt(rx), ry: fmt(ry), class: 'f-t' }, col);
    [3.9, 5.2].forEach(z => {
      const [, py] = P(cx, cy, z);
      mk('path', { d: `M${fmt(sx - rx * 1.45)} ${fmt(py)}A${fmt(rx * 1.45)} ${fmt(ry * 1.45)} 0 0 0 ${fmt(sx + rx * 1.45)} ${fmt(py)}`, class: 'ring' }, col);
    });
    mk('text', { x: fmt(sx + rx + 14), y: fmt(syTop + 6), class: 'callout' }, col).textContent = 'T-301';
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal, .iso-wrap').forEach(el => {
    if (reduce) el.classList.add('in'); else io.observe(el);
  });

  // touch screens: fill each capability letter as its card crosses the middle of the screen
  if (!canHover) {
    const lit = new IntersectionObserver(entries => {
      entries.forEach(en => en.target.classList.toggle('lit', en.isIntersecting));
    }, { rootMargin: '-40% 0px -40% 0px' });
    document.querySelectorAll('.cap').forEach(el => lit.observe(el));
  }

  /* ---------- Word-by-word statement ---------- */
  const statement = document.querySelector('.statement');
  const words = [];
  if (statement) {
    const split = el => {
      [...el.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span');
            s.className = 'w';
            s.textContent = part;
            frag.append(s);
            words.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) split(n);
      });
    };
    split(statement);
    if (reduce) words.forEach(w => w.classList.add('on'));
  }

  /* ---------- Facilities carousel ---------- */
  const track = document.querySelector('.track');
  if (track) {
    const cards = [...track.querySelectorAll('.fcard')];
    const count = document.querySelector('.fac-count b');
    const [prev, next] = document.querySelectorAll('.fac-ctrl .round-btn');
    const bar = document.querySelector('.track-bar');
    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? track.scrollLeft / max : 0;
      count.textContent = String(clamp(Math.round(track.scrollLeft / step()), 0, cards.length - 1) + 1).padStart(2, '0');
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > max - 4;
      const w = clamp(track.clientWidth / track.scrollWidth, 0.12, 1);
      bar.style.setProperty('--w', `${(w * 100).toFixed(1)}%`);
      bar.style.setProperty('--x', `${((1 - w) / w * p * 100).toFixed(1)}%`);
    };
    let target = null, settle = null;
    [prev, next].forEach(b => b.addEventListener('click', () => {
      const s = step();
      const lastIdx = Math.ceil((track.scrollWidth - track.clientWidth) / s);
      const cur = target ?? Math.round(track.scrollLeft / s);
      target = clamp(cur + Number(b.dataset.dir), 0, lastIdx);
      track.scrollTo({ left: target * s, behavior: reduce ? 'auto' : 'smooth' });
      clearTimeout(settle);
      settle = setTimeout(() => { target = null; }, 700);
    }));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* ---------- Lifecycle timeline ---------- */
  const tlButtons = [...document.querySelectorAll('.tl-list button')];
  const tlPanels = [...document.querySelectorAll('.tl-panel')];
  const select = (n, focus) => {
    tlButtons.forEach((b, k) => {
      const on = k === n;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      tlPanels[k].classList.toggle('on', on);
    });
    if (focus) tlButtons[n].focus();
  };
  tlButtons.forEach((b, k) => {
    b.addEventListener('click', () => {
      select(k);
      const r = tlPanels[k].getBoundingClientRect();
      if (matchMedia('(max-width: 1000px)').matches && r.top > innerHeight * 0.55) {
        tlPanels[k].scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      }
    });
    b.addEventListener('keydown', e => {
      const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (dir) { e.preventDefault(); select((k + dir + tlButtons.length) % tlButtons.length, true); }
    });
  });
  if (tlButtons.length) select(0);

  /* ---------- Scroll-driven: header, statement, parallax ---------- */
  const cover = document.querySelector('.cover');
  const coverImg = cover && cover.querySelector('.cover-media img');
  const onScroll = () => {
    hdr.classList.toggle('solid', scrollY > 40);
    const vh = innerHeight;
    if (statement && !reduce) {
      const r = statement.getBoundingClientRect();
      const start = vh * 0.85, end = vh * 0.4;
      const lit = Math.round(clamp((start - r.top) / (r.height + start - end), 0, 1) * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < lit));
    }
    if (cover && !reduce) {
      const r = cover.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = (r.top + r.height / 2 - vh / 2) / (vh + r.height);
        coverImg.style.setProperty('--py', `${(p * 18).toFixed(2)}%`);
      }
    }
  };
  let ticking = false;
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); }
  }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Contact form ---------- */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const btn = form.querySelector('.submit');
      const label = btn.querySelector('.txt');
      const endpoint = form.dataset.endpoint;
      btn.disabled = true;
      label.textContent = 'Sending…';
      let ok = true;
      if (endpoint) {
        try {
          const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
          ok = res.ok;
        } catch (_) { ok = false; }
      }
      if (ok) {
        form.classList.add('is-sent');
        if (!endpoint) form.querySelector('.form-note').hidden = false;
      } else {
        btn.disabled = false;
        label.textContent = 'Something went wrong. Try again';
      }
    });
  }

  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
