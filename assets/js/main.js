/* =========================================================
   Muhammad Mushhood Afridi — Portfolio interactions
   No dependencies. Sections are independent blocks.
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
  };
  const motionOn = () => !reduced && !root.classList.contains('fx-off');

  const EMAIL = 'muhammad1222008@gmail.com';
  const PHONE = '+923148164718';
  const LINKEDIN = 'https://www.linkedin.com/in/muhammad-mushhood-afridi-bb5289330';
  const CV = 'assets/docs/Muhammad-Mushhood-Afridi-CV.pdf';
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  $('#modKey').textContent = isMac ? '⌘' : 'Ctrl';
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Toast ---------- */
  const toastEl = $('#toast'); let toastT;
  const toast = msg => {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2200);
  };

  /* ---------- Resolve theme colours (works for hsl/calc custom theme too) ---------- */
  const probe = document.createElement('i'); probe.style.display = 'none'; document.body.appendChild(probe);
  const colors = {};
  const readColors = () => {
    ['accent', 'accent2', 'fg', 'muted', 'bg', 'bg2', 'line'].forEach(k => {
      probe.style.color = `var(--${k})`;
      const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [128, 128, 128];
      colors[k] = m.slice(0, 3).map(Number);
    });
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = `rgb(${colors.bg.join(',')})`;
  };
  const rgba = (k, a) => `rgba(${colors[k].join(',')},${a})`;
  readColors();

  /* =========================================================
     THEMES
     ========================================================= */
  const THEMES = [
    { id: 'midnight', name: 'Midnight', bg: '#0a0c16', a: '#8b7bff', b: '#22d3ee' },
    { id: 'paper', name: 'Paper', bg: '#f5f1e8', a: '#e0512b', b: '#2a58c2' },
    { id: 'aurora', name: 'Aurora', bg: '#04110d', a: '#34d399', b: '#bef264' },
    { id: 'sunset', name: 'Sunset', bg: '#170b12', a: '#ff6b6b', b: '#ffb347' },
    { id: 'ocean', name: 'Ocean', bg: '#03121d', a: '#38bdf8', b: '#2dd4bf' },
    { id: 'candy', name: 'Candy', bg: '#fdf0f7', a: '#d6246e', b: '#7c3aed' },
    { id: 'mono', name: 'Mono', bg: '#0b0b0b', a: '#f4f4f4', b: '#9a9a9a' },
    { id: 'terminal', name: 'Hacker', bg: '#020602', a: '#22ff6e', b: '#c6ff00' }
  ];
  const themeGrid = $('#themeGrid'), hue = $('#hue'), themesPanel = $('#themes'), themesBtn = $('#openThemes');
  const saved = (() => { try { return JSON.parse(store.get('ma-theme', 'null')); } catch { return null; } })();
  if (saved && saved.hue) hue.value = saved.hue;

  THEMES.forEach(t => {
    const b = document.createElement('button');
    b.className = 'theme-opt'; b.dataset.theme = t.id; b.setAttribute('aria-label', t.name + ' theme');
    b.innerHTML = `<span class="sw" style="background:${t.bg};--a:${t.a};--b:${t.b}"></span>${t.name}`;
    b.addEventListener('click', () => setTheme(t.id, true));
    themeGrid.appendChild(b);
  });

  const themeListeners = [];
  function setTheme(id, announce) {
    root.dataset.theme = id;
    if (id === 'custom') root.style.setProperty('--hue', hue.value); else root.style.removeProperty('--hue');
    store.set('ma-theme', JSON.stringify({ name: id, hue: hue.value }));
    $$('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === id));
    // let the CSS transition kick in before sampling
    requestAnimationFrame(() => { readColors(); themeListeners.forEach(f => f()); });
    if (announce) toast(`Theme: ${id === 'custom' ? 'Custom hue ' + hue.value + '°' : THEMES.find(t => t.id === id).name}`);
  }
  setTheme(root.dataset.theme || 'midnight');
  hue.addEventListener('input', () => setTheme('custom'));
  const cycleTheme = (dir = 1) => {
    const i = THEMES.findIndex(t => t.id === root.dataset.theme);
    setTheme(THEMES[(i + dir + THEMES.length) % THEMES.length].id, true);
  };
  const randomTheme = () => { hue.value = Math.floor(Math.random() * 360); setTheme('custom', true); };

  const togglePanel = open => {
    open = open ?? themesPanel.hidden;
    themesPanel.hidden = !open; themesBtn.setAttribute('aria-expanded', open);
  };
  themesBtn.addEventListener('click', e => { e.stopPropagation(); togglePanel(); });
  document.addEventListener('click', e => { if (!themesPanel.hidden && !themesPanel.contains(e.target)) togglePanel(false); });

  /* Motion toggle */
  const fxToggle = $('#fxToggle');
  fxToggle.checked = !root.classList.contains('fx-off');
  const setFx = on => {
    root.classList.toggle('fx-off', !on); fxToggle.checked = on;
    store.set('ma-fx', on ? 'on' : 'off');
    root.classList.toggle('cursor-on', on && fine && !reduced);
    on ? field.start() : field.stop();
    toast(on ? 'Motion on' : 'Motion off: calm mode');
  };
  fxToggle.addEventListener('change', () => setFx(fxToggle.checked));

  /* =========================================================
     BOOT SEQUENCE (once per session)
     ========================================================= */
  (() => {
    let seen = false; try { seen = sessionStorage.getItem('ma-boot'); sessionStorage.setItem('ma-boot', 1); } catch {}
    if (seen || !motionOn()) return;
    root.classList.add('booting');
    const log = $('#bootLog'), boot = $('#boot');
    const lines = [
      ['$ g++ mushhood.cpp -o portfolio', ''],
      ['  compiling education ............ ', 'ok'],
      ['  linking samuforge .............. ', 'ok'],
      ['  verifying 6 certificates ....... ', 'ok'],
      ['$ ./portfolio', '']
    ];
    let i = 0, done = false;
    const finish = () => {
      if (done) return; done = true;
      boot.classList.add('done');
      setTimeout(() => root.classList.remove('booting'), 550);
    };
    const step = () => {
      if (done) return;
      if (i >= lines.length) return setTimeout(finish, 180);
      const [t, ok] = lines[i++];
      log.innerHTML += t + (ok ? `<span class="ok">${ok}</span>` : '') + '\n';
      setTimeout(step, 150);
    };
    step();
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, finish, { once: true, passive: true }));
  })();

  /* =========================================================
     CURSOR + CLICK BURSTS
     ========================================================= */
  const dot = $('#dot'), ring = $('#ring'), ringLabel = $('#ringLabel');
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, active: false };
  root.classList.toggle('cursor-on', fine && motionOn());
  if (fine) {
    let rx = mouse.x, ry = mouse.y;
    addEventListener('pointermove', e => {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
      dot.style.transform = `translate(${mouse.x}px,${mouse.y}px)`;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { mouse.active = false; });
    const loop = () => {
      rx = lerp(rx, mouse.x, .2); ry = lerp(ry, mouse.y, .2);
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('pointerover', e => {
      const t = e.target;
      const lab = t.closest('[data-cursor]');
      const txt = t.closest('input:not([type=radio]):not([type=checkbox]):not([type=range]), textarea');
      const hov = t.closest('a, button, label, [role=button], .bubble');
      ring.classList.toggle('text', !!txt);
      ring.classList.toggle('label', !!lab && !txt);
      ring.classList.toggle('hover', !!hov && !lab && !txt);
      ringLabel.textContent = lab && !txt ? lab.dataset.cursor : '';
    });
    addEventListener('pointerdown', () => ring.classList.add('down'));
    addEventListener('pointerup', () => ring.classList.remove('down'));
  } else {
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  }

  const sparkColors = () => [rgba('accent', 1), rgba('accent2', 1), rgba('fg', 1)];
  function confetti(x, y, n = 36, spread = 1) {
    if (!motionOn()) return;
    const cs = sparkColors();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'spark';
      s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.background = cs[i % cs.length];
      if (i % 3 === 0) s.style.borderRadius = '50%';
      document.body.appendChild(s);
      const a = Math.random() * Math.PI * 2, v = (60 + Math.random() * 160) * spread;
      const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 80 * spread;
      s.animate([
        { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) rotate(${Math.random() * 540}deg) scale(1)`, opacity: 1, offset: .55 },
        { transform: `translate(${dx * 1.2}px,${dy + 220}px) rotate(${Math.random() * 720}deg) scale(.4)`, opacity: 0 }
      ], { duration: 1000 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }
  addEventListener('pointerdown', e => {
    if (!motionOn() || e.target.closest('input, textarea, .overlay, .playground, .themes')) return;
    const b = document.createElement('i'); b.className = 'burst';
    b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px';
    document.body.appendChild(b); setTimeout(() => b.remove(), 650);
    confetti(e.clientX, e.clientY, 8, .45);
    field.shock(e.clientX, e.clientY);
  });

  /* =========================================================
     PARTICLE FIELD (reacts to cursor and clicks)
     ========================================================= */
  const field = (() => {
    const cv = $('#field'), ctx = cv.getContext('2d');
    let W, H, dpr, P = [], shocks = [], running = false;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(clamp(W * H / 15000, 30, 110));
      P = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3,
        bx: (Math.random() - .5) * .25, by: (Math.random() - .5) * .25,
        r: Math.random() * 1.6 + .6
      }));
    };
    let lastScroll = scrollY;
    const frame = () => {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      const sd = scrollY - lastScroll; lastScroll = scrollY;
      const ac = colors.accent.join(','), fg = colors.fg.join(',');
      for (const s of shocks) s.r += 9;
      shocks = shocks.filter(s => s.r < 380);
      for (const p of P) {
        // cursor repulsion
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (mouse.active && d2 < 140 * 140) { const d = Math.sqrt(d2) || 1, f = (140 - d) / 140 * .9; p.vx += dx / d * f; p.vy += dy / d * f; }
        for (const s of shocks) {
          const sx = p.x - s.x, sy = p.y - s.y, sdist = Math.hypot(sx, sy) || 1;
          if (Math.abs(sdist - s.r) < 30) { const f = (1 - s.r / 380) * 2.4; p.vx += sx / sdist * f; p.vy += sy / sdist * f; }
        }
        p.vx = lerp(p.vx, p.bx, .03); p.vy = lerp(p.vy, p.by, .03);
        p.x += p.vx; p.y += p.vy - sd * .15;
        if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
      }
      for (let i = 0; i < P.length; i++) {
        const a = P[i];
        for (let j = i + 1; j < P.length; j++) {
          const b = P[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < 115 * 115) {
            ctx.strokeStyle = `rgba(${fg},${(1 - Math.sqrt(d2) / 115) * .13})`;
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const mx = a.x - mouse.x, my = a.y - mouse.y, md = Math.hypot(mx, my);
        if (mouse.active && md < 190) {
          ctx.strokeStyle = `rgba(${ac},${(1 - md / 190) * .6})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = md < 190 && mouse.active ? `rgba(${ac},.95)` : `rgba(${fg},.45)`;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
      }
      for (const s of shocks) {
        ctx.strokeStyle = `rgba(${ac},${(1 - s.r / 380) * .5})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.stroke();
      }
      requestAnimationFrame(frame);
    };
    const start = () => { if (!running && motionOn() && !document.hidden) { running = true; frame(); } };
    const stop = () => { running = false; ctx.clearRect(0, 0, W, H); };
    resize();
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => document.hidden ? (running = false) : start());
    start();
    return { shock: (x, y) => shocks.push({ x, y, r: 0 }), start, stop };
  })();

  /* =========================================================
     HEADER: progress, active link, hide on scroll down
     ========================================================= */
  const header = $('#header'), bar = $('#progress');
  const navLinks = $$('#nav a'), sections = navLinks.map(a => $(a.getAttribute('href')));
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY, max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    header.classList.toggle('scrolled', y > 10);
    header.classList.toggle('hide', y > lastY && y > 400 && themesPanel.hidden && !nav.classList.contains('open'));
    lastY = y;
    let idx = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) idx = i; });
    navLinks.forEach((a, i) => a.classList.toggle('active', i === idx));
    timelineFill();
  };
  addEventListener('scroll', onScroll, { passive: true });

  const menu = $('#menu'), nav = $('#nav');
  const setMenu = open => { menu.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  navLinks.forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* =========================================================
     HERO: magnetic name letters, typed roles
     ========================================================= */
  const letters = [];
  ['#heroName', '#heroName2'].forEach(sel => {
    const el = $(sel), txt = el.textContent; el.textContent = '';
    [...txt].forEach(c => {
      const s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
      el.appendChild(s); letters.push(s);
      s.addEventListener('click', () => {
        if (!motionOn()) return;
        s.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-40px) rotate(180deg)' }, { transform: 'translateY(0) rotate(360deg)' }],
          { duration: 700, easing: 'cubic-bezier(.34,1.56,.64,1)', composite: 'add' });
      });
    });
  });
  const hero = $('.hero');
  let heroRaf;
  const heroLetters = () => {
    letters.forEach(s => {
      const r = s.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = mouse.x - cx, dy = mouse.y - cy, d = Math.hypot(dx, dy);
      const f = Math.max(0, 1 - d / 260);
      s.style.transform = `translate(${dx * f * .12}px, ${dy * f * .12 - f * 10}px)`;
      s.style.fontVariationSettings = `"wght" ${Math.round(600 - f * 300)}`;
    });
  };
  if (fine) {
    hero.addEventListener('pointermove', () => { if (!motionOn()) return; cancelAnimationFrame(heroRaf); heroRaf = requestAnimationFrame(heroLetters); });
    hero.addEventListener('pointerleave', () => letters.forEach(s => { s.style.transform = ''; s.style.fontVariationSettings = ''; }));
  }

  const roles = ['Computer Science student @ IMSciences', 'Co-Founder @ SAMUFORGE', 'U.S. Access Program alumnus', 'Community volunteer', 'All-rounder on the cricket field', 'Learning C++, one bug at a time'];
  const typed = $('#typed');
  (() => {
    if (!motionOn()) { typed.textContent = roles[0]; return; }
    let ri = 0, ci = 0, del = false;
    const tick = () => {
      const w = roles[ri];
      ci += del ? -1 : 1; typed.textContent = w.slice(0, ci);
      let wait = del ? 28 : 55 + Math.random() * 50;
      if (!del && ci === w.length) { del = true; wait = 1900; }
      else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; wait = 300; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 900);
  })();

  /* =========================================================
     MAGNETIC, TILT, SPOTLIGHT
     ========================================================= */
  if (fine) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        if (!motionOn()) return;
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .3}px, ${(e.clientY - r.top - r.height / 2) * .4}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    const tilt = (el, max) => {
      el.addEventListener('pointermove', e => {
        if (!motionOn()) return;
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(.5 - py) * max}deg) rotateY(${(px - .5) * max}deg) translateZ(0)`;
        el.style.setProperty('--gx', px * 100 + '%'); el.style.setProperty('--gy', py * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    };
    $$('[data-tilt]').forEach(el => tilt(el, 12));
    $$('[data-tilt-soft]').forEach(el => tilt(el, 4));
  }
  document.addEventListener('pointermove', e => {
    const s = e.target.closest && e.target.closest('.spot');
    if (!s) return;
    const r = s.getBoundingClientRect();
    s.style.setProperty('--mx', e.clientX - r.left + 'px'); s.style.setProperty('--my', e.clientY - r.top + 'px');
  }, { passive: true });

  /* =========================================================
     SCRAMBLE HEADINGS, REVEAL, COUNTERS
     ========================================================= */
  const GLYPHS = '!<>-_\\/[]{}—=+*^?#01ABCDEF';
  function scramble(el) {
    if (!motionOn() || el._busy) return;
    el._busy = true;
    const final = el.dataset.text || (el.dataset.text = el.textContent);
    const t0 = performance.now(), dur = 650;
    const run = t => {
      const p = clamp((t - t0) / dur, 0, 1), n = Math.floor(p * final.length);
      el.textContent = final.slice(0, n) + [...final.slice(n)].map(c => c === ' ' ? ' ' : GLYPHS[Math.random() * GLYPHS.length | 0]).join('');
      if (p < 1) requestAnimationFrame(run); else { el.textContent = final; el._busy = false; }
    };
    requestAnimationFrame(run);
  }
  $$('[data-scramble]').forEach(h => h.addEventListener('pointerenter', () => scramble(h)));

  const countUp = el => {
    const end = +el.dataset.count, t0 = performance.now();
    const step = t => {
      const p = Math.min((t - t0) / 1400, 1);
      el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 4)))).padStart(2, '0');
      if (p < 1) requestAnimationFrame(step);
    };
    motionOn() ? requestAnimationFrame(step) : (el.textContent = String(end).padStart(2, '0'));
  };
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const t = e.target;
    t.classList.add('in');
    if (t.dataset.scramble !== undefined) scramble(t);
    $$('[data-count]', t).forEach(countUp);
    if (t.querySelector('#degreeBar')) degree();
    io.unobserve(t);
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, [data-scramble]').forEach(el => {
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    if (sib.length > 1) el.style.transitionDelay = Math.min(sib.indexOf(el), 6) * 70 + 'ms';
    io.observe(el);
  });

  /* Timeline fill */
  const timelines = $$('[data-timeline]');
  function timelineFill() {
    const mark = innerHeight * .62;
    timelines.forEach(tl => {
      const r = tl.getBoundingClientRect();
      tl.style.setProperty('--fill', clamp((mark - r.top) / r.height, 0, 1));
      $$('.t-item', tl).forEach(it => it.classList.toggle('lit', it.getBoundingClientRect().top + 30 < mark));
    });
  }

  /* Degree progress: Sep 2026 → Jun 2030 */
  function degree() {
    const s = new Date('2026-09-01'), e = new Date('2030-06-30'), now = new Date();
    const p = clamp((now - s) / (e - s), 0, 1);
    const sem = clamp(Math.floor(p * 8) + 1, 1, 8);
    $('#degreeBar').style.width = Math.max(p * 100, 3) + '%';
    $('#degreeText').textContent = p >= 1 ? 'Graduated' : `${(p * 100).toFixed(1)}% · semester ${sem} of 8`;
  }
  onScroll();

  /* =========================================================
     MARQUEE (speeds up and reverses with scroll)
     ========================================================= */
  (() => {
    const tr = $('#marquee');
    tr.innerHTML += tr.innerHTML;
    let x = 0, boost = 0, dir = -1, py = scrollY;
    const loop = () => {
      const dy = scrollY - py; py = scrollY;
      if (dy) dir = dy > 0 ? -1 : 1;
      boost = lerp(boost, Math.abs(dy) * .6, .1);
      if (motionOn()) x += dir * (.6 + boost);
      const half = tr.scrollWidth / 2;
      if (x < -half) x += half; if (x > 0) x -= half;
      tr.style.transform = `translateX(${x}px)`;
      requestAnimationFrame(loop);
    };
    loop();
  })();

  /* =========================================================
     PESHAWAR TIME STATUS (practical: when will he reply?)
     ========================================================= */
  (() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', hour12: false });
    const t = $('#pkTime'), st = $('#statusText'), sd = $('#statusDot'), diff = $('#tzDiff'), reply = $('#replyHint');
    const tick = () => {
      const now = new Date(), str = fmt.format(now), h = +str.slice(0, 2) % 24;
      t.textContent = str;
      let msg, col = 'var(--accent2)', rep;
      if (h < 7) { msg = 'Probably asleep'; col = 'var(--muted)'; rep = 'it is night here, expect a reply in the morning'; }
      else if (h < 9) { msg = 'Heading to class'; rep = 'usually replies within a few hours'; }
      else if (h < 16) { msg = 'In class or building'; rep = 'usually replies the same day'; }
      else if (h < 23) { msg = 'Online: good time to reach out'; col = '#3ddc84'; rep = 'good time to message, likely online now'; }
      else { msg = 'Winding down'; col = 'var(--muted)'; rep = 'late here, expect a reply tomorrow'; }
      st.textContent = msg; sd.style.background = col; reply.textContent = rep;
      const mine = -now.getTimezoneOffset(), d = (300 - mine) / 60;
      diff.textContent = d === 0 ? 'Same time zone as you' : `Peshawar is ${Math.abs(d)}h ${d > 0 ? 'ahead of' : 'behind'} you`;
    };
    tick(); setInterval(tick, 20000);
  })();

  /* =========================================================
     HELLO CARD (languages)
     ========================================================= */
  (() => {
    const hellos = [
      ['ستړي مه شې', 'ps', 'rtl', 'Pashto · “may you not be tired”'],
      ['السلام علیکم', 'ur', 'rtl', 'Urdu · “peace be upon you”'],
      ['Hello there!', 'en', 'ltr', 'English · professional working'],
      ['خه حال دې؟', 'ps', 'rtl', 'Pashto · “how are you?”'],
      ['کیا حال ہے؟', 'ur', 'rtl', 'Urdu · “how are you?”']
    ];
    let i = 0; const w = $('#helloWord'), l = $('#helloLang');
    $('#hello').addEventListener('click', () => {
      i = (i + 1) % hellos.length; w.classList.add('swap');
      setTimeout(() => {
        const [t, lang, dir, sub] = hellos[i];
        w.textContent = t; w.lang = lang; w.dir = dir; l.textContent = sub; w.classList.remove('swap');
      }, 220);
    });
  })();

  /* =========================================================
     SKILLS PLAYGROUND (drag, throw, click)
     ========================================================= */
  (() => {
    const pg = $('#playground'), info = $('#skillInfo');
    const SK = [
      ['Python', 'code', 3, 'Certified: Create Your First Python Program (Coursera · UST, 2023).'],
      ['C', 'code', 3, 'Certified: Exploring C (University of Michigan, 2026), plus C Programming with Linux.'],
      ['C++', 'code', 2, 'Learning right now, building on C fundamentals.', 'learning'],
      ['Scratch', 'code', 1, 'Programming with Scratch: where the logic started.'],
      ['Linux', 'code', 1, 'Linux fundamentals from the C Programming with Linux track.'],
      ['WordPress', 'web', 2, 'Certified: Build a Full Website using WordPress (2025).'],
      ['Shopify', 'web', 2, 'Certified: Create your e-commerce store with Shopify (2025).'],
      ['HTML', 'web', 1, 'HTML basics for building and editing web pages.'],
      ['MS Office', 'web', 1, 'Strengthening Microsoft Office skills.', 'learning'],
      ['Problem solving', 'pro', 2, 'The core of every CS course and every SAMUFORGE project.'],
      ['Communication', 'pro', 2, 'Built through the U.S. English Access Microscholarship Program.'],
      ['Leadership', 'pro', 2, 'Access Program leadership training and co-founding SAMUFORGE.'],
      ['Teamwork', 'pro', 1, 'Cricket team all-rounder and volunteer with Alkhidmat & NCHD.'],
      ['Pashto', 'lang', 1, 'Native language.', 'native'],
      ['Urdu', 'lang', 1, 'Native language.', 'native'],
      ['English', 'lang', 2, 'Professional working proficiency.', 'pro']
    ];
    let W = 0, H = 0, B = [], drag = null, visible = false, running = false;
    const build = () => {
      W = pg.clientWidth; H = pg.clientHeight;
      const k = clamp(W / 1000, .66, 1);
      pg.innerHTML = '';
      B = SK.map(([name, cat, w, note, sub], i) => {
        const r = (30 + w * 14) * k;
        const el = document.createElement('button');
        el.className = 'bubble'; el.dataset.cat = cat; el.type = 'button';
        el.style.width = el.style.height = r * 2 + 'px';
        const longest = Math.max(...name.split(' ').map(w => w.length));
        el.style.fontSize = clamp(Math.min(r / 3.6, (r * 1.55) / (longest * .62)), 10, 19) + 'px';
        el.innerHTML = name + (sub ? `<small>${sub}</small>` : '');
        el.setAttribute('aria-label', `${name}: ${note}`);
        pg.appendChild(el);
        const b = { el, r, name, note, cat, x: Math.random() * (W - 2 * r) + r, y: -r - i * 40, vx: (Math.random() - .5) * 4, vy: 0 };
        el.addEventListener('pointerdown', e => {
          e.preventDefault(); el.setPointerCapture(e.pointerId);
          drag = { b, ox: e.clientX, oy: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0 };
          el.classList.add('grab'); wake();
        });
        el.addEventListener('pointermove', e => {
          if (!drag || drag.b !== b) return;
          const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly;
          b.x += dx; b.y += dy; b.vx = dx; b.vy = dy;
          drag.lx = e.clientX; drag.ly = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
        });
        const up = () => {
          if (!drag || drag.b !== b) return;
          el.classList.remove('grab');
          if (drag.moved < 6) pick(b);
          drag = null;
        };
        el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(b); } });
        return b;
      });
      if (!motionOn()) settle();
    };
    const pick = b => {
      info.innerHTML = `<b>${b.name}</b> · ${b.note}`;
      b.vy -= 9; b.vx += (Math.random() - .5) * 6; wake();
      b.el.animate([{ scale: 1 }, { scale: 1.18 }, { scale: 1 }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    };
    const settle = () => { for (let i = 0; i < 400; i++) step(); render(); };
    let pm = { x: -999, y: -999 };
    pg.addEventListener('pointermove', e => { const r = pg.getBoundingClientRect(); pm = { x: e.clientX - r.left, y: e.clientY - r.top }; wake(); });
    pg.addEventListener('pointerleave', () => { pm = { x: -999, y: -999 }; });
    const step = () => {
      const g = .35;
      for (const b of B) {
        if (drag && drag.b === b) continue;
        b.vy += g;
        const dx = b.x - pm.x, dy = b.y - pm.y, d = Math.hypot(dx, dy);
        if (!drag && d < b.r + 50 && d > 0) { const f = (b.r + 50 - d) / (b.r + 50) * 1.4; b.vx += dx / d * f; b.vy += dy / d * f; }
        b.vx *= .985; b.vy *= .985;
        b.x += b.vx; b.y += b.vy;
        if (b.x < b.r) { b.x = b.r; b.vx *= -.6; }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -.6; }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy *= -.45; b.vx *= .92; }
        if (b.y < b.r && b.vy < 0 && b.y > -b.r) { b.y = b.r; b.vy *= -.5; }
      }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const a = B[i], c = B[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || .01, min = a.r + c.r + 2;
        if (d < min) {
          const nx = dx / d, ny = dy / d, o = (min - d);
          const fa = drag && drag.b === a ? 0 : (drag && drag.b === c ? 1 : .5), fc = 1 - fa;
          a.x -= nx * o * fa; a.y -= ny * o * fa; c.x += nx * o * fc; c.y += ny * o * fc;
          const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
          if (rv < 0) { const imp = -rv * .8; a.vx -= nx * imp * fa; a.vy -= ny * imp * fa; c.vx += nx * imp * fc; c.vy += ny * imp * fc; }
        }
      }
    };
    const render = () => B.forEach(b => { b.el.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px)`; });
    let idle = 0;
    const loop = () => {
      if (!visible) { running = false; return; }
      step(); render();
      const energy = B.reduce((s, b) => s + Math.abs(b.vx) + Math.abs(b.vy), 0);
      idle = energy < B.length * .5 && !drag ? idle + 1 : 0;
      if (idle > 90) { running = false; return; }
      requestAnimationFrame(loop);
    };
    function wake() { idle = 0; if (!running && visible) { running = true; requestAnimationFrame(loop); } }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }, { threshold: .05 }).observe(pg);
    build();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(pg.clientWidth - W) > 40) { build(); wake(); } }, 200); });

    $$('#legend .chip-btn').forEach(btn => btn.addEventListener('click', () => {
      $$('#legend .chip-btn').forEach(x => x.classList.toggle('active', x === btn));
      const c = btn.dataset.cat;
      B.forEach(b => { b.el.classList.toggle('dim', c !== 'all' && b.cat !== c); if (c === b.cat) { b.vy -= 10; } });
      info.textContent = c === 'all' ? 'Tip: click a bubble to learn more about it.' : `${B.filter(b => b.cat === c).length} skills highlighted.`;
      wake();
    }));
    window.__shakeSkills = () => { B.forEach(b => { b.vy -= 12 + Math.random() * 8; b.vx += (Math.random() - .5) * 16; }); wake(); };
  })();

  /* =========================================================
     CERTIFICATES: filter + viewer with prev/next
     ========================================================= */
  const certs = $$('.cert');
  $$('.filters .chip-btn').forEach(btn => btn.addEventListener('click', () => {
    $$('.filters .chip-btn').forEach(x => x.classList.toggle('active', x === btn));
    const f = btn.dataset.filter;
    certs.forEach(c => {
      const show = f === 'all' || c.dataset.cat === f;
      c.classList.toggle('out', !show);
      if (show && motionOn()) c.animate([{ opacity: 0, transform: 'translateY(20px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
  }));

  const viewer = $('#viewer'), vImg = $('#vImg');
  let vIdx = 0;
  const visibleCerts = () => certs.filter(c => !c.classList.contains('out'));
  function showCert(c) {
    const list = visibleCerts(); vIdx = Math.max(0, list.indexOf(c));
    const title = $('.c-title', c).textContent, org = $('.c-org', c).textContent;
    vImg.classList.add('swap');
    setTimeout(() => {
      vImg.src = c.dataset.img; vImg.alt = title + ' certificate';
      vImg.onload = () => vImg.classList.remove('swap');
    }, 120);
    $('#vTitle').textContent = `${title} — ${org}`;
    $('#vVerify').href = c.dataset.verify; $('#vPdf').href = c.dataset.pdf;
    $('#vCount').textContent = `${vIdx + 1} / ${list.length}`;
  }
  const openCert = c => { showCert(c); openOverlay('viewer'); };
  const stepCert = d => { const l = visibleCerts(); showCert(l[(vIdx + d + l.length) % l.length]); };
  certs.forEach(c => $('.cert-card', c).addEventListener('click', () => openCert(c)));
  $('#vPrev').addEventListener('click', () => stepCert(-1));
  $('#vNext').addEventListener('click', () => stepCert(1));
  (() => { // swipe on touch
    let sx = null;
    vImg.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    vImg.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) stepCert(dx < 0 ? 1 : -1); sx = null; });
  })();

  /* =========================================================
     CONTACT: copy email, composer, vCard
     ========================================================= */
  async function copyEmail(el) {
    try {
      await navigator.clipboard.writeText(EMAIL);
      toast('Email copied. Talk soon!');
      if (el) { const r = el.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, 50); }
    } catch { location.href = 'mailto:' + EMAIL; }
  }
  $$('[data-copy-email]').forEach(b => b.addEventListener('click', () => copyEmail(b)));

  const composer = $('#composer');
  composer.addEventListener('submit', e => {
    e.preventDefault();
    const via = (e.submitter && e.submitter.dataset.via) || 'email';
    const fd = new FormData(composer);
    const topic = fd.get('topic'), name = fd.get('name').trim(), msg = fd.get('msg').trim();
    const body = `Hi Mushhood,\n\n${msg}\n\n— ${name}`;
    if (via === 'wa') window.open(`https://wa.me/${PHONE.slice(1)}?text=${encodeURIComponent(`[${topic}] ${body}`)}`, '_blank', 'noopener');
    else location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`${topic} — from ${name}`)}&body=${encodeURIComponent(body)}`;
    const r = e.submitter ? e.submitter.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    confetti(r.left + r.width / 2, r.top + r.height / 2, 40);
    toast(via === 'wa' ? 'Opening WhatsApp…' : 'Opening your email app…');
  });
  const prefill = topic => {
    const radio = $(`#composer input[value^="${topic}"]`); if (radio) radio.checked = true;
    $('#contact').scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto' });
    setTimeout(() => $('#composer [name=name]').focus({ preventScroll: true }), 700);
  };

  function saveVCard() {
    const v = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Afridi;Muhammad Mushhood;;;', 'FN:Muhammad Mushhood Afridi',
      'TITLE:Computer Science Student · Co-Founder at SAMUFORGE', 'ORG:SAMUFORGE', `EMAIL;TYPE=INTERNET:${EMAIL}`,
      `TEL;TYPE=CELL:${PHONE}`, `URL:${location.origin && location.origin !== 'null' ? location.origin : 'https://mushhoodafridi.tech'}`,
      `URL:${LINKEDIN}`, 'ADR;TYPE=HOME:;;;Peshawar;Khyber Pakhtunkhwa;;Pakistan', 'END:VCARD'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard' }));
    a.download = 'Muhammad-Mushhood-Afridi.vcf'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Contact card downloaded');
  }
  $('#vcard').addEventListener('click', saveVCard);

  async function sharePage() {
    const data = { title: 'Muhammad Mushhood Afridi', text: 'CS student & co-founder of SAMUFORGE', url: location.href.split('#')[0] };
    try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(data.url); toast('Link copied'); } } catch {}
  }

  /* =========================================================
     OVERLAYS
     ========================================================= */
  let openId = null, lastFocus = null;
  function openOverlay(id) {
    if (openId) closeOverlay(true);
    lastFocus = document.activeElement;
    const o = $('#' + id); o.hidden = false; openId = id;
    document.body.style.overflow = 'hidden';
    const f = o.querySelector('input') || o.querySelector('[data-close]'); f && setTimeout(() => f.focus(), 30);
    togglePanel(false); setMenu(false);
  }
  function closeOverlay(silent) {
    if (!openId) return;
    const id = openId; $('#' + id).hidden = true; openId = null;
    document.body.style.overflow = '';
    if (id === 'cricket') game.stop();
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('.overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-close]')) closeOverlay(); }));

  /* =========================================================
     COMMAND PALETTE
     ========================================================= */
  const go = sel => () => { const el = $(sel); el && el.scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto' }); };
  const party = () => {
    root.classList.add('party'); confetti(innerWidth / 2, innerHeight / 3, 120, 1.6);
    toast('Party mode! (6 seconds of glory)'); setTimeout(() => root.classList.remove('party'), 6000);
  };
  const COMMANDS = [
    ...[['About', '#about', '1'], ['Education', '#education', '2'], ['Experience', '#experience', '3'], ['Skills', '#skills', '4'], ['Certificates', '#certifications', '5'], ['Contact', '#contact', '6'], ['Top of page', '#top', '']]
      .map(([l, s, k]) => ({ g: 'Go to', l, ic: '→', k, run: go(s) })),
    { g: 'Actions', l: 'Copy email address', ic: '@', run: () => copyEmail() },
    { g: 'Actions', l: 'Download CV (PDF)', ic: '↓', run: () => window.open(CV, '_blank', 'noopener') },
    { g: 'Actions', l: 'Write a message (internship)', ic: '✎', run: () => prefill('Internship') },
    { g: 'Actions', l: 'Start a project with SAMUFORGE', ic: '◆', run: () => prefill('Project') },
    { g: 'Actions', l: 'Open LinkedIn', ic: 'in', run: () => window.open(LINKEDIN, '_blank', 'noopener') },
    { g: 'Actions', l: 'Message on WhatsApp', ic: 'wa', run: () => window.open(`https://wa.me/${PHONE.slice(1)}`, '_blank', 'noopener') },
    { g: 'Actions', l: 'Save contact card (vCard)', ic: '⤓', run: saveVCard },
    { g: 'Actions', l: 'Share this page', ic: '⇪', run: sharePage },
    { g: 'Actions', l: 'Print as résumé', ic: '⎙', run: () => setTimeout(print, 200) },
    { g: 'Actions', l: 'Visit samuforge.com', ic: '↗', run: () => window.open('https://samuforge.com', '_blank', 'noopener') },
    ...THEMES.map(t => ({ g: 'Theme', l: `Theme: ${t.name}`, ic: '●', color: t.a, run: () => setTheme(t.id, true) })),
    { g: 'Theme', l: 'Surprise me (random colour)', ic: '✦', k: 'T', run: randomTheme },
    { g: 'Theme', l: 'Toggle motion & particles', ic: '≈', run: () => setFx(root.classList.contains('fx-off')) },
    ...certs.map(c => ({ g: 'Certificates', l: 'View: ' + $('.c-title', c).textContent, ic: '✓', run: () => { $('.filters .chip-btn').click(); openCert(c); } })),
    { g: 'Fun', l: 'Open terminal', ic: '>_', k: '`', run: () => openTerminal() },
    { g: 'Fun', l: 'Play cricket mini-game', ic: '🏏', run: () => game.open() },
    { g: 'Fun', l: 'Shake the skill bubbles', ic: '⚡', run: () => { go('#skills')(); setTimeout(() => window.__shakeSkills(), 700); } },
    { g: 'Fun', l: 'Party mode', ic: '★', run: party }
  ];
  const palInput = $('#palInput'), palList = $('#palList');
  let palItems = [], palSel = 0;
  const fuzzy = (q, s) => {
    q = q.toLowerCase(); s = s.toLowerCase();
    if (s.includes(q)) return 100 - s.indexOf(q);
    let i = 0, score = 0;
    for (const c of s) if (c === q[i]) { i++; score++; }
    return i === q.length ? score : -1;
  };
  function renderPalette() {
    const q = palInput.value.trim();
    palItems = q ? COMMANDS.map(c => [c, fuzzy(q, c.l + ' ' + c.g)]).filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1]).map(x => x[0]) : COMMANDS;
    palSel = clamp(palSel, 0, Math.max(0, palItems.length - 1));
    let html = '', g = null;
    palItems.forEach((c, i) => {
      if (!q && c.g !== g) { g = c.g; html += `<li class="pal-group" role="presentation">${g}</li>`; }
      html += `<li class="pal-item${i === palSel ? ' sel' : ''}" role="option" data-i="${i}" aria-selected="${i === palSel}"><span class="ic"${c.color ? ` style="color:${c.color}"` : ''}>${c.ic}</span><span class="lbl">${c.l}</span>${c.k ? `<kbd>${c.k}</kbd>` : `<span class="hint">${q ? c.g : ''}</span>`}</li>`;
    });
    palList.innerHTML = html || `<li class="pal-empty mono">No match. Try “theme”, “cv” or “cricket”.</li>`;
    const sel = $('.pal-item.sel', palList); sel && sel.scrollIntoView({ block: 'nearest' });
  }
  const openPalette = () => { palInput.value = ''; palSel = 0; renderPalette(); openOverlay('palette'); };
  const runPal = i => { const c = palItems[i]; if (!c) return; closeOverlay(true); c.run(); };
  palInput.addEventListener('input', () => { palSel = 0; renderPalette(); });
  palInput.addEventListener('keydown', e => {
    if (!palItems.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); palSel = (palSel + 1) % palItems.length; renderPalette(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel - 1 + palItems.length) % palItems.length; renderPalette(); }
    else if (e.key === 'Enter') { e.preventDefault(); runPal(palSel); }
  });
  palList.addEventListener('click', e => { const it = e.target.closest('.pal-item'); if (it) runPal(+it.dataset.i); });
  palList.addEventListener('pointermove', e => { const it = e.target.closest('.pal-item'); if (it && +it.dataset.i !== palSel) { palSel = +it.dataset.i; $$('.pal-item', palList).forEach(x => x.classList.toggle('sel', x === it)); } });
  $('#openPalette').addEventListener('click', openPalette);
  $$('[data-palette]').forEach(b => b.addEventListener('click', openPalette));

  /* =========================================================
     TERMINAL
     ========================================================= */
  const tBody = $('#termBody'), tInput = $('#termInput');
  const hist = []; let hIdx = 0, termBooted = false;
  const out = (html, cls = '') => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; tBody.appendChild(d); tBody.scrollTop = tBody.scrollHeight; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FILES = {
    'about.txt': 'First-year BSCS student at IMSciences Peshawar. Co-founder of SAMUFORGE.\nAccess alumnus (U.S. Dept. of State). Volunteer: Alkhidmat Foundation, NCHD.\nAll-rounder on the cricket field.',
    'education.md': '<span class="acc">2026–2030</span>  BS Computer Science · IMSciences\n<span class="acc">2025–2026</span>  English Access Microscholarship · U.S. Dept. of State\n<span class="acc">2024–2026</span>  FSc Pre-Medical · GHSS Sama Badaber\n<span class="acc">2022–2024</span>  Matric Science · GHS Said Azam Killi',
    'experience.md': '<span class="acc">now</span>        Co-Founder · SAMUFORGE (apps, web, e-commerce, data)\n<span class="acc">now</span>        Volunteer · Alkhidmat Foundation\n<span class="acc">now</span>        Volunteer · NCHD\n<span class="acc">2025–2026</span>  Access Scholar\n<span class="acc">2024–2026</span>  All-rounder · school cricket team',
    'skills.json': '{\n  <span class="acc2">"programming"</span>: ["Python", "C", "C++ (learning)", "Scratch", "Linux"],\n  <span class="acc2">"web"</span>: ["WordPress", "Shopify", "HTML", "MS Office (learning)"],\n  <span class="acc2">"professional"</span>: ["Problem solving", "Communication", "Leadership", "Teamwork"],\n  <span class="acc2">"spoken"</span>: ["Pashto", "Urdu", "English"]\n}',
    'certs.log': certs.map(c => `<span class="acc">${$('.c-date', c).textContent}</span>  ${$('.c-title', c).textContent} <span class="muted">· ${$('.c-org', c).textContent}</span>`).join('\n'),
    'contact.vcf': `email     <a href="mailto:${EMAIL}">${EMAIL}</a>\nphone     <a href="tel:${PHONE}">+92 314 8164718</a>\nlinkedin  <a href="${LINKEDIN}" target="_blank" rel="noopener">muhammad-mushhood-afridi</a>\nwhere     Peshawar, Pakistan`,
    'cv.pdf': null
  };
  const CMDS = {
    help: () => out(`<span class="acc">Available commands</span>
  whoami, neofetch       who is this guy?
  ls, cat &lt;file&gt;          browse his files
  education, experience  timelines
  skills, certs          what he knows, with proof
  contact, email         copy email / show contacts
  hire                   start an internship message
  cv, linkedin           open documents
  theme [name|list]      change colours (try: theme sunset)
  goto &lt;section&gt;         scroll the page
  cricket                play a quick over
  party, date, echo, history, clear, exit
<span class="muted">Tip: Tab completes, ↑/↓ browse history.</span>`),
    whoami: () => out('Muhammad Mushhood Afridi: CS student, co-founder, volunteer, all-rounder.'),
    neofetch: () => out(`<span class="acc"> __  __    _    </span>   <span class="acc">guest</span>@<span class="acc">mushhood</span>
<span class="acc">|  \\/  |  / \\   </span>   -----------------
<span class="acc">| |\\/| | / _ \\  </span>   <span class="acc2">OS</span>: Peshawar, KP, Pakistan
<span class="acc">| |  | |/ ___ \\ </span>   <span class="acc2">Uni</span>: IMSciences · BSCS (2026–30)
<span class="acc">|_|  |_/_/   \\_\\</span>   <span class="acc2">Role</span>: Co-Founder @ SAMUFORGE
<span class="acc">                </span>   <span class="acc2">Langs</span>: Python, C, C++
<span class="acc">                </span>   <span class="acc2">Spoken</span>: Pashto, Urdu, English
<span class="acc">                </span>   <span class="acc2">Certs</span>: 6 verified
<span class="acc">                </span>   <span class="acc2">Theme</span>: ${root.dataset.theme}`),
    ls: () => out(Object.keys(FILES).map(f => `<span class="${f.endsWith('.pdf') ? 'acc2' : 'acc'}">${f}</span>`).join('   ')),
    cat: a => {
      const f = a[0];
      if (!f) return out('usage: cat &lt;file&gt;', 'err');
      if (!(f in FILES)) return out(`cat: ${esc(f)}: No such file. Try <span class="acc">ls</span>`, 'err');
      if (f === 'cv.pdf') { window.open(CV, '_blank', 'noopener'); return out('Binary file. Opening it in a new tab instead…'); }
      out(FILES[f]);
    },
    about: () => CMDS.cat(['about.txt']), education: () => CMDS.cat(['education.md']), experience: () => CMDS.cat(['experience.md']),
    skills: () => CMDS.cat(['skills.json']), certs: () => { CMDS.cat(['certs.log']); out('<span class="muted">All verifiable on Coursera. Run “goto certifications” to see them.</span>'); },
    contact: () => CMDS.cat(['contact.vcf']),
    email: () => { copyEmail(); out(`Copied <span class="acc">${EMAIL}</span> to clipboard.`); },
    cv: () => { window.open(CV, '_blank', 'noopener'); out('Opening CV…'); },
    linkedin: () => { window.open(LINKEDIN, '_blank', 'noopener'); out('Opening LinkedIn…'); },
    hire: () => { out('<span class="acc">Excellent decision.</span> Opening the message composer…'); setTimeout(() => { closeOverlay(true); prefill('Internship'); }, 700); },
    theme: a => {
      const n = (a[0] || '').toLowerCase();
      if (!n || n === 'list') return out('themes: ' + THEMES.map(t => `<span class="acc">${t.id}</span>`).join(', ') + ', <span class="acc">random</span>');
      if (n === 'random') { randomTheme(); return out('Rolled the dice.'); }
      const t = THEMES.find(t => t.id === n || t.name.toLowerCase() === n);
      if (!t) return out(`theme: unknown “${esc(n)}”. Try <span class="acc">theme list</span>`, 'err');
      setTheme(t.id, true); out(`Theme set to <span class="acc">${t.name}</span>.`);
    },
    goto: a => {
      const map = { about: '#about', education: '#education', experience: '#experience', skills: '#skills', certifications: '#certifications', certs: '#certifications', contact: '#contact', top: '#top' };
      const s = map[(a[0] || '').toLowerCase()];
      if (!s) return out('usage: goto about|education|experience|skills|certifications|contact|top', 'err');
      closeOverlay(true); go(s)();
    },
    cricket: () => { closeOverlay(true); game.open(); },
    party: () => { closeOverlay(true); party(); },
    date: () => out(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', dateStyle: 'full', timeStyle: 'short' }).format(new Date()) + ' (Peshawar)'),
    echo: a => out(esc(a.join(' '))),
    history: () => out(hist.map((h, i) => `${String(i + 1).padStart(3)}  ${esc(h)}`).join('\n') || '(empty)'),
    clear: () => { tBody.innerHTML = ''; },
    exit: () => closeOverlay(),
    sudo: () => out('Nice try. You don\'t need root here — you can just <span class="acc">hire</span> me.', 'err'),
    rm: () => out('rm: permission denied. This portfolio is protected by good vibes.', 'err'),
    pwd: () => out('/home/guest/mushhood'),
    hello: () => out('ستړي مه شې! 👋 (that\'s Pashto)'),
    coffee: () => out('☕ Error 418: I\'m a teapot. Chai only in Peshawar.'),
    matrix: () => { setTheme('terminal', true); out('<span class="acc">Wake up, guest…</span>'); }
  };
  CMDS.hi = CMDS.hello; CMDS.man = CMDS.help; CMDS['?'] = CMDS.help; CMDS.cd = a => CMDS.goto(a);
  function runCmd(line) {
    out(esc(line), 'cmd');
    if (!line.trim()) return;
    hist.push(line); hIdx = hist.length;
    const [c, ...a] = line.trim().split(/\s+/);
    const fn = CMDS[c.toLowerCase()];
    fn ? fn(a) : out(`command not found: ${esc(c)}. Type <span class="acc">help</span>.`, 'err');
  }
  function openTerminal() {
    openOverlay('terminal');
    if (!termBooted) {
      termBooted = true;
      out(`<span class="acc">mushhood-os 1.0</span> <span class="muted">(${new Date().toDateString()})</span>\nWelcome, guest. Type <span class="acc">help</span> to see what you can do, or try <span class="acc">neofetch</span>.\n`);
    }
  }
  $('#termForm').addEventListener('submit', e => { e.preventDefault(); const v = tInput.value; tInput.value = ''; runCmd(v); });
  tInput.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) tInput.value = hist[--hIdx]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.min(hist.length, hIdx + 1); tInput.value = hist[hIdx] || ''; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const parts = tInput.value.split(' ');
      const pool = parts.length > 1 ? (parts[0] === 'theme' ? THEMES.map(t => t.id) : Object.keys(FILES)) : Object.keys(CMDS);
      const m = pool.filter(x => x.startsWith(parts[parts.length - 1]));
      if (m.length === 1) { parts[parts.length - 1] = m[0]; tInput.value = parts.join(' ') + ' '; }
      else if (m.length > 1) out(m.join('   '), 'muted');
    } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); CMDS.clear(); }
  });
  $('.term').addEventListener('click', e => { if (!e.target.closest('a, button')) tInput.focus(); });
  $('#openTerm').addEventListener('click', openTerminal);

  /* =========================================================
     CRICKET MINI-GAME
     ========================================================= */
  const game = (() => {
    const cv = $('#gameCanvas'), ctx = cv.getContext('2d'), W = 760, H = 380, GROUND = 318;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const STUMP_X = 78, BAT_X = 112, RELEASE_X = 668, IDEAL_X = 128;
    let s, raf, last;
    let best = +store.get('ma-cricket', 0);
    const ui = { runs: $('#gRuns'), wk: $('#gWkts'), best: $('#gBest'), help: $('#gameHelp') };
    const bestCard = $('#bestCard');
    const syncBest = () => { ui.best.textContent = best; bestCard.textContent = `Mini-game · best: ${best} run${best === 1 ? '' : 's'}`; };
    syncBest();
    const reset = () => { s = { runs: 0, wk: 0, balls: 0, speed: 1500, phase: 'ready', t: 0, ball: null, swing: -1, msg: 'Get ready…', msgT: 0, stumps: 0, flying: null, swung: false }; nextBall(); };
    function nextBall() {
      s.phase = 'ready'; s.t = 0; s.swing = -1; s.swung = false; s.flying = null; s.stumps = 0;
      s.ball = { bounce: 280 + Math.random() * 120, dur: s.speed * (.9 + Math.random() * .25) };
      ui.runs.textContent = s.runs; ui.wk.textContent = s.wk;
    }
    const ballPos = t => {
      const b = s.ball, x = lerp(RELEASE_X, STUMP_X - 10, t), tb = (RELEASE_X - b.bounce) / (RELEASE_X - STUMP_X + 10);
      let y;
      if (t < tb) y = 168 + (GROUND - 168) * Math.pow(t / tb, 1.5);
      else { const u = (t - tb) / (1 - tb); y = GROUND - 78 * Math.sin(Math.min(u, 1) * Math.PI / 2); }
      return { x, y };
    };
    function swing() {
      if (s.phase === 'over') { reset(); return; }
      if (s.phase !== 'bowling' || s.swung) return;
      s.swung = true; s.swing = 0;
      const p = ballPos(Math.min(s.t / s.ball.dur, 1)), x = p.x;
      if (x > 220) { flash('Too early!'); return; }
      if (x < 92) { flash('Too late!'); return; }
      const err = Math.abs(x - IDEAL_X);
      const runs = err < 12 ? 6 : err < 26 ? 4 : err < 44 ? 2 : 1;
      s.runs += runs; s.balls++;
      s.phase = 'hit'; s.t = 0;
      s.flying = { x: p.x, y: p.y, vx: 5 + runs * 1.6, vy: -(2.5 + runs * 1.25), runs };
      flash(runs === 6 ? 'SIX!' : runs === 4 ? 'FOUR!' : runs + (runs === 1 ? ' run' : ' runs'));
      if (runs === 6) { const r = cv.getBoundingClientRect(); confetti(r.left + r.width * .5, r.top + r.height * .3, 60); }
      s.speed = Math.max(620, s.speed * .95);
    }
    const flash = m => { s.msg = m; s.msgT = 0; };
    function update(dt) {
      s.t += dt; s.msgT += dt;
      if (s.swing >= 0) { s.swing += dt / 220; if (s.swing > 2) s.swing = -1; }
      if (s.phase === 'ready' && s.t > 900) { s.phase = 'bowling'; s.t = 0; s.msg = ''; }
      else if (s.phase === 'bowling') {
        const p = s.t / s.ball.dur;
        if (ballPos(Math.min(p, 1)).x <= STUMP_X + 4) {
          s.wk++; s.balls++; s.phase = 'out'; s.t = 0; s.stumps = 0.001;
          flash(s.wk >= 3 ? 'BOWLED! All out.' : 'BOWLED!');
          s.speed = Math.max(620, s.speed * .97);
        }
      } else if (s.phase === 'hit') {
        const f = s.flying; f.x += f.vx * dt / 16; f.y += f.vy * dt / 16; f.vy += .12 * dt / 16;
        if (f.y > GROUND) { f.y = GROUND; f.vy *= -.4; f.vx *= .7; }
        if (s.t > 1300) nextBall();
      } else if (s.phase === 'out') {
        s.stumps = Math.min(1, s.stumps + dt / 400);
        if (s.t > 1400) {
          if (s.wk >= 3) {
            s.phase = 'over';
            if (s.runs > best) { best = s.runs; store.set('ma-cricket', best); flash(`New best: ${best}! Click to play again`); syncBest(); confetti(innerWidth / 2, innerHeight / 2, 80); }
            else flash(`All out for ${s.runs}. Click to play again`);
          } else nextBall();
        }
      }
      ui.runs.textContent = s.runs; ui.wk.textContent = s.wk;
    }
    const c = (k, a = 1) => rgba(k, a);
    function stickman(x, y, mirror, armAngle) {
      ctx.strokeStyle = c('fg'); ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y - 112, 13, 0, 6.283); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 98); ctx.lineTo(x, y - 48);
      ctx.moveTo(x, y - 48); ctx.lineTo(x - 14 * mirror, y); ctx.moveTo(x, y - 48); ctx.lineTo(x + 12 * mirror, y);
      ctx.stroke();
      if (armAngle !== undefined) {
        ctx.beginPath(); ctx.moveTo(x, y - 88);
        ctx.lineTo(x + Math.cos(armAngle) * 40 * mirror, y - 88 + Math.sin(armAngle) * 40); ctx.stroke();
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, c('bg2')); sky.addColorStop(1, c('accent', .12));
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      // crowd dots
      ctx.fillStyle = c('fg', .06);
      for (let i = 0; i < 70; i++) { ctx.beginPath(); ctx.arc((i * 53) % W, 40 + (i * 37) % 90, 4, 0, 6.283); ctx.fill(); }
      // ground + pitch
      ctx.fillStyle = c('accent', .15); ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = c('fg', .08); ctx.fillRect(STUMP_X - 30, GROUND - 2, RELEASE_X - STUMP_X + 60, 14);
      ctx.strokeStyle = c('fg', .5); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(BAT_X + 30, GROUND - 2); ctx.lineTo(BAT_X + 30, GROUND + 12); ctx.stroke();
      // hit zone hint
      ctx.fillStyle = c('accent2', .08); ctx.fillRect(IDEAL_X - 26, GROUND - 150, 52, 150);
      // stumps
      ctx.save(); ctx.strokeStyle = c('fg', .9); ctx.lineWidth = 4;
      [-8, 0, 8].forEach((o, i) => {
        ctx.save(); ctx.translate(STUMP_X + o, GROUND);
        if (s.stumps) ctx.rotate(-(i - 1 + .4) * s.stumps * 1.1);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -62); ctx.stroke(); ctx.restore();
      });
      ctx.fillStyle = c('accent2');
      if (!s.stumps) ctx.fillRect(STUMP_X - 11, GROUND - 66, 22, 4);
      else { ctx.fillRect(STUMP_X - 11 - s.stumps * 30, GROUND - 66 - s.stumps * 60, 10, 4); ctx.fillRect(STUMP_X + s.stumps * 40, GROUND - 66 - s.stumps * 50, 10, 4); }
      ctx.restore();
      // batsman + bat
      stickman(BAT_X - 8, GROUND, 1);
      const sw = s.swing < 0 ? 0 : s.swing < 1 ? s.swing : 2 - s.swing;
      const ang = lerp(-.35, 1.9, Math.sin(sw * Math.PI / 2));
      ctx.save(); ctx.translate(BAT_X, GROUND - 82); ctx.rotate(-ang);
      ctx.fillStyle = c('accent'); ctx.fillRect(-4, 0, 10, 16);
      ctx.fillStyle = c('fg'); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-6, 14, 14, 58, 5) : ctx.rect(-6, 14, 14, 58); ctx.fill();
      ctx.restore();
      // bowler
      const bowlArm = s.phase === 'ready' ? -1.2 - (s.t / 900) * 3.5 : -1.2;
      stickman(RELEASE_X + 22, GROUND, -1, bowlArm);
      // ball
      let bp = null;
      if (s.phase === 'bowling' || s.phase === 'out') bp = ballPos(Math.min(s.t / s.ball.dur, 1) || (s.phase === 'out' ? 1 : 0));
      if (s.phase === 'out') bp = ballPos(1);
      if (s.phase === 'hit') bp = s.flying;
      if (bp && bp.x < W + 20) {
        ctx.fillStyle = c('fg', .15); ctx.beginPath(); ctx.ellipse(bp.x, GROUND + 5, 8, 3, 0, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#e0412b'; ctx.beginPath(); ctx.arc(bp.x, bp.y, 7, 0, 6.283); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(bp.x, bp.y, 5, -.6, .6); ctx.stroke();
      }
      // scoreboard
      ctx.fillStyle = c('fg', .6); ctx.font = '500 13px "JetBrains Mono", monospace'; ctx.textAlign = 'left';
      ctx.fillText(`Over ${Math.floor(s.balls / 6)}.${s.balls % 6}`, 18, 28);
      // message
      if (s.msg) {
        const pop = Math.min(1, s.msgT / 180);
        ctx.save(); ctx.translate(W / 2, 150); ctx.scale(.6 + .4 * pop, .6 + .4 * pop);
        ctx.textAlign = 'center'; ctx.fillStyle = c('accent'); ctx.font = `700 ${s.msg.length > 14 ? 28 : 54}px "Space Grotesk", sans-serif`;
        ctx.fillText(s.msg, 0, 0); ctx.restore();
      }
    }
    const loop = t => { const dt = Math.min(48, t - (last || t)); last = t; update(dt); draw(); raf = requestAnimationFrame(loop); };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); swing(); });
    addEventListener('keydown', e => { if (openId === 'cricket' && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); swing(); } });
    return {
      open() { readColors(); reset(); openOverlay('cricket'); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); },
      stop() { cancelAnimationFrame(raf); }
    };
  })();
  $('#cricketCard').addEventListener('click', () => game.open());

  /* =========================================================
     KEYBOARD: shortcuts + Konami code
     ========================================================= */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kPos = 0;
  addEventListener('keydown', e => {
    const k = e.key;
    kPos = k.toLowerCase() === KONAMI[kPos].toLowerCase() ? kPos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (kPos === KONAMI.length) { kPos = 0; party(); }

    if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === 'k') { e.preventDefault(); openId === 'palette' ? closeOverlay() : openPalette(); return; }
    if (k === 'Escape') { if (openId) closeOverlay(); togglePanel(false); setMenu(false); return; }
    if (openId === 'viewer') { if (k === 'ArrowLeft') stepCert(-1); if (k === 'ArrowRight') stepCert(1); return; }
    if (openId || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (k === '/' || k === '?') { e.preventDefault(); openPalette(); }
    else if (k === '`' || k === '~') { e.preventDefault(); openTerminal(); }
    else if (k === 't' || k === 'T') cycleTheme(e.shiftKey ? -1 : 1);
    else if (/^[1-6]$/.test(k)) go(sections[+k - 1] ? '#' + sections[+k - 1].id : '#top')();
  });

  /* Console greeting for the curious */
  console.log('%cHey, curious developer 👋', 'font:700 16px sans-serif;color:#8b7bff');
  console.log('Press ` on the page for a terminal, or Ctrl/⌘+K for commands. Say hi: ' + EMAIL);
})();
