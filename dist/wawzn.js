/* WAWZN, whole site: header, the home hero video, the departments playground,
   the savings calculator, the contact page and scroll reveals. No libraries; without JavaScript the page is plain readable HTML. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = 'https://wa.me/971565919456';
  const wa = msg => `${WA}?text=${encodeURIComponent(msg)}`;
  const hasIO = 'IntersectionObserver' in window;
  const fmt = n => Math.round(n).toLocaleString('en-US');

  /* ---------- header: dark over the hero, light after it; full-screen phone menu ---------- */
  const nav = $('.nav'), hero = $('.hero, .phero'), bar = $('.bottom-bar'), menuBtn = $('.menu-btn');
  const setMenu = on => {
    nav.classList.toggle('open', on);
    menuBtn.setAttribute('aria-expanded', on);
    menuBtn.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    root.style.overflow = on ? 'hidden' : '';
  };
  if (menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
    $$('.nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    matchMedia('(min-width: 1081px)').addEventListener?.('change', e => { if (e.matches) setMenu(false); });
  }
  let heroOn = true;
  const curtain = !reduced && $('.curtain');          // home: the hero is sticky, so its state comes from the scroll position
  if (hero && hasIO && !curtain) {
    new IntersectionObserver(([e]) => {
      heroOn = e.isIntersecting;
      nav.dataset.tone = heroOn ? 'light' : 'light';
      bar?.classList.toggle('off', heroOn);
    }, { rootMargin: '-72px 0px 0px 0px' }).observe(hero);
  }

  /* ---------- home hero: a real city at night (graded black and orange in CSS) ----------
     Loads only when motion is welcome and data saving is off; a lighter file on phones; plays slowed down,
     pauses off-screen, fades softly where the loop restarts and leans a little with the mouse. */
  const vid = $('.hero-vid');
  let vidOn = null;                                   // set below: (true|false) plays or pauses the hero video
  if (vid && hero && !reduced && !navigator.connection?.saveData && matchMedia('(min-width: 701px)').matches) {   // phones get a photo instead
    vid.src = innerWidth < 1100 ? vid.dataset.srcSm : vid.dataset.src;
    const rate = () => { vid.playbackRate = .75; };
    const play = () => { rate(); vid.play().catch(() => {}); };
    vid.addEventListener('loadedmetadata', rate);
    vid.addEventListener('timeupdate', () => {
      const d = vid.duration || 0;
      vid.classList.toggle('dip', d > 0 && vid.currentTime > d - .45);
    });
    vidOn = on => { if (on) { if (vid.paused) play(); } else if (!vid.paused) vid.pause(); };
    if (curtain) play();
    else if (hasIO) new IntersectionObserver(([e]) => vidOn(e.isIntersecting)).observe(hero);
    else play();
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
      const step = () => {
        x += (tx - x) * .06; y += (ty - y) * .06;
        vid.style.setProperty('--vx', x.toFixed(4)); vid.style.setProperty('--vy', y.toFixed(4));
        raf = Math.abs(tx - x) + Math.abs(ty - y) > .001 ? requestAnimationFrame(step) : 0;
      };
      addEventListener('pointermove', e => {
        if (!heroOn) return;
        tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5;
        if (!raf) raf = requestAnimationFrame(step);
      }, { passive: true });
    }
  }

  /* ---------- scroll effects: one light loop drives everything that moves with the scroll ----------
     progress line · home hero under the curtain · statement words · giant words · inner page hero */
  if (!reduced) {
    const line = document.createElement('i'); line.className = 'progress'; line.setAttribute('aria-hidden', 'true'); document.body.append(line);
    const clamp = v => Math.min(1, Math.max(0, v));
    const phero = $('.phero');
    // statement: one span per word, so the words can light up one after another
    const st = $('[data-words]'), words = [];
    if (st) {
      const split = node => [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(w); return; }
            const sp = document.createElement('span'); sp.className = 'w'; sp.textContent = w; frag.append(sp); words.push(sp);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) split(n);
      });
      split(st);
    }
    const rows = $$('[data-mq]');
    let ticking = false, lastOn = null;
    const update = () => {
      ticking = false;
      const y = scrollY, vh = innerHeight, max = root.scrollHeight - vh;
      line.style.transform = `scaleX(${max > 0 ? (y / max).toFixed(4) : 0})`;
      if (curtain && hero) {
        const hp = clamp(y / vh);
        hero.style.setProperty('--hp', hp.toFixed(4));
        heroOn = hp < .92;
        if (heroOn !== lastOn) { lastOn = heroOn; nav.dataset.tone = heroOn ? 'light' : 'light'; bar?.classList.toggle('off', heroOn); vidOn?.(hp < 1); }
        if (hp >= 1 && vidOn) vidOn(false);
      }
      if (phero) { const r = phero.getBoundingClientRect(); phero.style.setProperty('--pp', clamp(-r.top / r.height).toFixed(4)); }
      if (st) {
        const r = st.getBoundingClientRect();
        const p = clamp((vh * .82 - r.top) / (r.height + vh * .3));
        const n = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle('lit', i < n));
      }
      rows.forEach(row => {
        const r = row.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        const d = +row.dataset.mq, shift = (vh - r.top) * .5;
        row.style.transform = `translate3d(${(d < 0 ? -shift : shift - row.scrollWidth * .4).toFixed(1)}px, 0, 0)`;
      });
    };
    const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    update();
  }

  /* ---------- departments: tabs + an example run that plays when visible ---------- */
  const play = $('.play');
  if (play) {
    const tabs = $$('.ptab', play), panels = $$('.ppanel', play);
    let cur = 0, timers = [], touched = false, visible = false;
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    if (!reduced) $$('.feed > li', play).forEach(li => li.classList.add('wait'));
    const run = i => {
      stop();
      const p = panels[i], feed = $('.feed', p), items = $$('.feed > li', p).filter(li => !li.classList.contains('f-typing'));
      $$('.f-typing', p).forEach(n => n.remove());
      if (reduced) { items.forEach(li => li.classList.remove('wait')); return; }
      items.forEach(li => li.classList.add('wait'));
      let t = 350;
      items.forEach(li => {
        if (li.classList.contains('f-out')) {
          later(() => { const d = document.createElement('li'); d.className = 'f-typing'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<span></span><span></span><span></span>'; feed.insertBefore(d, li); }, t);
          t += 1200;
          later(() => { $$('.f-typing', p).forEach(n => n.remove()); li.classList.remove('wait'); }, t);
          t += 700;
        } else {
          later(() => li.classList.remove('wait'), t);
          t += li.classList.contains('f-ev') ? 480 : 800;
        }
      });
      later(() => { if (!touched && visible) show(cur + 1); }, t + 2800);
    };
    const show = (i, focus) => {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach((tb, k) => { const on = k === cur; tb.setAttribute('aria-selected', on); tb.tabIndex = on ? 0 : -1; });
      panels.forEach((pn, k) => { pn.hidden = k !== cur; });
      if (focus) tabs[cur].focus();
      const tb = tabs[cur], row = tb.parentElement;
      if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: tb.offsetLeft - (row.clientWidth - tb.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
      run(cur);
    };
    tabs.forEach((tb, i) => {
      tb.addEventListener('click', () => { touched = true; show(i); });
      tb.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        const to = d ? cur + d : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (to !== null) { e.preventDefault(); touched = true; show(to, true); }
      });
    });
    $$('.run-again', play).forEach(b => b.addEventListener('click', () => run(cur)));
    if (hasIO) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(cur); else stop(); }, { threshold: .3 }).observe(play);
    else { visible = true; run(cur); }
  }

  /* ---------- savings calculator: hours and dirhams back every month ---------- */
  const rp = $('#r-people'), rh = $('#r-hours'), rc = $('#r-cost');
  if (rp && rh && rc) {
    const op = $('#o-people'), oh = $('#o-hours'), oc = $('#o-cost'), om = $('#o-month'), oa = $('#o-money'), cta = $('#calc-cta');
    const fill = el => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%');
    const upd = () => {
      const P = +rp.value, H = +rh.value, C = +rc.value;
      const month = Math.round(P * H * 52 / 12 * .7), money = month * C;   // about 70% of the repetitive work automated
      op.textContent = P; oh.textContent = H; oc.textContent = C;
      om.textContent = fmt(month); oa.textContent = fmt(money);
      [rp, rh, rc].forEach(fill);
      cta.href = wa(`Hi WAWZN, ${P === 1 ? 'one person in our team spends' : P + ' people in our team spend'} about ${H} hours a week each on repetitive work. Your calculator says we could save about ${fmt(month)} hours and AED ${fmt(money)} a month. Can you show us what to automate first?`);
    };
    [rp, rh, rc].forEach(el => el.addEventListener('input', upd)); upd();
  }

  /* ---------- contact page: remember which service the visitor asked about ---------- */
  const chosen = $('.chosen'), svc = new URLSearchParams(location.search).get('service');
  if (chosen && svc) {
    const name = svc.slice(0, 80);
    chosen.textContent = `You asked about ${name}.`;
    $$('a[href^="' + WA + '"]').forEach(a => { a.href = wa(`Hi WAWZN, I'm interested in ${name}.`); });
    $$('a[href^="mailto:"]').forEach(a => { a.href = a.href.split('?')[0] + '?subject=' + encodeURIComponent('Enquiry: ' + name); });
  }

  /* ---------- contact form: checks the fields, then sends the enquiry on WhatsApp or by email, prefilled ---------- */
  const cform = $('.cform');
  if (cform) {
    const err = $('.cerr', cform);
    cform.addEventListener('submit', e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(cform));
      const bad = [];
      if (!f.name.trim()) bad.push('name');
      if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) bad.push('email');
      if (f.phone.replace(/\D/g, '').length < 7) bad.push('phone');
      if (!f.need) bad.push('need');
      $$('input, select, textarea', cform).forEach(el => el.classList.toggle('bad', bad.includes(el.name)));
      err.hidden = !bad.length;
      if (bad.length) { cform.querySelector('.bad')?.focus(); return; }
      const parts = [`Hi WAWZN, I'd like to start a project.`, '', `Name: ${f.name.trim()}`];
      if (f.company.trim()) parts.push(`Company: ${f.company.trim()}`);
      parts.push(`Email: ${f.email.trim()}`, `Phone: ${f.phone.trim()}`, `Need: ${f.need}`);
      if (f.size) parts.push(`Team size: ${f.size}`);
      if (f.msg.trim()) parts.push('', f.msg.trim());
      const text = parts.join('\n');
      if (e.submitter?.value === 'mail') location.href = `mailto:info@wawzn.com?subject=${encodeURIComponent('Project enquiry: ' + f.need)}&body=${encodeURIComponent(text)}`;
      else window.open(wa(text), '_blank', 'noopener');
    });
    cform.addEventListener('input', e => { if (e.target.classList.contains('bad')) e.target.classList.remove('bad'); });
  }

  /* ---------- featured showcases: the progress bar's end moves to the next one; hover pauses it ---------- */
  const feat = $('[data-feat]');
  if (feat) {
    const ftabs = $$('.feat-tab', feat), fslides = $$('.feat-slide', feat);
    let fi = 0;
    const fshow = k => {
      fi = (k + ftabs.length) % ftabs.length;
      ftabs.forEach((b, n) => { b.classList.toggle('on', n === fi); b.classList.toggle('done', n < fi); b.setAttribute('aria-selected', n === fi); });
      fslides.forEach((sl, n) => sl.classList.toggle('on', n === fi));
    };
    ftabs.forEach((b, n) => {
      b.addEventListener('click', () => fshow(n));
      b.querySelector('i').addEventListener('animationend', () => { if (b.classList.contains('on')) fshow(fi + 1); });
    });
  }

  /* ---------- services page: filter chips ---------- */
  const chipsF = $$('[data-filter]');
  if (chipsF.length) {
    const groupsF = $$('.sgroup');
    chipsF.forEach(ch => ch.addEventListener('click', () => {
      const f = ch.dataset.filter;
      chipsF.forEach(o => { const on = o === ch; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); });
      groupsF.forEach(g => {
        const show = f === 'all' || g.id === f;
        g.classList.toggle('off', !show);
        g.classList.remove('show'); if (show && !reduced) { void g.offsetWidth; g.classList.add('show'); }
        if (show) $$('[data-rv]', g).forEach(el => el.classList.add('in'));
      });
    }));
  }

  /* ---------- FAQ: one answer open at a time ---------- */
  const dets = $$('.faq details');
  dets.forEach(d => d.addEventListener('toggle', () => { if (d.open) dets.forEach(o => { if (o !== d) o.open = false; }); }));

  /* ---------- service pictures play only while on screen ---------- */
  const svx = [...document.querySelectorAll('.svx')];
  if (svx.length && hasIO) {
    const io2 = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '60px' });
    svx.forEach(el => io2.observe(el));
  }

  /* ---------- reveal on scroll ---------- */
  if (!reduced && hasIO) {
    root.classList.add('rv');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('[data-rv]').forEach(el => io.observe(el));
  }
})();
