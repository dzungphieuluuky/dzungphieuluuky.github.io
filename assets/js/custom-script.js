const Settings = {
  read(k) { try { return localStorage.getItem(k); } catch { return null; } },
  write(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
};

const Bookmarks = {
  key: 'portfolio-saved-posts',
  get() {
    try { const s = JSON.parse(Settings.read(this.key)); return new Set(Array.isArray(s) ? s : []); }
    catch { return new Set(); }
  },
};

const DarkMode = {
  init() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const label = document.getElementById('theme-label');
    const root = document.documentElement;
    const sys = matchMedia('(prefers-color-scheme: dark)');
    const cur = () => root.dataset.theme || (sys.matches ? 'dark' : 'light');
    const sync = () => {
      const dark = cur() === 'dark';
      btn.setAttribute('aria-label', dark ? 'Revert to light monochrome theme' : 'Invert to dark monochrome theme');
      btn.title = btn.getAttribute('aria-label');
      if (label) label.textContent = dark ? 'Revert' : 'Invert';
    };
    btn.addEventListener('click', () => {
      const next = cur() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      Settings.write('sjbz-theme-preference', next);
      sync();
    });
    sys.addEventListener('change', sync);
    sync();
    btn.hidden = false;
  },
};

const JellyMascot = {
  init() {
    const btn = document.getElementById('jelly-mascot-btn');
    if (!btn) return;
    const body = document.getElementById('mascot-body');
    const bubble = document.getElementById('mascot-bubble');
    const eyes = document.getElementById('mascot-eyes');
    const rOpen = document.getElementById('eye-right-open');
    const rShine = document.getElementById('eye-right-shine');
    const rWink = document.getElementById('eye-right-wink');
    const quips = ['boing!', 'latent space~', 'pure ink!', 'converging!', 'keep reading!', '100% tactile'];
    let pokes = 0;

    const squish = (el) => {
      if (!el) return;
      el.classList.remove('animate-jelly');
      void el.offsetWidth;
      el.classList.add('animate-jelly');
    };

    btn.addEventListener('click', () => {
      pokes += 1;
      squish(body);
      if (rOpen && rShine && rWink) {
        rOpen.style.display = rShine.style.display = 'none';
        rWink.style.display = 'block';
        setTimeout(() => { rOpen.style.display = rShine.style.display = 'block'; rWink.style.display = 'none'; }, 320);
      }
      if (bubble) {
        bubble.textContent = `${quips[(pokes - 1) % quips.length]} (${pokes})`;
        squish(bubble);
      }
    });

    if (eyes) {
      let cx = 0, cy = 0, mx = 0, my = 0, scheduled = false;
      const measure = () => {
        const r = btn.getBoundingClientRect();
        cx = r.left + r.width * 0.5;
        cy = r.top + r.height * 0.5;
      };
      measure();
      window.addEventListener('resize', measure, { passive: true });
      window.addEventListener('scroll', measure, { passive: true });
      window.addEventListener('mousemove', (e) => {
        mx = e.clientX; my = e.clientY;
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          const dx = Math.max(-5, Math.min(5, (mx - cx) / 55));
          const dy = Math.max(-4, Math.min(4, (my - cy) / 55));
          eyes.style.transform = `translate3d(${dx}px,${dy}px,0)`;
        });
      }, { passive: true });
    }
  },
};

