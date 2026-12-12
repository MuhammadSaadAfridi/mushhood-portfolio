/* Muhammad Mushhood Afridi — Portfolio interactions */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;

  $('#year').textContent = new Date().getFullYear();

  /* Live Peshawar clock (PKT, UTC+5) */
  const clock = $('#clock');
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' }).format(new Date());
  };
  tick(); setInterval(tick, 15000);

  /* Theme: system preference first, then the saved choice */
  if (!root.dataset.theme) root.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  $('#theme').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  });

  /* Mobile menu */
  const menu = $('#menu'), nav = $('#nav');
  const setMenu = open => { menu.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  $$('#nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* Scroll: progress bar, header border, active nav link */
  const header = $('.header'), bar = $('.progress');
  const links = $$('#nav a'), sections = links.map(a => $(a.getAttribute('href')));
  const onScroll = () => {
    const y = scrollY, max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    header.classList.toggle('scrolled', y > 8);
    let idx = -1;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) idx = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === idx));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Reveal on scroll + number count-up */
  const countUp = el => {
    const end = +el.dataset.count, t0 = performance.now();
    const step = t => {
      const p = Math.min((t - t0) / 1200, 1);
      el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3)))).padStart(2, '0');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    io.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => {
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.transitionDelay = Math.min(sib.indexOf(el), 5) * 70 + 'ms';
    io.observe(el);
  });

  /* Certificates: floating hover preview + click to open viewer */
  const peek = $('#peek'), peekImg = $('img', peek);
  let px = 0, py = 0, tx = 0, ty = 0, raf;
  const follow = () => {
    px += (tx - px) * 0.18; py += (ty - py) * 0.18;
    peek.style.left = px + 'px'; peek.style.top = py + 'px';
    raf = requestAnimationFrame(follow);
  };
  $$('.cert').forEach(c => {
    if (finePointer) {
      c.addEventListener('mouseenter', e => {
        peekImg.src = c.dataset.img; px = tx = e.clientX + 190; py = ty = e.clientY;
        peek.classList.add('show'); cancelAnimationFrame(raf); follow();
      });
      c.addEventListener('mousemove', e => { tx = Math.min(e.clientX + 190, innerWidth - 180); ty = e.clientY; });
      c.addEventListener('mouseleave', () => { peek.classList.remove('show'); cancelAnimationFrame(raf); });
    }
    c.tabIndex = 0;
    c.setAttribute('role', 'button');
    c.addEventListener('click', () => openViewer(c));
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(c); } });
  });

  const viewer = $('#viewer');
  let lastFocus;
  function openViewer(c) {
    lastFocus = c;
    peek.classList.remove('show');
    $('#vImg').src = c.dataset.img;
    $('#vImg').alt = $('.c-title', c).textContent + ' certificate';
    $('#vTitle').textContent = $('.c-title', c).textContent + ' — ' + $('.c-org', c).textContent;
    $('#vVerify').href = c.dataset.verify;
    $('#vPdf').href = c.dataset.pdf;
    viewer.classList.add('open'); viewer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('[data-close]', viewer).focus();
  }
  function closeViewer() {
    if (!viewer.classList.contains('open')) return;
    viewer.classList.remove('open'); viewer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  }
  viewer.addEventListener('click', e => { if (e.target === viewer || e.target.closest('[data-close]')) closeViewer(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeViewer(); setMenu(false); } });

  /* Copy email */
  const toast = $('#toast'); let tt;
  const notify = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2000); };
  $('#email').addEventListener('click', async e => {
    const addr = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(addr); notify('Email copied'); }
    catch { location.href = 'mailto:' + addr; }
  });
})();
