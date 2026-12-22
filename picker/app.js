/* ai-ui-picker picker — plain browser script, no build step. */
(() => {
  'use strict';
  const I18N = window.PICKER_I18N;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const VIEWPORTS = { desktop: 1280, tablet: 820, mobile: 390 };
  const HEIGHTS = { desktop: 760, tablet: 980, mobile: 800 };
  const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

  const saved = JSON.parse(localStorage.getItem('ai-ui-picker:prefs') || '{}');
  const ui = {
    lang: saved.lang || ((navigator.language || '').startsWith('fa') ? 'fa' : 'en'),
    viewport: saved.viewport || 'auto',
    theme: saved.theme || null,
    dir: saved.dir || null,
  };
  // URL overrides, handy for shareable links and screenshots: ?lang=fa&theme=dark&dir=rtl&viewport=mobile&summary=1&live=0
  const q = new URLSearchParams(location.search);
  for (const k of ['lang', 'theme', 'dir', 'viewport']) if (q.get(k)) ui[k] = q.get(k);
  const live = q.get('live') !== '0';
  // Screenshot mode: headless browsers can freeze entry animations halfway.
  if (!live) document.documentElement.classList.add('still');
  let data = { project: {}, rounds: [], choices: { picks: {} }, problems: [] };
  let current = decodeURIComponent(location.hash.slice(1)) || null;
  let showSummary = q.get('summary') === '1';
  let overlayIdx = -1;
  const notes = {};

  // ---------- helpers ----------
  const digits = (s) => (ui.lang === 'fa' ? String(s).replace(/\d/g, (d) => FA_DIGITS[d]) : String(s));
  function t(key, vars = {}) {
    let s = (I18N[ui.lang] && I18N[ui.lang][key]) ?? I18N.en[key] ?? key;
    for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, () => (typeof v === 'number' ? digits(v) : v));
    return s;
  }
  /** Localized field of a round/option: name_fa beats name when the picker is in Persian. */
  const L = (obj, field) => (obj && ((ui.lang !== 'en' && obj[`${field}_${ui.lang}`]) || obj[field])) || '';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /** Round files may link to websites only, never to javascript: or data: URLs. */
  const webUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
  const picks = () => data.choices.picks || {};
  const savePrefs = () => localStorage.setItem('ai-ui-picker:prefs', JSON.stringify(ui));
  const roundIndex = (id) => data.rounds.findIndex((r) => r.id === id);
  const curRound = () => data.rounds.find((r) => r.id === current);
  // On a phone or small tablet, "Auto" shows every piece at phone size: a shrunken desktop page is unreadable there.
  const phone = matchMedia('(max-width: 960px), (max-height: 500px)');
  const vpOf = (round) => (ui.viewport !== 'auto' ? ui.viewport : phone.matches ? 'mobile' : round?.viewport || 'desktop');
  const themeNow = () => ui.theme || data.project.theme || 'light';
  const dirNow = () => ui.dir || data.project.direction || 'ltr';

  let toastTimer;
  function toast(msg, ms = 2600) {
    const el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), ms);
  }

  function confetti(x, y) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#ff6b4a', '#1d1b18', '#ffcfc2', '#ffc94d', '#0a7d59'];
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('i');
      p.className = 'confetti';
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.background = colors[i % colors.length];
      const a = Math.random() * Math.PI * 2;
      const d = 60 + Math.random() * 90;
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', Math.sin(a) * d - 40 + 'px');
      p.style.setProperty('--r', Math.random() * 720 + 'deg');
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
  }

  // ---------- preview documents ----------
  // Runs inside each preview: passes Esc to the picker, and keeps "#" links from opening a new tab.
  const BRIDGE = `<script>addEventListener('keydown',function(e){if(e.key==='Escape')parent.postMessage('picker:esc','*')});
addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(a){e.preventDefault();var t=a.hash.length>1&&document.getElementById(a.hash.slice(1));if(t)t.scrollIntoView()}});<\/script>`;
  // Previews are sandboxed (no same-origin access), so each one reports its own content height.
  const MEASURE = `<script>(()=>{let last=0;const send=()=>{const h=Math.ceil(document.body?Math.max(document.body.scrollHeight,document.body.getBoundingClientRect().bottom+scrollY):0);if(h&&h!==last){last=h;parent.postMessage({pickerHeight:h},'*')}};new ResizeObserver(send).observe(document.body);addEventListener('load',send);setTimeout(send,600)})()<\/script>`;
  const frames = new Map(); // contentWindow -> callback
  addEventListener('message', (e) => {
    const h = Number(e.data && e.data.pickerHeight);
    const fn = h > 0 && frames.get(e.source);
    if (fn) fn(h);
  });
  function previewDoc(round, opt) {
    const p = data.project;
    return `<!doctype html><html lang="${esc(p.lang || 'en')}" dir="${esc(dirNow())}" data-theme="${esc(themeNow())}"><head><meta charset="utf-8">${BRIDGE}
<meta name="viewport" content="width=device-width,initial-scale=1"><base href="${location.origin}/picks/" target="_blank">
${p.head || ''}${round.head || ''}<style>${p.baseCss || ''}\n${round.css || ''}\n${opt.css || ''}</style></head><body>${opt.html || ''}${MEASURE}</body></html>`;
  }

  /** A scaled, sandboxed iframe that renders an option at its real viewport width. */
  function stage(round, opt, { fit = 'width', maxScale = 1 } = {}) {
    const vp = vpOf(round);
    const w = (ui.viewport === 'auto' && vp === (round.viewport || 'desktop') && round.width) || VIEWPORTS[vp];
    // At another size than the one it was designed for, a piece reflows: grow the frame to fit it.
    const own = vp === (round.viewport || 'desktop');
    let h = own ? round.height || HEIGHTS[vp] : Math.min(round.height || HEIGHTS[vp], HEIGHTS[vp]);
    const box = document.createElement('div');
    box.className = `stage vp-${vp}`;
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts allow-popups');
    frame.setAttribute('title', `${L(round, 'title')} — ${opt.id}`);
    if (fit !== 'screen') frame.tabIndex = -1; // cards are pictures; the enlarged view is live
    frame.width = w;
    frame.height = h;
    frame.srcdoc = previewDoc(round, opt);
    box.appendChild(frame);
    const resize = () => {
      const room = fit === 'screen' && box.parentElement;
      const cw = (room ? room.clientWidth - 36 : box.clientWidth) || w;
      let s = Math.min(maxScale, cw / w);
      if (room) {
        // On a phone a desktop preview stays readable (and scrolls) instead of shrinking to a stamp.
        s = Math.max(s, 0.5);
        // Fit the height too, except for a reflowed long piece: that one scrolls.
        if (own) s = Math.min(s, Math.max(0.3, (room.clientHeight - 18) / h));
      }
      frame.style.transform = `scale(${s})`;
      frame.style.left = fit === 'screen' ? '0' : Math.max(0, (cw - w * s) / 2) + 'px';
      box.style.height = h * s + 'px';
      box.classList.toggle('cut', !room && phone.matches && h * s > 541); // more below: Enlarge shows the rest
      if (fit === 'screen') box.style.width = w * s + 'px';
    };
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    frame.addEventListener('load', () => {
      if (own || !frame.contentWindow) return;
      frames.set(frame.contentWindow, (px) => {
        const next = Math.min(px, fit === 'screen' ? 6000 : 2400);
        if (next <= h) return;
        h = next;
        frame.height = h;
        resize();
      });
    }, { once: true });
    requestAnimationFrame(() => {
      if (fit === 'screen' && box.parentElement) ro.observe(box.parentElement);
      resize();
    });
    return box;
  }

  // One ink-line icon set for every control.
  const icon = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICON = {
    expand: icon('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>'),
    heart: icon('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.500 15.400 12 20 12 20z"/>'),
    star: icon('<path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.800z"/>'),
    copy: icon('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  };

  // ---------- rendering ----------
  function renderChrome() {
    document.documentElement.lang = ui.lang;
    document.documentElement.dir = ui.lang === 'fa' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $$('[data-i18n-html]').forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
    $$('[data-i18n-title]').forEach((el) => (el.title = t(el.dataset.i18nTitle)));
    $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
    const mark = (id, v) => $$(`#${id} button`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    mark('seg-viewport', ui.viewport);
    mark('seg-theme', themeNow());
    mark('seg-dir', dirNow());
    mark('seg-lang', ui.lang);
    $('#proj').textContent = L(data.project, 'name');
    const total = data.rounds.length;
    const done = data.rounds.filter((r) => picks()[r.id]).length;
    $('#progress-text').textContent = total ? t('progress', { done, total }) : '';
    $('#meter').style.width = total ? `${(done / total) * 100}%` : '0';
    $('#btn-summary').setAttribute('aria-pressed', String(showSummary));
    renderBrand();
  }

  // ---------- who makes AI UI Picker, and how to support it (brand.json) ----------
  let brand = null;
  function renderBrand() {
    if (!brand) return;
    const team = brand.team;
    Object.assign($('#by'), { textContent: t('brand.by', { team }), href: brand.url, hidden: false });
    for (const box of $$('.maker')) {
      box.hidden = false;
      box.innerHTML = `<a href="${esc(brand.url)}" target="_blank" rel="noopener"><img src="nebula.webp" width="38" height="38" alt=""><span><b>${esc(t('brand.made', { team }))}</b><small>${esc(brand.product)} · ${esc(L(brand, 'tagline'))}</small></span></a>
        <button class="ghost" type="button">${ICON.heart}${t('brand.support')}</button>`;
      box.querySelector('button').addEventListener('click', openSupport);
    }
  }

  function openSupport() {
    const dlg = $('#support');
    const methods = brand.donate
      .map((d, i) => d.address
        ? `<li>${d.qr ? `<img src="${esc(d.qr)}" width="116" height="116" alt="${esc(t('support.qr', { label: d.label }))}">` : ''}<b>${esc(d.label)}</b><code dir="ltr">${esc(d.address)}</code><button class="ghost" type="button" data-copy="${i}">${t('support.copy')}</button></li>`
        : webUrl(d.url) ? `<li><a class="ghost" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.label)}</a></li>` : '')
      .join('');
    dlg.innerHTML = `<h2 id="support-title">${t('support.title')}</h2><p>${esc(t('support.body', { team: brand.team }))}</p>
      <a class="primary" href="${esc(brand.repo)}" target="_blank" rel="noopener">${ICON.star}${t('support.star')}</a>
      ${methods ? `<ul>${methods}</ul>` : ''}
      <button class="ghost" type="button" data-close>${t('overlay.close')}</button>`;
    dlg.onclick = async (e) => {
      if (e.target === dlg || e.target.closest('[data-close]')) return dlg.close();
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      const { address } = brand.donate[btn.dataset.copy];
      try {
        await navigator.clipboard.writeText(address);
        btn.textContent = t('summary.copied');
      } catch {
        prompt('', address);
      }
    };
    dlg.showModal();
  }

  fetch('/api/brand').then((r) => r.json()).then((b) => {
    brand = b;
    renderBrand();
  }).catch(() => {});

  function renderRail() {
    const ol = $('#rounds');
    ol.innerHTML = '';
    let lastSection = null;
    data.rounds.forEach((r, i) => {
      const pick = picks()[r.id];
      const section = L(r, 'section');
      if (section && section !== lastSection) {
        const all = data.rounds.filter((x) => L(x, 'section') === section);
        const done = all.filter((x) => picks()[x.id]).length;
        const h = document.createElement('li');
        h.className = 'sec';
        h.innerHTML = `<span>${esc(section)}</span><em>${digits(done)}/${digits(all.length)}</em>`;
        ol.appendChild(h);
      }
      lastSection = section;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#' + encodeURIComponent(r.id);
      a.className = (r.id === current && !showSummary ? 'on ' : '') + (pick ? 'done' : '');
      a.innerHTML = `<span class="num">${pick ? '✓' : digits(i + 1)}</span><span class="txt"><span class="emoji">${esc(r.emoji || '')}</span> ${esc(L(r, 'title'))}${pick ? `<small>${esc(pick.option)} · <bdi>${esc(L(r.options.find((o) => o.id === pick.option), 'name') || pick.name)}</bdi></small>` : ''}</span>`;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        go(r.id);
      });
      li.appendChild(a);
      ol.appendChild(li);
    });
    const on = ol.querySelector('a.on');
    if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  function renderEmpty(main) {
    main.innerHTML = `<section class="empty">
      <div class="empty-art" aria-hidden="true"><span>🎨</span><span>🧩</span><span>✨</span></div>
      <h1>${t('empty.title')}</h1><p>${t('empty.body')}</p>
      <p class="muted">${t('empty.cmd')}</p>
      <pre dir="ltr">npm run demo</pre></section>`;
  }

  function renderProblems(main) {
    if (!data.problems.length) return;
    const box = document.createElement('details');
    box.className = 'problems';
    box.innerHTML = `<summary>${t('problems')} (${digits(data.problems.length)})</summary><ul dir="ltr">${data.problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`;
    main.prepend(box);
  }

  function inspiredBlock(opt) {
    const refs = opt.inspiredBy || [];
    if (!refs.length) return '';
    return `<div class="refs"><span class="label">${t('round.inspired')}</span>${refs
      .map((r) => {
        const img = r.shot ? `<img src="/picks/${esc(r.shot)}" alt="" loading="lazy">` : `<span class="fav">${esc(String(r.ref || r.url || '?').slice(0, 1).toUpperCase())}</span>`;
        const inner = `${img}<span class="ref-txt"><b dir="auto">${esc(r.ref || r.url)}</b>${L(r, 'what') ? `<em dir="auto">${esc(L(r, 'what'))}</em>` : ''}</span>`;
        return webUrl(r.url) ? `<a class="ref" href="${esc(r.url)}" target="_blank" rel="noopener">${inner}</a>` : `<span class="ref">${inner}</span>`;
      })
      .join('')}</div>`;
  }

  function renderRound(main, round) {
    const idx = roundIndex(round.id);
    const pick = picks()[round.id];
    const vp = vpOf(round);
    const head = document.createElement('section');
    head.className = 'round-head';
    head.innerHTML = `<div class="step">${t('round.step', { n: idx + 1, total: data.rounds.length })}</div>
      <h1><span class="emoji">${esc(round.emoji || '🎯')}</span> ${esc(L(round, 'title'))}</h1>
      ${L(round, 'question') ? `<p class="question">${esc(L(round, 'question'))}</p>` : ''}
      ${round.mix !== false && round.options.length > 2 ? `<p class="hint mix">${t('round.mix')}</p>` : ''}${L(data.project, 'notice') ? `<p class="hint">🎭 ${esc(L(data.project, 'notice'))}</p>` : ''}`;
    main.appendChild(head);

    const grid = document.createElement('div');
    grid.className = `grid vp-${vp}`;
    round.options.forEach((opt, i) => {
      const chosen = pick && pick.option === opt.id;
      const card = document.createElement('article');
      card.className = 'card' + (chosen ? ' chosen' : '');
      card.style.setProperty('--i', i);
      card.innerHTML = `<header><span class="badge">${esc(opt.id)}</span><div><h2>${esc(L(opt, 'name'))}</h2>${L(opt, 'summary') ? `<p>${esc(L(opt, 'summary'))}</p>` : ''}</div>${chosen ? `<span class="chip ok">${t('pick.picked')}</span>` : ''}</header>`;
      const st = stage(round, opt);
      st.addEventListener('click', () => openOverlay(i));
      st.title = t('pick.try');
      card.appendChild(st);
      const foot = document.createElement('footer');
      foot.innerHTML = `${L(opt, 'why') ? `<p class="why"><b>${t('round.why')}:</b> ${esc(L(opt, 'why'))}</p>` : ''}${inspiredBlock(opt)}
        <div class="actions"><button class="ghost" data-enlarge title="${t('pick.try')}">${ICON.expand}${t('pick.enlarge')}</button>
        <button class="${chosen ? 'primary done' : 'primary'}" data-pick>${chosen ? t('pick.picked') : t('pick.btn', { id: esc(opt.id) })} <kbd>${digits(i + 1)}</kbd></button></div>`;
      foot.querySelector('[data-enlarge]').addEventListener('click', () => openOverlay(i));
      foot.querySelector('[data-pick]').addEventListener('click', (e) => choose(round, opt, e));
      card.appendChild(foot);
      grid.appendChild(card);
    });
    main.appendChild(grid);

    const noteBox = document.createElement('section');
    noteBox.className = 'note';
    const draft = notes[round.id] ?? pick?.note ?? '';
    noteBox.innerHTML = `<label for="note">${t('round.noteLabel')}</label>
      <textarea id="note" rows="2" placeholder="${esc(t('round.notePh'))}">${esc(draft)}</textarea>
      <div class="row">${pick ? `<button class="ghost" data-clear>${t('pick.clear')}</button><button class="ghost" data-save>${t('round.saveNote')}</button>` : ''}
      <div class="spacer"></div>
      ${idx > 0 ? `<button class="ghost" data-prev>${t('round.prev')}</button>` : ''}
      ${idx < data.rounds.length - 1 ? `<button class="ghost" data-next>${t('round.next')}</button>` : ''}</div>`;
    const ta = noteBox.querySelector('textarea');
    ta.addEventListener('input', () => (notes[round.id] = ta.value));
    noteBox.querySelector('[data-save]')?.addEventListener('click', () => choose(round, round.options.find((o) => o.id === pick.option)));
    noteBox.querySelector('[data-clear]')?.addEventListener('click', () => post(round.id, null, '').then(() => toast(t('pick.cleared'))));
    noteBox.querySelector('[data-prev]')?.addEventListener('click', () => go(data.rounds[idx - 1].id));
    noteBox.querySelector('[data-next]')?.addEventListener('click', () => go(data.rounds[idx + 1].id));
    main.appendChild(noteBox);
  }

  async function renderSummary(main) {
    const head = document.createElement('section');
    head.className = 'round-head';
    const open = data.rounds.filter((r) => !picks()[r.id]).length;
    head.innerHTML = `<h1>${t('summary.title')}</h1><p class="question">${open ? t('summary.left', { n: open }) : t('summary.done')}</p>
      <div class="row"><button class="primary" id="copy-sum">${ICON.copy}${t('summary.copy')}</button></div>`;
    const refs = (Array.isArray(data.project.references) ? data.project.references : []).filter((r) => webUrl(r?.url));
    if (refs.length) {
      const box = document.createElement('div');
      box.className = 'refs summary-refs';
      box.innerHTML = `<span class="label">${t('summary.refs')}</span>` + refs.map((r) => `<a class="ref" href="${esc(r.url)}" target="_blank" rel="noopener"><span class="fav">${esc(String(r.name || r.url).slice(0, 1).toUpperCase())}</span><b dir="auto">${esc(r.name || r.url)}</b></a>`).join('');
      head.appendChild(box);
    }
    main.appendChild(head);
    head.querySelector('#copy-sum').addEventListener('click', async (e) => {
      const md = await fetch('/api/summary').then((r) => r.text());
      try {
        await navigator.clipboard.writeText(md);
      } catch {
        prompt('', md);
      }
      e.target.textContent = t('summary.copied');
    });
    const grid = document.createElement('div');
    grid.className = 'summary';
    for (const r of data.rounds) {
      const pick = picks()[r.id];
      const opt = pick && r.options.find((o) => o.id === pick.option);
      const card = document.createElement('article');
      card.className = 'card mini' + (opt ? ' chosen' : ' open');
      card.innerHTML = `<header><span class="badge">${opt ? esc(opt.id) : '—'}</span><div><h2><span class="emoji">${esc(r.emoji || '')}</span> ${esc(L(r, 'title'))}</h2><p>${opt ? esc(L(opt, 'name')) : t('summary.open')}</p>${pick?.note ? `<p class="why">✍️ ${esc(pick.note)}</p>` : ''}</div></header>`;
      if (opt) card.appendChild(stage(r, opt));
      card.addEventListener('click', () => go(r.id));
      card.tabIndex = 0;
      card.setAttribute('role', 'link');
      card.setAttribute('aria-label', L(r, 'title'));
      card.addEventListener('keydown', (e) => e.key === 'Enter' && go(r.id));
      grid.appendChild(card);
    }
    main.appendChild(grid);
  }

  function render() {
    if (!current || roundIndex(current) < 0) {
      current = (data.rounds.find((r) => !picks()[r.id]) || data.rounds[0])?.id || null;
    }
    renderChrome();
    renderRail();
    const main = $('#main');
    main.innerHTML = '';
    if (showSummary) renderSummary(main);
    else if (!data.rounds.length) renderEmpty(main);
    else renderRound(main, curRound());
    renderProblems(main);
  }

  // ---------- actions ----------
  function go(id) {
    showSummary = false;
    current = id;
    history.replaceState(null, '', '#' + encodeURIComponent(id));
    render();
    $('#main').focus({ preventScroll: true }); // the clicked element was just re-rendered
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function post(round, option, note) {
    const res = await fetch('/api/choice', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ round, option, note }),
    });
    if (!res.ok) throw new Error((await res.json()).error);
    data.choices = await res.json();
    render();
  }

  async function choose(round, opt, ev) {
    const note = notes[round.id] ?? picks()[round.id]?.note ?? '';
    const wasPicked = picks()[round.id];
    try {
      await post(round.id, opt.id, note);
    } catch (err) {
      return toast('⚠️ ' + err.message);
    }
    delete notes[round.id];
    toast(t('pick.saved', { name: L(opt, 'name') }));
    if (ev && ev.clientX) confetti(ev.clientX, ev.clientY);
    closeOverlay();
    // Move on to the next open round when this was a fresh pick.
    if (!wasPicked) {
      const next = data.rounds.slice(roundIndex(round.id) + 1).find((r) => !picks()[r.id]);
      if (next) setTimeout(() => go(next.id), 650);
    }
  }

  let opener = null; // where focus goes back to
  function openOverlay(i) {
    const round = curRound();
    if (!round) return;
    const wasOpen = !$('#overlay').hidden;
    overlayIdx = (i + round.options.length) % round.options.length;
    const opt = round.options[overlayIdx];
    $('#overlay-title').textContent = `${opt.id} · ${L(opt, 'name')}`;
    const st = $('#overlay-stage');
    st.innerHTML = '';
    st.appendChild(stage(round, opt, { fit: 'screen' }));
    $('#overlay').hidden = false;
    document.body.classList.add('locked');
    for (const el of $$('.bar, .layout')) el.inert = true; // keeps Tab inside the dialog
    if (!wasOpen) {
      opener = overlayIdx;
      $('#overlay [data-act="pick"]').focus();
    }
  }
  function closeOverlay() {
    if ($('#overlay').hidden) return;
    $('#overlay').hidden = true;
    $('#overlay-stage').innerHTML = '';
    overlayIdx = -1;
    document.body.classList.remove('locked');
    for (const el of $$('.bar, .layout')) el.inert = false;
    ($$('[data-enlarge]')[opener] || $('#main')).focus({ preventScroll: true });
    catchUp();
  }

  $('#overlay').addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'close' || ['overlay', 'overlay-stage'].includes(e.target.id)) closeOverlay();
    if (act === 'prev') openOverlay(overlayIdx - 1);
    if (act === 'next') openOverlay(overlayIdx + 1);
    if (act === 'pick') choose(curRound(), curRound().options[overlayIdx], e);
  });

  const seg = (id, key) =>
    $(`#${id}`).addEventListener('click', (e) => {
      const v = e.target.closest('button')?.dataset.v;
      if (!v) return;
      ui[key] = v;
      savePrefs();
      render();
    });
  seg('seg-viewport', 'viewport');
  seg('seg-theme', 'theme');
  seg('seg-dir', 'dir');
  seg('seg-lang', 'lang');
  phone.addEventListener('change', () => render());
  $('#btn-tools').addEventListener('click', (e) => {
    const open = $('.bar').classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });
  $('#btn-summary').addEventListener('click', () => {
    showSummary = !showSummary;
    render();
  });

  window.addEventListener('message', (e) => {
    if (e.data === 'picker:esc' && e.source === $('#overlay-stage iframe')?.contentWindow) closeOverlay();
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.matches('textarea, input') || e.metaKey || e.ctrlKey || e.altKey) return;
    if ($('#support').open) return; // the dialog handles its own keys
    const round = curRound();
    if (e.key === 'Escape') return closeOverlay();
    // Space and Enter belong to the focused button or link.
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('button, a, summary, [role="link"]')) return;
    const fwd = ui.lang === 'fa' ? 'ArrowLeft' : 'ArrowRight';
    const back = ui.lang === 'fa' ? 'ArrowRight' : 'ArrowLeft';
    if (!$('#overlay').hidden) {
      if (e.key === fwd) openOverlay(overlayIdx + 1);
      if (e.key === back) openOverlay(overlayIdx - 1);
      if (e.key === 'Enter') choose(round, round.options[overlayIdx]);
      return;
    }
    if (!round || showSummary) return;
    const idx = roundIndex(round.id);
    if (/^[1-9]$/.test(e.key) && round.options[e.key - 1]) {
      const btn = $$('[data-pick]')[e.key - 1];
      const r = btn.getBoundingClientRect();
      choose(round, round.options[e.key - 1], { clientX: r.left + r.width / 2, clientY: r.top });
    } else if (e.key === fwd && idx < data.rounds.length - 1) go(data.rounds[idx + 1].id);
    else if (e.key === back && idx > 0) go(data.rounds[idx - 1].id);
    else if (e.key === ' ') {
      e.preventDefault();
      const pi = round.options.findIndex((o) => o.id === picks()[round.id]?.option);
      openOverlay(Math.max(0, pi));
    }
  });

  // ---------- data + live reload ----------
  async function load({ announce = false } = {}) {
    const before = new Set(data.rounds.map((r) => r.id));
    const next = await fetch('/api/state').then((r) => r.json());
    if (!next.rounds) return toast('⚠️ ' + (next.error || ''), 5000);
    next.choices ||= { picks: {} };
    // Nothing new, or only our own pick coming back: keep the page (and its running previews) as it is.
    if (announce && JSON.stringify(next) === JSON.stringify(data)) return;
    data = next;
    render();
    if (announce) {
      const fresh = data.rounds.filter((r) => !before.has(r.id));
      if (fresh.length) toast(t('new.round', { title: L(fresh[fresh.length - 1], 'title') }), 4000);
    }
  }

  // Reloading would close the enlarged preview or drop the cursor from the note, so it waits for a calm moment.
  let behind = false;
  const busy = () => !$('#overlay').hidden || document.activeElement?.matches('textarea');
  function catchUp() {
    if (!behind || busy()) return;
    behind = false;
    load({ announce: true });
  }
  document.addEventListener('focusout', () => setTimeout(catchUp, 400)); // after the click that moved focus

  if (live) {
    let first = true;
    const es = new EventSource('/api/events');
    es.onmessage = () => {
      if (first) return (first = false);
      behind = true;
      catchUp();
    };
    es.onerror = () => toast(t('offline'), 5000);
  }

  window.addEventListener('hashchange', () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && id !== current && roundIndex(id) >= 0) go(id);
  });

  load();
})();