const MonoCanvas = {
  init() {
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas?.getContext('2d', { alpha: true, desynchronized: true });
    if (!ctx) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1, time = 0, raf = 0;
    let mode = Settings.read('mono-canvas-mode') || 'jelly';
    if (!['jelly', 'halftone', 'mesh'].includes(mode)) mode = 'jelly';
    const savedPause = Settings.read('mono-canvas-paused');
    let paused = savedPause !== null ? savedPause === 'true' : reduced;
    const mouse = { x: -9999, y: -9999, active: false };

    // Precomputed 32-step unit circle for Liquid Jelly
    const STEPS = 32;
    const ANGLES = new Float32Array(STEPS);
    const COS_A = new Float32Array(STEPS);
    const SIN_A = new Float32Array(STEPS);
    for (let i = 0; i < STEPS; i++) {
      const a = (i / STEPS) * Math.PI * 2;
      ANGLES[i] = a; COS_A[i] = Math.cos(a); SIN_A[i] = Math.sin(a);
    }

    let blobs = [], particles = [], colSin = new Float32Array(0), rowCos = new Float32Array(0);

    const initEntities = () => {
      const bCount = Math.max(5, Math.min(9, (w / 190) | 0));
      blobs = Array.from({ length: bCount }, (_, i) => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45,
        r: 55 + Math.random() * 85, lobes: 5 + ((Math.random() * 3) | 0),
        phase: Math.random() * Math.PI * 2, speed: 0.008 + Math.random() * 0.01,
        outlined: (i & 1) === 0,
      }));
      const pCount = Math.max(26, Math.min(54, ((w * h) / 28000) | 0));
      particles = Array.from({ length: pCount }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.42, vy: (Math.random() - 0.5) * 0.42,
        r: 1.8 + Math.random() * 1.8,
      }));
      const sp = w < 640 ? 28 : 34;
      colSin = new Float32Array(((w / sp) | 0) + 2);
      rowCos = new Float32Array(((h / sp) | 0) + 2);
    };

    const rgb = () => document.documentElement.dataset.theme === 'dark' ? '245,245,245' : '10,10,10';

    const drawJelly = (c) => {
      const fill = `rgba(${c},0.045)`, stroke1 = `rgba(${c},0.13)`, stroke2 = `rgba(${c},0.09)`;
      for (let k = 0; k < blobs.length; k++) {
        const b = blobs[k];
        if (!paused) {
          b.x += b.vx; b.y += b.vy; b.phase += b.speed;
          const pad = b.r + 40;
          if (b.x < -pad) b.x = w + pad; else if (b.x > w + pad) b.x = -pad;
          if (b.y < -pad) b.y = h + pad; else if (b.y > h + pad) b.y = -pad;
          if (mouse.active) {
            const dx = b.x - mouse.x, dy = b.y - mouse.y, d2 = dx * dx + dy * dy;
            if (d2 < 48400 && d2 > 1) {
              const d = Math.sqrt(d2), f = (1 - d / 220) * 1.44 / d;
              b.x += dx * f; b.y += dy * f;
            }
          }
        }
        ctx.beginPath();
        const r1 = b.r * 0.11, r2 = b.r * 0.06, l2 = b.lobes - 2, p2 = b.phase * 1.3;
        for (let i = 0; i < STEPS; i++) {
          const a = ANGLES[i];
          const rad = b.r + Math.sin(a * b.lobes + b.phase) * r1 + Math.cos(a * l2 - p2) * r2;
          const px = b.x + COS_A[i] * rad, py = b.y + SIN_A[i] * rad;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        if (b.outlined) { ctx.strokeStyle = stroke1; ctx.lineWidth = 1.5; ctx.stroke(); }
        else { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke2; ctx.lineWidth = 1; ctx.stroke(); }
      }
    };

    const drawHalftone = (c) => {
      const sp = w < 640 ? 28 : 34;
      const cols = colSin.length, rows = rowCos.length;
      const t1 = time * 0.025, t2 = time * 0.02;
      for (let i = 0; i < cols; i++) colSin[i] = Math.sin(i * sp * 0.012 + t1);
      for (let j = 0; j < rows; j++) rowCos[j] = Math.cos(j * sp * 0.012 - t2);

      ctx.fillStyle = `rgba(${c},0.16)`;
      ctx.beginPath();
      const ma = mouse.active, mx = mouse.x, my = mouse.y;
      for (let r = 0; r < rows; r++) {
        const y = r * sp, cy = rowCos[r], dy = y - my, dy2 = dy * dy;
        const nearY = ma && dy2 < 28900;
        for (let col = 0; col < cols; col++) {
          const x = col * sp;
          let rad = 1.2 + (colSin[col] * cy + 1) * 1.35;
          if (nearY) {
            const dx = x - mx, d2 = dx * dx + dy2;
            if (d2 < 28900) rad += (1 - Math.sqrt(d2) / 170) * 3.4;
          }
          ctx.moveTo(x + rad, y);
          ctx.arc(x, y, rad, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    };

    const drawMesh = (c) => {
      const linkSq = 24025, n = particles.length;
      const ma = mouse.active, mx = mouse.x, my = mouse.y;
      const b0 = [], b1 = [], b2 = [];

      for (let i = 0; i < n; i++) {
        const p = particles[i];
        if (!paused) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx = -p.vx;
          if (p.y < 0 || p.y > h) p.vy = -p.vy;
          if (ma) {
            const dx = mx - p.x, dy = my - p.y, d2 = dx * dx + dy * dy;
            if (d2 < 25600 && d2 > 1) { const inv = 0.65 / Math.sqrt(d2); p.x -= dx * inv; p.y -= dy * inv; }
          }
        }
        for (let j = i + 1; j < n; j++) {
          const q = particles[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
          if (d2 < linkSq) (d2 < 6000 ? b2 : d2 < 14000 ? b1 : b0).push(p.x, p.y, q.x, q.y);
        }
        if (ma) {
          const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 28900) (d2 < 9000 ? b2 : b1).push(p.x, p.y, mx, my);
        }
      }

      ctx.lineWidth = 1;
      const strokeBucket = (arr, alpha) => {
        if (!arr.length) return;
        ctx.strokeStyle = `rgba(${c},${alpha})`;
        ctx.beginPath();
        for (let i = 0; i < arr.length; i += 4) { ctx.moveTo(arr[i], arr[i + 1]); ctx.lineTo(arr[i + 2], arr[i + 3]); }
        ctx.stroke();
      };
      strokeBucket(b0, 0.05);
      strokeBucket(b1, 0.11);
      strokeBucket(b2, 0.18);

      ctx.fillStyle = `rgba(${c},0.24)`;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const p = particles[i];
        ctx.moveTo(p.x + p.r, p.y);
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      const c = rgb();
      if (mode === 'jelly') drawJelly(c);
      else if (mode === 'halftone') drawHalftone(c);
      else drawMesh(c);
    };

    const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
    const loop = () => {
      if (paused || document.hidden) { raf = 0; return; }
      time += 1;
      render();
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && !paused && !document.hidden) raf = requestAnimationFrame(loop); };

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = (w * dpr) | 0; canvas.height = (h * dpr) | 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initEntities();
      render();
    };

    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; }, { passive: true });
    window.addEventListener('mouseleave', () => { mouse.active = false; });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', resize, { passive: true });

    const dockBtns = document.querySelectorAll('.dock-btn[data-mode]');
    const pauseBtn = document.getElementById('canvas-pause-btn');
    const pauseIcon = document.getElementById('pause-icon');
    const syncDock = () => {
      dockBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
      if (pauseBtn && pauseIcon) {
        pauseIcon.innerHTML = paused ? '&#9654;' : '&#10074;&#10074;';
        pauseBtn.classList.toggle('active', paused);
      }
    };

    dockBtns.forEach((b) => b.addEventListener('click', () => {
      mode = b.dataset.mode;
      Settings.write('mono-canvas-mode', mode);
      if (paused) { paused = false; Settings.write('mono-canvas-paused', 'false'); }
      syncDock(); render(); start();
    }));

    pauseBtn?.addEventListener('click', () => {
      paused = !paused;
      Settings.write('mono-canvas-paused', String(paused));
      syncDock();
      paused ? stop() : start();
    });

    syncDock();
    resize();
    start();
  },
};

