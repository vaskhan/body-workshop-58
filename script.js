(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  requestAnimationFrame(() => document.body.classList.add('is-ready'));

  /* ---------- меню ---------- */
  const burger = $('#burger'), nav = $('#nav');
  const closeNav = () => { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(a => a.addEventListener('click', closeNav));

  /* ---------- появление блоков ---------- */
  const rv = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach(e => e.classList.add('is-in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(e => io.observe(e));
  }

  /* ---------- лента: пауза вне экрана ---------- */
  const ticker = $('.ticker');
  if (ticker && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => ticker.classList.toggle('is-off', !e.isIntersecting)).observe(ticker);
  }

  /* ---------- мобильная панель ---------- */
  const dock = $('#dock'), hero = $('.hero'), contacts = $('#contacts');
  if (dock && 'IntersectionObserver' in window) {
    let heroVis = true, contVis = false;
    const upd = () => dock.classList.toggle('is-on', !heroVis && !contVis);
    new IntersectionObserver(([e]) => { heroVis = e.isIntersecting; upd(); }, { threshold: 0.15 }).observe(hero);
    new IntersectionObserver(([e]) => { contVis = e.isIntersecting; upd(); }, { threshold: 0.2 }).observe(contacts);
  }

  /* ---------- до / после ---------- */
  const CASES = [
    { b: 'img/ba-rav4-before.jpg', a: 'img/ba-rav4-after.jpg', date: 'ноябрь 2023', t: 'Toyota RAV4 2021',
      p: 'Машину после ДТП начали делать в другом сервисе, клиенты забрали ее и привезли к нам полуразобранной, с запчастями в багажнике.',
      li: ['дефектовка и дозаказ запчастей', 'вытянули правый брызговик и переднюю панель', 'покрасили подкапотное пространство, капот, крыло, бампер', 'выставили зазоры, полная полировка'],
      url: 'https://vk.ru/wall227354648_149' },
    { b: 'img/ba-granta-before.jpg', a: 'img/ba-granta-after.jpg', date: 'май 2023', t: 'Lada Granta Cross',
      p: 'Удар в переднюю часть: капот, бампер, крыло, фара.',
      li: ['ремонт передней части', 'полировка всего кузова'],
      url: 'https://vk.ru/wall227354648_138' },
    { b: 'img/ba-audi-before.jpg', a: 'img/ba-audi-after.jpg', date: 'из альбома «Кузовной ремонт»', t: 'Audi A4',
      p: 'Крыло и бампер стояли белые, на черной машине. После ремонта — кузов в одном цвете.',
      li: ['ремонт и подготовка крыла и бампера', 'покраска в цвет кузова'],
      url: 'https://vk.ru/album227354648_266668170' }
  ];
  const ba = $('#ba');
  if (ba) {
    const clip = $('#baClip'), inner = $('#baInner'), handle = $('#baHandle');
    const imgA = $('#baAfter'), imgB = $('#baBefore');
    let W = ba.clientWidth, pos = 50, raf = 0;
    const paint = () => {
      raf = 0;
      clip.style.transform = `translateX(${pos - 100}%)`;
      inner.style.transform = `translateX(${100 - pos}%)`;
      handle.style.transform = `translateX(${(pos / 100) * W}px)`;
      ba.setAttribute('aria-valuenow', String(Math.round(pos)));
    };
    const set = p => { pos = Math.max(0, Math.min(100, p)); if (!raf) raf = requestAnimationFrame(paint); };
    if ('ResizeObserver' in window) new ResizeObserver(() => { W = ba.clientWidth; set(pos); }).observe(ba);
    else addEventListener('resize', () => { W = ba.clientWidth; set(pos); }, { passive: true });
    let left = 0;
    const fromX = x => set(((x - left) / W) * 100);

    let drag = false, decided = false, sx = 0, sy = 0;
    ba.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const r = ba.getBoundingClientRect(); left = r.left; W = r.width;
      drag = true; sx = e.clientX; sy = e.clientY;
      decided = e.pointerType === 'mouse';
      if (decided) { fromX(e.clientX); e.preventDefault(); }
      try { ba.setPointerCapture(e.pointerId); } catch (_) {}
    });
    ba.addEventListener('pointermove', e => {
      if (!drag) return;
      if (!decided) {
        const dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
        if (dx < 6 && dy < 6) return;
        if (dy > dx) { drag = false; return; } // вертикальный жест — скролл страницы
        decided = true;
      }
      fromX(e.clientX);
    });
    const end = e => {
      if (drag && !decided && e.type === 'pointerup') fromX(e.clientX); // тап — перенос шторки
      drag = false;
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => ba.addEventListener(t, end));
    ba.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { set(pos - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { set(pos + 5); e.preventDefault(); }
      if (e.key === 'Home') { set(0); e.preventDefault(); }
      if (e.key === 'End') { set(100); e.preventDefault(); }
    });
    set(50);

    // подсказка движением при первом показе
    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; io.disconnect();
        const t0 = performance.now();
        const step = t => {
          if (drag) return;
          const k = Math.min(1, (t - t0) / 1400);
          set(50 + Math.sin(k * Math.PI * 2) * 14 * (1 - k));
          if (k < 1) requestAnimationFrame(step);
        };
        setTimeout(() => requestAnimationFrame(step), 400);
      }, { threshold: 0.6 });
      io.observe(ba);
    }

    const caseBox = $('#baCase');
    $$('.ba-tab').forEach(tab => tab.addEventListener('click', () => {
      const c = CASES[+tab.dataset.case];
      $$('.ba-tab').forEach(t => { const on = t === tab; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); });
      imgA.src = c.a; imgB.src = c.b;
      imgA.loading = imgB.loading = 'eager';
      caseBox.innerHTML = `<p class="mono ba-case__date">${c.date}</p><h3>${c.t}</h3><p>${c.p}</p>
        <ul class="ticks">${c.li.map(x => `<li>${x}</li>`).join('')}</ul>
        <a class="link mono" href="${c.url}" target="_blank" rel="noopener">Пост в VK →</a>`;
      set(50);
    }));
    // подгрузить остальные пары заранее, когда браузер свободен
    const pre = () => CASES.slice(1).forEach(c => { [c.a, c.b].forEach(s => { const i = new Image(); i.src = s; }); });
    ('requestIdleCallback' in window) ? requestIdleCallback(pre, { timeout: 4000 }) : setTimeout(pre, 3000);
  }

  /* ---------- галерея: фильтр + «еще» ---------- */
  const items = $$('.gi');
  const moreBtn = $('#galMore');
  let filter = 'all', expanded = false;
  const applyGal = () => {
    items.forEach(it => {
      const okCat = filter === 'all' || it.dataset.c === filter;
      const okMore = filter !== 'all' || expanded || !it.classList.contains('is-more');
      it.hidden = !(okCat && okMore);
    });
    moreBtn.parentElement.hidden = filter !== 'all' || expanded;
  };
  $$('.flt').forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.f;
    $$('.flt').forEach(x => x.classList.toggle('is-on', x === b));
    applyGal();
  }));
  moreBtn.addEventListener('click', () => { expanded = true; applyGal(); });
  applyGal();

  /* ---------- лайтбокс ---------- */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbT = $('#lbT'), lbD = $('#lbD'), lbN = $('#lbN');
  let list = [], idx = 0, lastFocus = null;
  const show = i => {
    idx = (i + list.length) % list.length;
    const b = list[idx];
    lbImg.classList.add('is-load');
    const src = b.dataset.full;
    const im = new Image();
    im.onload = () => { if (list[idx] === b) { lbImg.src = src; lbImg.classList.remove('is-load'); } };
    im.src = src;
    lbImg.alt = b.querySelector('img').alt;
    lbT.textContent = b.dataset.t; lbD.textContent = b.dataset.d;
    lbN.textContent = `${idx + 1} / ${list.length}`;
    const nx = list[(idx + 1) % list.length]; if (nx) { const p = new Image(); p.src = nx.dataset.full; }
  };
  const open = btn => {
    list = items.filter(it => !it.hidden).map(it => it.querySelector('.gi__btn'));
    lastFocus = btn;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
    document.documentElement.style.overflow = 'hidden';
    show(list.indexOf(btn));
    $('#lbX').focus();
  };
  const close = () => {
    lb.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    setTimeout(() => { lb.hidden = true; }, reduce ? 0 : 220);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  $$('.gi__btn').forEach(b => b.addEventListener('click', () => open(b)));
  $('#lbX').addEventListener('click', close);
  $('#lbPrev').addEventListener('click', () => show(idx - 1));
  $('#lbNext').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb__fig')) close(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'Tab') { // удерживаем фокус внутри
      const f = [$('#lbX'), $('#lbPrev'), $('#lbNext')];
      const i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  // свайп
  let tx = null, ty = 0;
  lb.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { tx = e.clientX; ty = e.clientY; } });
  lb.addEventListener('pointerup', e => {
    if (tx === null) return;
    const dx = e.clientX - tx, dy = e.clientY - ty; tx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
  });
  lb.addEventListener('pointercancel', () => { tx = null; });

  /* ---------- оценка по фото ---------- */
  const NAMES = { fbumper: 'передний бампер', hood: 'капот', ffender: 'переднее крыло', fdoor: 'передняя дверь', rdoor: 'задняя дверь',
    sill: 'порог', rfender: 'заднее крыло / арка', roof: 'крыша', trunk: 'крышка багажника', rbumper: 'задний бампер', other: 'другое / несколько зон' };
  const parts = new Set();
  let damage = '', paintV = '';
  const zones = $$('.zone'), chips = $$('#parts .chip');
  zones.forEach(z => {
    z.setAttribute('tabindex', '0'); z.setAttribute('role', 'button');
    z.setAttribute('aria-label', NAMES[z.dataset.part]);
    z.setAttribute('aria-pressed', 'false');
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); t.textContent = NAMES[z.dataset.part]; z.appendChild(t);
  });
  const togglePart = p => { parts.has(p) ? parts.delete(p) : parts.add(p); renderEst(); };
  zones.forEach(z => {
    z.addEventListener('click', () => togglePart(z.dataset.part));
    z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePart(z.dataset.part); } });
  });
  chips.forEach(c => c.addEventListener('click', () => togglePart(c.dataset.part)));
  const radio = (sel, cb) => $$(sel).forEach(b => b.addEventListener('click', () => {
    $$(sel).forEach(x => x.setAttribute('aria-checked', String(x === b)));
    cb(b.dataset.v); renderEst();
  }));
  radio('#damage .chip', v => { damage = v; });
  radio('#paint .seg__b', v => { paintV = v; });

  const tParts = $('#tParts'), tDamage = $('#tDamage'), tPaint = $('#tPaint');
  const order = Object.keys(NAMES);
  const fill = (el, v) => { el.textContent = v || 'не выбрано'; el.classList.toggle('is-empty', !v); };
  const summary = () => {
    const pl = order.filter(p => parts.has(p)).map(p => NAMES[p]);
    let s = 'Здравствуйте! Хочу оценить кузовной ремонт по фото.';
    if (pl.length) s += `\nДетали: ${pl.join(', ')}.`;
    if (damage) s += `\nПовреждение: ${damage.toLowerCase()}.`;
    if (paintV) s += `\nПокраска: ${paintV}.`;
    return s + '\nФото прикладываю.';
  };
  const renderEst = () => {
    zones.forEach(z => { const on = parts.has(z.dataset.part); z.classList.toggle('is-on', on); z.setAttribute('aria-pressed', String(on)); });
    chips.forEach(c => c.setAttribute('aria-pressed', String(parts.has(c.dataset.part))));
    const pl = order.filter(p => parts.has(p)).map(p => NAMES[p]);
    fill(tParts, pl.length ? pl.join(', ').replace(/^./, m => m.toUpperCase()) : '');
    fill(tDamage, damage); fill(tPaint, paintV ? paintV.replace(/^./, m => m.toUpperCase()) : '');
    const txt = encodeURIComponent(summary());
    $('#sendWa').href = `https://wa.me/79048533578?text=${txt}`;
  };
  renderEst();

  const copyOk = $('#copyOk');
  $('#copyBtn').addEventListener('click', async () => {
    const s = summary();
    try { await navigator.clipboard.writeText(s); }
    catch (_) {
      const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (__) {} ta.remove();
    }
    copyOk.hidden = false; clearTimeout(copyOk._t); copyOk._t = setTimeout(() => { copyOk.hidden = true; }, 4000);
  });
  // VK и Telegram не принимают текст в ссылке — заодно копируем описание
  ['#sendVk', '#sendTg'].forEach(id => $(id).addEventListener('click', () => {
    if (navigator.clipboard) navigator.clipboard.writeText(summary()).then(() => { copyOk.hidden = false; }).catch(() => {});
  }));

  /* ---------- форма обратного звонка (без отправки) ---------- */
  const form = $('#cbForm');
  const phone = form.elements.phone;
  phone.addEventListener('input', () => {
    let d = phone.value.replace(/\D/g, '');
    if (!d) { phone.value = ''; return; }
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    let s = '+7';
    if (d.length > 1) s += ' ' + d.slice(1, 4);
    if (d.length > 4) s += ' ' + d.slice(4, 7);
    if (d.length > 7) s += '-' + d.slice(7, 9);
    if (d.length > 9) s += '-' + d.slice(9, 11);
    phone.value = s;
    phone.classList.remove('is-bad'); $('#cbErr').hidden = true;
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = phone.value.replace(/\D/g, '').length === 11;
    phone.classList.toggle('is-bad', !ok);
    $('#cbErr').hidden = ok;
    if (!ok) { phone.focus(); return; }
    $('#cbOk').hidden = false;
    form.querySelector('.cb__fields').hidden = true;
  });
})();
