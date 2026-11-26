/* WAWZN — ultra-light: nav state, mini showreel, service details. No libraries. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = 'https://wa.me/971565919456';

  const nav = $('.nav');
  let ticking = false;
  const setNav = () => { nav.classList.toggle('scrolled', scrollY > 10); ticking = false; };
  setNav();
  addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(setNav); }, { passive: true });

  /* phone menu */
  const menuBtn = $('.menu-btn');
  if (menuBtn) {
    const setMenu = on => { nav.classList.toggle('open', on); menuBtn.setAttribute('aria-expanded', on); menuBtn.textContent = on ? 'Close' : 'Menu'; };
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    $$('.nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  }

  /* mini showreel (home): swaps every 3.2s, only while visible */
  const shots = $$('.mr-shot'), cap = $('.mr-cap'), segs = $$('.mr-bar i');
  let shot = 0, timer = 0;
  const show = i => {
    shots.forEach((s, k) => { s.classList.toggle('was', s.classList.contains('on') && k !== i); s.classList.toggle('on', k === i); });
    segs.forEach((g, k) => { g.classList.toggle('done', k < i); g.classList.remove('run'); });
    void document.body.offsetWidth; segs[i]?.classList.add('run');
    if (cap) cap.textContent = shots[i].dataset.cap;
  };
  const start = () => { clearInterval(timer); timer = setInterval(() => { shot = (shot + 1) % shots.length; show(shot); }, 3200); };
  if (shots.length) {
    show(0);
    if (!reduced) new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); else clearInterval(timer); }).observe($('.mini-reel'));
  }

  /* service details (services page) */
  const dlg = $('.details');
  if (dlg) {
    const INCLUDES = {
      software: ['Discovery and requirements', 'UI / UX design', 'Development and testing', 'Launch, hosting and training'],
      ai: ['Mapping your current process', 'AI and automation setup', 'Connected to WhatsApp, CRM and email', 'Human approval and monitoring'],
      marketing: ['Strategy and audit', 'Creative and content', 'Campaign setup and tracking', 'Monthly reporting'],
      data: ['Review of your current systems', 'Setup and migration', 'Security and backups', 'Ongoing support'],
    };
    const ctaBtn = $('.dt-cta');
    const open = card => {
      const d = JSON.parse(card.dataset.svc);
      const stage = $('.dt-stage'); stage.style.setProperty('--c', d.c); stage.style.setProperty('--x', d.x);
      $('.dt-scene').innerHTML = card.querySelector('.sc').outerHTML;
      $('.dt-group').textContent = d.g; $('#dt-title').textContent = d.t; $('.dt-line').textContent = d.l;
      $('.dt-p').textContent = d.p; $('.dt-r').textContent = d.r;
      $('.dt-inc').innerHTML = (INCLUDES[d.key] || []).map(x => `<li>${x}</li>`).join('');
      ctaBtn.href = '/contact?service=' + encodeURIComponent(d.t);
      const more = $('.dt-more'); if (more) { more.hidden = !card.dataset.page; if (card.dataset.page) more.href = card.dataset.page; }
      dlg.showModal();
    };
    document.addEventListener('click', e => { const card = e.target.closest('.svc[data-svc]'); if (card) open(card); });
    document.addEventListener('keydown', e => {
      const card = e.target.closest?.('.svc[data-svc]');
      if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(card); }
    });
    $('.dt-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  /* contact page: remember which service the visitor asked about */
  const chosen = $('.chosen');
  const svc = new URLSearchParams(location.search).get('service');
  if (chosen && svc) {
    const name = svc.slice(0, 80);
    chosen.textContent = `You asked about ${name}.`;
    const msg = encodeURIComponent(`Hi Wawzn, I'm interested in ${name}.`);
    $$('.contact a[href^="' + WA + '"]').forEach(a => { a.href = `${WA}?text=${msg}`; });
    $$('.contact a[href^="mailto:"]').forEach(a => { a.href = a.href.split('?')[0] + `?subject=${encodeURIComponent('Enquiry: ' + name)}`; });
  }
  /* contact calendar: highlight today */
  const today = (new Date().getDay() + 6) % 7;
  $$('.cal-days [data-d]').forEach(d => d.classList.toggle('today', +d.dataset.d === today));
  /* service thumbnails play like videos while on screen */
  const cards = $$('.svc');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('inview', e.isIntersecting)), { rootMargin: '80px' });
    cards.forEach(c => io.observe(c));
  } else cards.forEach(c => c.classList.add('inview'));
})();