const Search = {
  normalize: (v) => String(v ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(),

  load(url) {
    return this.pending ||= fetch(url).then(async (r) => {
      if (!r.ok) throw new Error('Search index unavailable');
      return (await r.json()).map((post) => ({
        post,
        title: this.normalize(post.title),
        topics: this.normalize(post.tags?.join(' ')),
        summary: this.normalize(post.summary),
        content: this.normalize(post.content),
      }));
    }).catch((e) => { this.pending = null; throw e; });
  },

  match(index, query) {
    const q = this.normalize(query);
    if (!q) return [];
    const terms = q.split(' ');
    const out = [];
    for (const item of index) {
      let rank = item.title.includes(q) ? 10 : 0, ok = true;
      for (const t of terms) {
        const s = item.title.includes(t) ? 8 : item.topics.includes(t) ? 5 : item.summary.includes(t) ? 3 : item.content.includes(t) ? 1 : 0;
        if (!s) { ok = false; break; }
        rank += s;
      }
      if (ok) out.push({ post: item.post, rank });
    }
    return out.sort((a, b) => b.rank - a.rank).map((x) => x.post);
  },

  result(post) {
    const a = document.createElement('a');
    a.className = 'search-result';
    a.href = post.url;
    const t = document.createElement('strong'); t.textContent = post.title;
    const s = document.createElement('span'); s.textContent = post.summary;
    const d = document.createElement('small'); d.textContent = post.date;
    a.append(t, s, d);
    return a;
  },

  connect({ input, results, status, url, limit }) {
    let gen = 0, timer;
    const render = async (debounce = false) => {
      clearTimeout(timer);
      const g = ++gen, q = input.value.trim();
      results.replaceChildren();
      if (!this.normalize(q)) { status.textContent = 'Enter a title, topic, or keyword.'; return; }
      status.textContent = 'Searching…';
      const run = async () => {
        try {
          const matches = this.match(await this.load(url), q);
          if (g !== gen) return;
          const visible = matches.slice(0, limit);
          status.textContent = matches.length
            ? `${visible.length === matches.length ? matches.length : `${visible.length} of ${matches.length}`} ${matches.length === 1 ? 'result' : 'results'}`
            : 'No matching articles.';
          results.replaceChildren(...visible.map((p) => this.result(p)));
        } catch {
          if (g === gen) status.textContent = 'Search is temporarily unavailable.';
        }
      };
      debounce ? (timer = setTimeout(run, 120)) : await run();
    };
    input.addEventListener('input', () => render(true));
    return render;
  },

  init() {
    const form = document.querySelector('[data-search-page]');
    if (form) {
      const input = form.querySelector('input');
      const render = this.connect({
        input, results: document.querySelector('[data-search-page-results]'),
        status: document.querySelector('[data-search-page-status]'), url: form.dataset.indexUrl, limit: Infinity,
      });
      input.value = new URLSearchParams(location.search).get('q') || '';
      const syncUrl = () => {
        const u = new URL(location.href), q = input.value.trim();
        q ? u.searchParams.set('q', q) : u.searchParams.delete('q');
        history.replaceState(null, '', u);
      };
      form.addEventListener('submit', (e) => { e.preventDefault(); syncUrl(); render(); });
      input.addEventListener('input', syncUrl);
      render();
    }

    const modal = document.getElementById('search-modal');
    if (!modal?.showModal) return;
    const input = modal.querySelector('input'), results = modal.querySelector('.search-results');
    const render = this.connect({ input, results, status: modal.querySelector('.search-status'), url: modal.dataset.indexUrl, limit: 8 });
    const open = () => {
      if (modal.open) return input.focus();
      if (document.querySelector('dialog[open]')) return;
      modal.showModal(); render();
    };

    document.querySelectorAll('.search-trigger').forEach((el) => el.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); open();
    }));
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
    });
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    modal.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const links = [...results.querySelectorAll('a')], i = links.indexOf(document.activeElement);
      if (!links.length || (i === -1 && document.activeElement !== input)) return;
      e.preventDefault();
      (e.key === 'ArrowDown' ? (links[i + 1] || input) : (i === -1 ? links.at(-1) : links[i - 1] || input)).focus();
    });
  },
};

DarkMode.init();
JellyMascot.init();
MonoCanvas.init();
Search.init();
