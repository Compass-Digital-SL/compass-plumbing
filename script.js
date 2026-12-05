/* Tidewell Plumbing — "The Flow Standard"
   Illustrative concept by Compass Digital. Vanilla JS + GSAP/ScrollTrigger (CDN). */

/* ------------------------------------------------------------------
   CONFIG — replace with the real business details before launch.
   Empty values are shown as placeholders and are never invented.
   ------------------------------------------------------------------ */
const CONFIG = {
  businessName: 'Tidewell Plumbing',
  whatsappNumber: '',   // international format, digits only, e.g. '447700900123'. Empty = demo: WhatsApp asks the visitor to pick a chat
  email: '',            // e.g. 'service@yourdomain.com'. Empty = the visitor types the recipient in the email fallback
  phoneDisplay: '',     // e.g. '+44 7700 900123'
  serviceArea: '',      // e.g. 'Greater Bristol'
  hours: '',            // e.g. 'Mon–Fri, 8:00–17:30' — only publish verified hours
  social: { instagram: '', facebook: '', linkedin: '' } // full URLs; links only appear when set
};

(() => {
  'use strict';
  window.__motionReady = true;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = root.classList.contains('js-motion') && !reduced && !!(window.gsap && window.ScrollTrigger);
  if (!motion) root.classList.remove('js-motion');
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isDesktop = () => window.matchMedia('(min-width: 1024px)').matches;

  /* ---------- Year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Nav ---------- */
  const nav = $('[data-nav]');
  const menu = $('[data-menu]');
  const toggle = $('[data-menu-toggle]');
  let lastY = window.scrollY;
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    if (menu.hidden) {
      if (y > 720 && y > lastY + 4) nav.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 720) nav.classList.remove('is-hidden');
    }
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  function setMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    nav.classList.toggle('menu-active', open);
    if (open) { nav.classList.remove('is-hidden'); const first = $('a', menu); if (first) first.focus(); }
  }
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
  });
  window.addEventListener('resize', () => { if (isDesktop() && !menu.hidden) setMenu(false); });

  // Current section in the nav
  const navLinks = $$('.nav__links a');
  if ('IntersectionObserver' in window) {
    const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { navLinks.forEach((a) => a.classList.remove('is-current')); const a = map.get(en.target.id); if (a) a.classList.add('is-current'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- Footer contact (from CONFIG only) ---------- */
  const contactList = $('[data-contact]');
  const digits = (v) => String(v || '').replace(/\D/g, '');
  const rows = [
    ['Phone', CONFIG.phoneDisplay ? `<a href="tel:${esc(CONFIG.phoneDisplay.replace(/[^\d+]/g, ''))}">${esc(CONFIG.phoneDisplay)}</a>` : ''],
    ['Email', CONFIG.email ? `<a href="mailto:${esc(CONFIG.email)}">${esc(CONFIG.email)}</a>` : ''],
    ['WhatsApp', digits(CONFIG.whatsappNumber) ? `<a href="https://wa.me/${digits(CONFIG.whatsappNumber)}" target="_blank" rel="noopener">Message on WhatsApp</a>` : ''],
    ['Service area', CONFIG.serviceArea ? esc(CONFIG.serviceArea) : ''],
    ['Hours', CONFIG.hours ? esc(CONFIG.hours) : '']
  ];
  contactList.innerHTML = rows.map(([k, v]) => `<li><span class="k">${k}</span>${v || '<span class="ph">To be added</span>'}</li>`).join('');
  const socials = Object.entries(CONFIG.social || {}).filter(([, url]) => /^https:\/\//.test(url || ''));
  if (socials.length) {
    const ul = $('[data-social]');
    ul.innerHTML = socials.map(([name, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener">${esc(name[0].toUpperCase() + name.slice(1))}</a></li>`).join('');
    ul.hidden = false;
  }

  /* ---------- Services index ---------- */
  const rowsEls = $$('[data-index-row]');
  const prevImg = $('[data-index-img]');
  const prevCap = $('[data-index-cap]');
  let previewIdx = 0;
  function preview(i) {
    if (i === previewIdx || !prevImg) return;
    previewIdx = i;
    const row = rowsEls[i];
    const thumb = $('.index__thumb', row);
    const src = thumb.getAttribute('src').replace('-800.webp', '-1600.webp');
    const num = $('.num', row).textContent;
    const title = $('.index__title', row).textContent;
    prevImg.style.opacity = '0';
    const img = new Image();
    img.onload = () => {
      if (previewIdx !== i) return;
      prevImg.src = src; prevImg.alt = thumb.alt;
      prevImg.width = img.naturalWidth; prevImg.height = img.naturalHeight;
      requestAnimationFrame(() => { prevImg.style.opacity = '1'; });
    };
    img.src = src;
    prevCap.innerHTML = `<span>Svc. ${esc(num)}</span> ${esc(title)}`;
  }
  rowsEls.forEach((row, i) => {
    const btn = $('[data-index-btn]', row);
    const body = $('.index__body', row);
    body.id = `svc-body-${i}`;
    btn.setAttribute('aria-controls', body.id);
    btn.setAttribute('aria-expanded', String(row.classList.contains('is-active')));
    body.setAttribute('aria-hidden', String(!row.classList.contains('is-active')));
    $$('a', body).forEach((a) => { a.tabIndex = row.classList.contains('is-active') ? 0 : -1; });
    btn.addEventListener('click', () => {
      const open = !row.classList.contains('is-active');
      rowsEls.forEach((r) => {
        const on = r === row && open;
        r.classList.toggle('is-active', on);
        $('[data-index-btn]', r).setAttribute('aria-expanded', String(on));
        $('.index__body', r).setAttribute('aria-hidden', String(!on));
        $$('.index__body a', r).forEach((a) => { a.tabIndex = on ? 0 : -1; });
      });
      preview(i);
    });
    btn.addEventListener('focus', () => preview(i));
    row.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { row.classList.add('is-hover'); preview(i); } });
    row.addEventListener('pointerleave', () => row.classList.remove('is-hover'));
  });

  /* ---------- Prefill the request form from service links ---------- */
  const form = $('[data-form]');
  const serviceSel = form.elements.service;
  const urgentBox = $('[data-urgent-box]');
  $$('[data-service]').forEach((a) => a.addEventListener('click', () => {
    const want = a.getAttribute('data-service');
    const opt = [...serviceSel.options].find((o) => o.text === want);
    if (opt) { serviceSel.value = opt.value || opt.text; validateField('service'); }
  }));
  $$('[data-urgent]').forEach((a) => a.addEventListener('click', () => {
    urgentBox.checked = true;
    serviceSel.value = 'Emergency Plumbing Enquiry';
  }));

  /* ---------- Behind the system: topics ---------- */
  const TOPICS = {
    supply: ['A — Water supply', 'Clean water arrives under pressure and is distributed to every outlet in the building. Knowing where the supply enters — and where it can be isolated — is the starting point of most plumbing work.'],
    drainage: ['B — Drainage', 'Waste water leaves by gravity, so falls, traps and venting all matter. Drainage problems often show up some distance from their cause.'],
    joints: ['C — Pipe connections', 'Every joint is a potential leak point. Careful preparation, suitable fittings and the right connection method for the pipe material keep a system sound.'],
    bath: ['D — Bathroom plumbing', 'Showers, basins, baths and toilets each need supply, waste and access considered together — especially during a renovation.'],
    kitchen: ['E — Kitchen plumbing', 'Sinks, taps and appliance connections share tight spaces under worktops, where small leaks can go unnoticed for a long time.'],
    heat: ['F — Water heating', 'Hot water systems vary widely from property to property. Suitability, location and installation requirements are assessed case by case.'],
    fix: ['G — Fixtures & fittings', 'Taps, valves, traps and fittings are where the system meets daily life — and usually where wear shows first.']
  };
  const dia = $('[data-dia]');
  const topicBtns = $$('[data-topic]');
  const topicK = $('[data-topic-k]');
  const topicText = $('[data-topic-text]');
  // duplicate supply paths as moving "flow" overlays
  $$('.dia-flow', dia).forEach((p) => {
    const c = p.cloneNode();
    c.classList.remove('dia-flow'); c.classList.add('dia-pulse');
    p.after(c);
  });
  function setTopic(key, focusBtn) {
    topicBtns.forEach((b) => {
      const on = b.dataset.topic === key;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focusBtn) b.focus({ preventScroll: true });
      if (on) { const tl = b.parentElement; if (tl.scrollWidth > tl.clientWidth) tl.scrollTo({ left: b.offsetLeft - tl.offsetLeft - 16, behavior: reduced ? "auto" : "smooth" }); }
    });
    topicK.textContent = TOPICS[key][0];
    topicText.textContent = TOPICS[key][1];
    dia.classList.add('is-focus');
    $$('[data-t]', dia).forEach((el) => el.classList.toggle('is-on', el.getAttribute('data-t').split(' ').includes(key)));
  }
  topicBtns.forEach((b, i) => {
    b.addEventListener('click', () => setTopic(b.dataset.topic));
    b.addEventListener('keydown', (e) => {
      const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (dir) { e.preventDefault(); setTopic(topicBtns[(i + dir + topicBtns.length) % topicBtns.length].dataset.topic, true); }
      if (e.key === 'Home') { e.preventDefault(); setTopic(topicBtns[0].dataset.topic, true); }
      if (e.key === 'End') { e.preventDefault(); setTopic(topicBtns[topicBtns.length - 1].dataset.topic, true); }
    });
  });
  setTopic('supply');

  /* ---------- FAQ accordion ---------- */
  $$('[data-acc] button').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      if (reduced || !panel.animate) { panel.hidden = !open; return; }
      if (open) {
        panel.hidden = false;
        const h = panel.scrollHeight;
        panel.animate([{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.22,.8,.2,1)' });
      } else {
        const h = panel.scrollHeight;
        const an = panel.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.22,.8,.2,1)' });
        an.onfinish = () => { if (btn.getAttribute('aria-expanded') === 'false') panel.hidden = true; };
      }
    });
  });

  /* ---------- Gallery lightbox ---------- */
  const GALLERY = [
    ['Concept 01 · Bathroom', 'Contemporary bathroom installation', 'A deep bath set beneath tall windows, with supply and waste positioned to keep the floor and walls uncluttered.'],
    ['Concept 02 · Kitchen', 'Modern kitchen plumbing', 'An undermount sink and gooseneck tap below a window — the kind of installation where the work below the worktop matters as much as the finish above it.'],
    ['Concept 03 · Pipework', 'Residential pipework', 'Parallel runs with consistent bends and spacing: pipework that is easier to trace, access and maintain later.'],
    ['Concept 04 · Commercial', 'Commercial plumbing installation', 'A stainless commercial kitchen, where sinks, dishwashing and drainage have to keep working through every service.'],
    ['Concept 05 · Fixtures', 'Premium bathroom fixtures', 'A freestanding bath with a floor-standing tap — a fixture that depends on careful setting-out of the pipework beneath the floor.'],
    ['Concept 06 · Water heating', 'Water heater installation', 'An externally mounted water heater with its pipework running down the wall. Suitability is always reviewed for each property.'],
    ['Concept 07 · Renovation', 'Plumbing renovation concept', 'A room taken back to its structure — the stage where new supply and waste routes can be planned properly.']
  ];
  const lb = $('[data-lb]');
  const lbImg = $('[data-lb-img]');
  const gBtns = $$('[data-g]');
  let lbIndex = 0;
  let lbReturn = null;
  function lbShow(i) {
    lbIndex = (i + GALLERY.length) % GALLERY.length;
    const src = $('img', gBtns[lbIndex]);
    lbImg.src = src.getAttribute('src').replace('-800.webp', '-1600.webp');
    lbImg.alt = src.alt;
    const [k, t, d] = GALLERY[lbIndex];
    $('[data-lb-k]').textContent = k;
    $('[data-lb-title]').textContent = t;
    $('[data-lb-text]').textContent = d;
    $('[data-lb-count]').textContent = `${String(lbIndex + 1).padStart(2, '0')} / ${String(GALLERY.length).padStart(2, '0')}`;
  }
  function lbOpen(i, trigger) {
    lbReturn = trigger; lbShow(i); lb.hidden = false; document.body.classList.add('lb-open');
    $('[data-lb-close]').focus();
  }
  function lbClose() { lb.hidden = true; document.body.classList.remove('lb-open'); if (lbReturn) lbReturn.focus(); }
  gBtns.forEach((b) => b.addEventListener('click', () => lbOpen(Number(b.dataset.g), b)));
  $('[data-lb-close]').addEventListener('click', lbClose);
  $('[data-lb-prev]').addEventListener('click', () => lbShow(lbIndex - 1));
  $('[data-lb-next]').addEventListener('click', () => lbShow(lbIndex + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbClose();
    if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
    if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
    if (e.key === 'Tab') {
      const f = $$('button', lb);
      const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Service request form ---------- */
  const review = $('[data-review]');
  const errBox = $('[data-errors]');
  const msgEl = $('[data-msg]');
  const waBtn = $('[data-wa]');
  const mailBtn = $('[data-mailto]');
  const emTo = $('[data-email-to]');
  const emSubj = $('[data-email-subj]');
  const count = $('[data-count]');
  const dateEl = form.elements.date;
  const today = new Date();
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  dateEl.min = iso(today);
  let attempted = false;

  const LABELS = { name: 'Full name', email: 'Email address', phone: 'Phone number', contact: 'Preferred contact method', ptype: 'Property type', location: 'Property location or postcode', service: 'Service required', issue: 'Issue type', description: 'Description', date: 'Preferred date' };
  const RULES = {
    name: (v) => (v.trim().length < 2 ? 'Please enter your name.' : ''),
    email: (v) => (!v.trim() ? 'Please enter your email address.' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address, like name@example.com.')),
    phone: (v) => (!v.trim() ? 'Please enter a phone number.' : (/^[\d\s+().-]+$/.test(v.trim()) && digits(v).length >= 7 && digits(v).length <= 15 ? '' : 'Please enter a valid phone number (digits, spaces and + only).')),
    contact: (v) => (v ? '' : 'Please choose how you’d like to be contacted.'),
    ptype: (v) => (v ? '' : 'Please choose a property type.'),
    location: (v) => (v.trim().length < 2 ? 'Please enter the property location or postcode.' : ''),
    service: (v) => (v ? '' : 'Please choose the service you need.'),
    issue: (v) => (v ? '' : 'Please choose an issue type.'),
    description: (v) => (v.trim().length < 20 ? 'Please describe the issue or project in a little more detail (at least 20 characters).' : ''),
    date: (v) => (v && v < iso(today) ? 'Please choose today or a future date.' : '')
  };
  const value = (name) => { const el = form.elements[name]; return el ? (el.value || '') : ''; };
  function fieldEl(name) {
    const el = form.elements[name];
    if (el && el.length && el[0] && el[0].type === 'radio') return $(`[aria-describedby="e-${name}"]`, form);
    return el;
  }
  const ERR_IDS = { name: 'e-name', email: 'e-email', phone: 'e-phone', contact: 'e-contact', ptype: 'e-ptype', location: 'e-loc', service: 'e-service', issue: 'e-issue', description: 'e-desc', date: 'e-date' };
  function validateField(name) {
    const msg = RULES[name](value(name));
    const holder = fieldEl(name);
    const err = document.getElementById(ERR_IDS[name]);
    if (err) err.textContent = msg;
    if (holder) {
      if (holder.classList.contains('chips')) holder.classList.toggle('is-invalid', !!msg);
      else holder.setAttribute('aria-invalid', String(!!msg));
    }
    return msg;
  }
  Object.keys(RULES).forEach((name) => {
    const el = form.elements[name];
    const evt = el && el.length && el[0] && el[0].type === 'radio' ? 'change' : 'input';
    (el && el.length && el[0] && el[0].type === 'radio' ? [...el] : [el]).forEach((node) => node && node.addEventListener(evt, () => { if (attempted) validateField(name); }));
    if (el && !el.length) el.addEventListener('blur', () => { if (el.value) validateField(name); });
  });
  const desc = form.elements.description;
  desc.addEventListener('input', () => { count.textContent = desc.value.length; });

  function buildMessage(d) {
    const lines = [
      `Plumbing service request — ${CONFIG.businessName}`,
      d.urgent ? '⚠ URGENT ENQUIRY' : null,
      '',
      `Name: ${d.name}`,
      `Phone: ${d.phone}`,
      `Email: ${d.email}`,
      `Preferred contact: ${d.contact}`,
      '',
      `Property: ${d.ptype} — ${d.location}`,
      `Service: ${d.service}`,
      `Issue type: ${d.issue}`,
      (d.date || d.time) ? `Preferred timing (request only): ${[d.dateLabel, d.time].filter(Boolean).join(', ')}` : 'Preferred timing: no preference',
      '',
      'Description:',
      d.description,
      '',
      '— Sent from the website request form. This is an enquiry, not a confirmed booking.'
    ];
    return lines.filter((l) => l !== null).join('\n');
  }
  function collect() {
    const d = {};
    ['name', 'email', 'phone', 'contact', 'ptype', 'location', 'service', 'issue', 'description', 'date', 'time'].forEach((k) => { d[k] = value(k).trim(); });
    d.urgent = urgentBox.checked;
    d.dateLabel = d.date ? new Date(`${d.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    return d;
  }
  function updateLinks() {
    const msg = msgEl.value;
    const wa = digits(CONFIG.whatsappNumber);
    waBtn.href = `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
    const to = emTo.value.trim().replace(/[^\w.+@-]/g, '');
    mailBtn.href = `mailto:${to}?subject=${encodeURIComponent(emSubj.value)}&body=${encodeURIComponent(msg)}`;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    attempted = true;
    const errors = Object.keys(RULES).map((n) => [n, validateField(n)]).filter(([, m]) => m);
    if (errors.length) {
      errBox.innerHTML = `<p><strong>Please check ${errors.length === 1 ? 'one field' : `${errors.length} fields`}:</strong></p><ul>${errors.map(([n, m]) => `<li><a href="#${(fieldEl(n) && fieldEl(n).id) || ''}" data-jump="${n}">${esc(LABELS[n])}</a> — ${esc(m)}</li>`).join('')}</ul>`;
      errBox.hidden = false;
      errBox.focus();
      $$('[data-jump]', errBox).forEach((a) => a.addEventListener('click', (ev) => {
        ev.preventDefault();
        const el = form.elements[a.dataset.jump];
        const target = el && el.length && el[0] ? el[0] : el;
        if (target) { target.scrollIntoView({ block: 'center' }); target.focus({ preventScroll: true }); }
      }));
      return;
    }
    errBox.hidden = true;
    const d = collect();
    const sumRows = [
      ['Name', d.name], ['Phone', d.phone], ['Email', d.email], ['Contact by', d.contact],
      ['Property', `${d.ptype} — ${d.location}`], ['Service', d.service], ['Issue type', d.issue],
      ['Urgency', d.urgent ? '<span class="urgent-flag">Marked as urgent</span>' : 'Standard'],
      ['Timing', (d.date || d.time) ? `${esc([d.dateLabel, d.time].filter(Boolean).join(', '))} <small>(request only)</small>` : 'No preference'],
      ['Description', d.description]
    ];
    $('[data-summary]').innerHTML = sumRows.map(([k, v]) => `<dt>${k}</dt><dd>${k === 'Urgency' || k === 'Timing' ? v : esc(v).replace(/\n/g, '<br>')}</dd>`).join('');
    msgEl.value = buildMessage(d);
    emTo.value = CONFIG.email || '';
    emSubj.value = `Plumbing service request — ${d.service}${d.urgent ? ' (URGENT)' : ''}`;
    $('[data-wa-note]').textContent = digits(CONFIG.whatsappNumber)
      ? 'Opens WhatsApp with your message ready. Attach photos there if helpful, then press send.'
      : 'Demo mode: no business WhatsApp number is configured yet, so WhatsApp will ask you to choose a chat. Nothing is sent until you press send.';
    $('[data-email-note]').textContent = CONFIG.email
      ? 'Opens your email app with a draft. You can attach photos before sending.'
      : 'Demo mode: no business email is configured yet — add the recipient above before sending from your email app.';
    $('[data-copy-status]').textContent = '';
    updateLinks();
    form.hidden = true;
    review.hidden = false;
    review.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    review.focus({ preventScroll: true });
  });
  [msgEl, emTo, emSubj].forEach((el) => el.addEventListener('input', updateLinks));
  $('[data-edit]').addEventListener('click', () => {
    review.hidden = true; form.hidden = false;
    form.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    form.elements.name.focus({ preventScroll: true });
  });
  mailBtn.addEventListener('click', (e) => {
    const to = emTo.value.trim();
    if (to && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) { e.preventDefault(); $('[data-email-note]').textContent = 'That recipient address doesn’t look right — please check it.'; emTo.focus(); }
  });
  $('[data-copy]').addEventListener('click', async () => {
    const status = $('[data-copy-status]');
    try { await navigator.clipboard.writeText(msgEl.value); status.textContent = 'Request copied to clipboard.'; }
    catch (err) { msgEl.select(); const ok = document.execCommand && document.execCommand('copy'); status.textContent = ok ? 'Request copied to clipboard.' : 'Select the message above and copy it manually.'; }
  });

  /* ---------- Hero flow line (built from the live layout) ---------- */
  const hero = $('[data-hero]');
  const flow = $('[data-hero-flow]');
  const flowBase = $('.flow-base', flow);
  const flowPulse = $('.flow-pulse', flow);
  const flowNode = $('.flow-node', flow);
  function drawFlow() {
    const h = hero.getBoundingClientRect();
    const ctas = $('.hero__ctas', hero).getBoundingClientRect();
    const frame = $('.hero__frame', hero).getBoundingClientRect();
    const r = 36;
    let d; let nx; let ny;
    if (isDesktop()) {
      const y0 = ctas.bottom - h.top + 44;
      const x1 = frame.left - h.left - 34;
      const yTop = frame.top - h.top + 64;
      d = `M0 ${y0} H${x1 - r} A${r} ${r} 0 0 0 ${x1} ${y0 - r} V${yTop}`;
      nx = x1; ny = yTop;
    } else {
      const y0 = ctas.bottom - h.top + 26;
      const x1 = h.width - Math.max(20, h.width * 0.06);
      const yEnd = frame.top - h.top - 8;
      d = `M0 ${y0} H${x1 - r} A${r} ${r} 0 0 1 ${x1} ${y0 + r} V${Math.max(yEnd, y0 + r + 4)}`;
      nx = x1; ny = Math.max(yEnd, y0 + r + 4);
    }
    flowBase.setAttribute('d', d); flowPulse.setAttribute('d', d);
    flowBase.setAttribute('pathLength', '1000'); flowPulse.setAttribute('pathLength', '1000');
    flowNode.setAttribute('cx', nx); flowNode.setAttribute('cy', ny);
  }
  drawFlow();
  let rz;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawFlow, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawFlow);

  /* ---------- Pause decorative loops outside the viewport ---------- */
  if ('IntersectionObserver' in window) {
    const pio = new IntersectionObserver((entries) => entries.forEach((en) => en.target.classList.toggle('is-paused', !en.isIntersecting)), { rootMargin: '80px' });
    [hero, $('[data-system]'), $('#final')].forEach((el) => el && pio.observe(el));
  }

  /* ---------- Process steps (static fallback) ---------- */
  const steps = $$('[data-step]');
  if (!motion) steps.forEach((s) => s.classList.add('is-on'));

  /* ---------- Brief: split words ---------- */
  const statement = $('[data-words]');

  /* ================== MOTION (GSAP + ScrollTrigger) ================== */
  if (!motion) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  // Hero intro
  const len = 1000;
  gsap.set(flowBase, { strokeDasharray: len, strokeDashoffset: len });
  gsap.set(flowPulse, { opacity: 0 });
  gsap.set(flowNode, { scale: 0, transformOrigin: '50% 50%' });
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: .15 });
  tl.to('.hero__title .line > span', { y: 0, duration: 1.4, stagger: .12 })
    .to('[data-hero-media] .hero__frame', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0.05)
    .from('[data-hero-media] img', { scale: 1.18, duration: 2.2, ease: 'expo.out' }, 0.25)
    .to('[data-hero-item]', { opacity: 1, y: 0, duration: 1.1, stagger: .1 }, 0.55)
    .to(flowBase, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' }, 0.7)
    .to(flowNode, { scale: 1, duration: .6, ease: 'back.out(2)' }, 2.4)
    .to(flowPulse, { opacity: 1, duration: .6 }, 2.6);
  // Gentle hero image drift on scroll
  gsap.to('[data-hero-media] img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

  // Statement words
  if (statement) {
    statement.innerHTML = statement.textContent.split(/(\s+)/).map((w) => (/\s+/.test(w) ? w : `<span class="w">${esc(w)}</span>`)).join('');
    gsap.fromTo($$('.w', statement), { opacity: .16 }, { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 45%', scrub: .6 } });
  }

  // Reveals
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%', once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .09, overwrite: true })
  });
  $$('[data-reveal-group]').forEach((g) => {
    gsap.to(g.children, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: g, start: 'top 85%', once: true } });
  });
  $$('[data-clip]').forEach((el) => {
    const img = $('img', el);
    gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    if (img && !img.hasAttribute('data-parallax') && getComputedStyle(el).overflow === 'hidden') gsap.from(img, { scale: 1.15, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  $$('[data-parallax]').forEach((img) => {
    const amt = img.closest('.final') ? 10 : 7;
    gsap.set(img, { scale: 1.16 });
    gsap.fromTo(img, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Diagram: draw the pipe runs when the section arrives
  const runs = $$('.dia-cold .dia-flow, .dia-hot .dia-flow, .dia-drain path', dia);
  runs.forEach((p) => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });
  gsap.set($$('.dia-pulse', dia), { opacity: 0 });
  gsap.set($$('.dia-joints circle, .dia-fix, .dia-heater, .dia-valve', dia), { opacity: 0 });
  ScrollTrigger.create({
    trigger: dia, start: 'top 75%', once: true,
    onEnter: () => {
      const t = gsap.timeline();
      t.to($$('.dia-fix, .dia-heater, .dia-valve', dia), { opacity: 1, duration: .8, stagger: .08 })
        .to(runs, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: .07 }, 0.2)
        .to($$('.dia-joints circle', dia), { opacity: 1, duration: .4, stagger: .04 }, 1.2)
        .to($$('.dia-pulse', dia), { opacity: .85, duration: .8 }, 1.8)
        .add(() => runs.forEach((p) => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }));
    }
  });

  // Process: scrubbed line + node states
  gsap.to('[data-steps-fill]', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '[data-steps]', start: 'top 62%', end: 'bottom 62%', scrub: .4 } });
  steps.forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 64%', onEnter: () => s.classList.add('is-on'), onLeaveBack: () => s.classList.remove('is-on') }));

  // Re-measure after images/fonts settle
  window.addEventListener('load', () => { drawFlow(); ScrollTrigger.refresh(); });
})();