/* Logo intro: W draws, robot head drops, antennas wiggle, eyes blink, name slides in. Once per visit. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem('wawzn-intro') === '1'; sessionStorage.setItem('wawzn-intro', '1'); } catch (e) {}
  const home = location.pathname === '/' || /\/index(\.html)?$/.test(location.pathname);
  if (reduced || seen || !home) return;   // home page only, so inner pages open instantly
  const R = '#ec1c14', INK = '#0f0f10';
  const el = document.createElement('div');
  el.className = 'intro'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="in-stage">
    <svg class="in-logo" viewBox="0 0 48 64">
      <path class="in-w" pathLength="1" d="M18 31.5V58.5L28 43.5L38 58.5V22" fill="none" stroke="${R}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="in-head"><g class="in-ant">
        <path d="M19.5 14.5C20 9 22 5 26.5 2.5" fill="none" stroke="${R}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M12.5 16L8.5 9.5" fill="none" stroke="${R}" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="8" cy="8.5" r="2.6" fill="${R}"/><circle cx="27" cy="2.6" r="2.6" fill="${R}"/></g>
        <g transform="rotate(-9 17.5 23)"><rect x="2.6" y="20" width="3.6" height="9" rx="1.8" fill="${R}"/><rect x="4.6" y="12.5" width="26" height="21.5" rx="6.5" fill="${R}"/><rect x="8.4" y="17" width="18.4" height="11" rx="5.5" fill="${INK}"/>
        <rect class="in-eye" x="12" y="19.6" width="3.4" height="5.6" rx="1.7" fill="#fff"/><rect class="in-eye" x="19.8" y="19.6" width="3.4" height="5.6" rx="1.7" fill="#fff"/></g>
      </g>
    </svg>
    <p class="in-name">${'WAWZN'.split('').map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</p>
    <p class="in-tag">Work, automated</p>
  </div>`;
  document.documentElement.classList.add('intro-on');
  document.body.prepend(el);
  const done = () => { el.classList.add('out'); document.documentElement.classList.remove('intro-on'); setTimeout(() => el.remove(), 600); };
  const t = setTimeout(done, 1500);
  el.addEventListener('click', () => { clearTimeout(t); done(); });
})();

/* Scroll feel */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const root = document.documentElement; root.classList.add('sf');
  const sel = 'main h1, main h2, main .kicker, main .sec-sub, main .sub, main .about-lead, main .doc-lead, main .cta, .svc, .pillars li, .beliefs li, .faq details, .ba li, .stair-desc li, .guide-grid li, .doc-list li, .doc-steps li, .legend li, .maze, .team-poster, .cal, .who, .chips li, .group-head, .connect-copy > p:not(.kicker)';
  const els = [...document.querySelectorAll(sel)].filter(el => !el.closest('.hero, .intro, .details'));
  const groups = new Map();
  els.forEach(el => {
    el.classList.add('rv');
    const k = el.parentElement; const i = groups.get(k) || 0; groups.set(k, i + 1);
    el.style.setProperty('--d', Math.min(i, 6) * 0.07 + 's');
  });
  const tapes = [...document.querySelectorAll('.taped li')];
  tapes.forEach((li, i) => li.querySelector('.tape')?.style.setProperty('--d', (i * 0.12) + 's'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  [...els, ...tapes].forEach(el => io.observe(el));
  /* slight parallax on the posters */
  const px = [...document.querySelectorAll('.poster, .team-poster, .maze, .cal')];
  px.forEach(el => el.classList.add('px'));
  const line = document.createElement('i'); line.className = 'readline'; line.setAttribute('aria-hidden', 'true'); document.body.append(line);
  let ticking = false;
  const tick = () => {
    const h = root.scrollHeight - innerHeight; line.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    px.forEach(el => { const r = el.getBoundingClientRect(); const c = r.top + r.height / 2 - innerHeight / 2; el.style.translate = `0 ${(-c * 0.05).toFixed(1)}px`; });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
  addEventListener('resize', tick); tick();
})();

/* Automation console: example run, loops while visible */
(() => {
  const box = document.querySelector('.console'); if (!box) return;
  const log = box.querySelector('.cn-log'), nodes = [...box.querySelectorAll('.cn-nodes li')], st = box.querySelector('.cn-st');
  const steps = [
    [0, 'WhatsApp · new message: "Do you have a slot tomorrow?"', 'received'],
    [1, 'Sales agent drafted a reply from your services and calendar', '1.8s'],
    [1, 'Reply sent · appointment offered for 4:00 pm', 'sent'],
    [2, 'Lead created in CRM · assigned to Sales', 'ok'],
    [3, 'Follow-up agent confirmed the call · reminder scheduled', 'booked'],
    [4, 'Reporting agent updated the dashboard · new lead and booking', 'ok'],
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, timer = 0, visible = false, base = new Date(); base.setHours(9, 41, 12);
  const stamp = s => { const d = new Date(base.getTime() + s * 1000); return d.toTimeString().slice(0, 8); };
  const reset = () => { log.innerHTML = ''; nodes.forEach(n => n.className = ''); st.textContent = '● Running'; st.classList.remove('done'); i = 0; };
  const step = () => {
    if (!visible) return;
    if (i >= steps.length) { st.textContent = '✓ Completed in 6.4s'; st.classList.add('done'); nodes.forEach(n => n.className = 'ok'); timer = setTimeout(() => { reset(); step(); }, 3200); return; }
    const [n, text, tag] = steps[i];
    nodes.forEach((el, k) => el.className = k < n ? 'ok' : k === n ? 'on' : '');
    const li = document.createElement('li');
    li.innerHTML = `<time>${stamp(i * 1.1)}</time><span>${text}</span><em class="${tag === 'approved' ? 'w' : ''}">✓ ${tag}</em>`;
    log.append(li); i++;
    timer = setTimeout(step, 1100);
  };
  if (reduced) { visible = true; while (i < steps.length) { step(); clearTimeout(timer); } nodes.forEach(n => n.className = 'ok'); st.textContent = '✓ Completed'; st.classList.add('done'); return; }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; clearTimeout(timer); if (visible) { if (i >= steps.length) reset(); step(); } }, { threshold: .3 }).observe(box);
})();

/* Thumbnail scene scale: measured once (and on resize) instead of container queries, so scrolling stays light. */
(() => {
  const grids = Array.from(document.querySelectorAll('.svc-grid'));
  if (!grids.length) return;
  const size = () => grids.forEach(g => { const t = g.querySelector('.svc-thumb'); if (t && t.offsetWidth) g.style.setProperty('--tw', t.offsetWidth + 'px'); });
  size();
  let raf = 0;
  addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(size); }, { passive: true });
})();
