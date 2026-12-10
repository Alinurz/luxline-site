/* Lux Line — логика сайта: калькулятор, панель заказа, прайс, до/после, запись */
(function () {
  'use strict';
  var CFG = window.LUX_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₸'; };

  /* ---------- ДАННЫЕ ПРАЙСА (из 2ГИС, тенге) ---------- */
  var CARS = [
    { name: 'Легковая', sub: 'седан, хэтчбек', svg: 'M4 26h64M8 26v-4l6-2 8-8h22l10 8 8 2v4M20 26a4 4 0 008 0M46 26a4 4 0 008 0' },
    { name: 'Кроссовер', sub: 'RAV4, Tucson', svg: 'M4 26h64M8 26v-6l4-2 8-8h26l10 8 6 2v6M20 26a4.5 4.5 0 009 0M45 26a4.5 4.5 0 009 0' },
    { name: 'Джип', sub: 'Prado, X5', svg: 'M4 26h64M8 26V16l4-2 6-8h30l8 8 6 2v10M19 26a5 5 0 0010 0M45 26a5 5 0 0010 0M20 14h28' },
    { name: 'Большой джип', sub: 'LC 300, Tahoe', svg: 'M2 26h68M5 26V14l4-2 5-7h36l9 7 6 2v12M17 26a5 5 0 0010 0M47 26a5 5 0 0010 0M14 12h40' },
    { name: 'Микроавтобус', sub: 'Starex, Sprinter', svg: 'M2 26h68M5 26V8l3-3h46l8 9 5 3v9M16 26a5 5 0 0010 0M48 26a5 5 0 0010 0M8 13h50' }
  ];
  var MAINS = [
    { id: 'complex', name: 'Комплекс', sub: 'кузов, салон, багажник, силикон, аромат', p: [7000, 8000, 9000, 10000, 10000] },
    { id: 'bodysalon', name: 'Кузов и салон', sub: 'наружная мойка и уборка салона', p: [6000, 7000, 8000, 9000, 9000] },
    { id: 'body', name: 'Кузов + силикон колёс', sub: 'быстрая наружная мойка', p: [4000, 5000, 6000, 7000, 8000] },
    { id: 'dry', name: 'Химчистка салона', sub: 'полная, от', p: [30000, 40000, 50000, 60000, 70000] }
  ];
  var EXTRAS = [
    { id: 'engine', name: 'Мойка двигателя', p: 6000 },
    { id: 'under', name: 'Мойка днища', p: 10000 },
    { id: 'polish', name: 'Полировка салона', p: 5000 },
    { id: 'leather', name: 'Кондиционер кожи', p: 5000 },
    { id: 'kesher', name: 'Консервация двигателя', p: 3000 },
    { id: 'tar', name: 'Удаление гудрона', p: 1000 },
    { id: 'glass', name: 'Очистка стёкол от наклеек', p: 1000 },
    { id: 'tires', name: 'Силикон шин', p: 1200 }
  ];
  var PARTS = [
    { id: 'ceiling', name: 'Потолок', p: 7000, max: 1 },
    { id: 'floor', name: 'Напольное покрытие', p: 7000, max: 1 },
    { id: 'seat', name: 'Сиденье', p: 5000, max: 9, unit: 'шт' },
    { id: 'door', name: 'Дверь', p: 2000, max: 5, unit: 'шт' },
    { id: 'trunk', name: 'Багажник', p: 5000, max: 1 },
    { id: 'panel', name: 'Панель', p: 4000, max: 1 },
    { id: 'mats', name: 'Полики', p: 2000, max: 1 },
    { id: 'belts', name: 'Ремни безопасности', p: 2000, max: 1 },
    { id: 'seals', name: 'Силикон проёмов (зима)', p: 300, max: 6, unit: 'шт' }
  ];
  var PRICE_LIST = [
    { title: 'Мойка по типу авто', note: '5 типов', head: ['Услуга', 'Легковая', 'Кроссовер', 'Джип', 'Бол. джип', 'Микроавтобус'],
      rows: MAINS.map(function (m) { return [m.name + (m.id === 'dry' ? ', от' : '')].concat(m.p.map(fmt)); }) },
    { title: 'Химчистка по частям', note: 'цены от', head: ['Что чистим', 'Цена'],
      rows: [['Потолок', 7000], ['Напольное покрытие', 7000], ['Сиденье (1 шт)', 5000], ['Багажник', 5000], ['Панель', 4000], ['Дверь (1 шт)', 2000], ['Полики', 2000], ['Ремни безопасности', 2000]].map(function (r) { return [r[0], 'от ' + fmt(r[1])]; }) },
    { title: 'Дополнительные услуги', note: 'для любого авто', head: ['Услуга', 'Цена'],
      rows: [['Мойка двигателя', 'от 6 000 ₸'], ['Мойка днища', 'от 10 000 ₸'], ['Консервация двигателя', '3 000–5 000 ₸'], ['Полировка салона', 'от 5 000 ₸'], ['Кондиционер кожаных поверхностей', 'от 5 000 ₸'], ['Силикон шин', '1 200 ₸'], ['Силикон проёмов, зимой (1 проём)', '300 ₸'], ['Удаление гудрона', 'от 1 000 ₸'], ['Очистка стёкол от надписей и скотча', 'от 1 000 ₸'], ['Повышенное загрязнение', 'от 1 000 ₸']] },
    { title: 'Генеральная уборка салона', note: 'мыльный раствор', head: ['Авто', 'Цена'],
      rows: [['Легковая', 'от 5 000 ₸'], ['Джип', 'от 7 000 ₸']] },
    { title: 'Мото-транспорт', note: '', head: ['Услуга', 'Цена'], rows: [['Мойка мотоцикла', 'от 2 000 ₸']] }
  ];

  /* ---------- СОСТОЯНИЕ ---------- */
  var KEY = 'luxline-cart-v1';
  var st = { car: 0, main: null, extras: {}, parts: {} };
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved && typeof saved.car === 'number') st = saved; } catch (e) {}
  st.extras = st.extras || {}; st.parts = st.parts || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  function items() {
    var out = [];
    if (st.main) { var m = MAINS.filter(function (x) { return x.id === st.main; })[0]; if (m) out.push({ kind: 'main', id: m.id, name: m.name, price: m.p[st.car] }); }
    EXTRAS.forEach(function (x) { if (st.extras[x.id]) out.push({ kind: 'extra', id: x.id, name: x.name, price: x.p }); });
    PARTS.forEach(function (x) { var q = st.parts[x.id] || 0; if (q) out.push({ kind: 'part', id: x.id, name: 'Химчистка: ' + x.name.toLowerCase() + (q > 1 ? ' × ' + q : ''), price: x.p * q }); });
    return out;
  }
  function total() { return items().reduce(function (s, i) { return s + i.price; }, 0); }

  /* ---------- РЕНДЕР КАЛЬКУЛЯТОРА ---------- */
  var carsEl = $('#cars'), mainsEl = $('#mains'), extrasEl = $('#extras'), partsEl = $('#parts');

  CARS.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'car'; b.setAttribute('role', 'radio');
    b.innerHTML = '<svg viewBox="0 0 72 32" aria-hidden="true"><path d="' + c.svg + '" stroke-linecap="round" stroke-linejoin="round"/></svg><b>' + c.name + '</b><small>' + c.sub + '</small>';
    b.addEventListener('click', function () { st.car = i; update(true); });
    carsEl.appendChild(b);
  });
  MAINS.forEach(function (m) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio'); b.dataset.id = m.id;
    b.innerHTML = '<b>' + m.name + '</b><small>' + m.sub + '</small><span class="pr"></span>';
    b.addEventListener('click', function () {
      var was = st.main === m.id; st.main = was ? null : m.id; update();
      if (!was) { toast('Добавлено: ' + m.name); bump(); }
    });
    mainsEl.appendChild(b);
  });
  EXTRAS.forEach(function (x) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'opt chk'; b.dataset.id = x.id;
    b.innerHTML = '<b>' + x.name + '</b><small></small><span class="pr">' + (x.id === 'kesher' ? 'от ' : '') + fmt(x.p) + '</span>';
    b.addEventListener('click', function () {
      st.extras[x.id] = !st.extras[x.id]; update();
      if (st.extras[x.id]) { toast('Добавлено: ' + x.name); bump(); }
    });
    extrasEl.appendChild(b);
  });
  PARTS.forEach(function (x) {
    var d = document.createElement('div');
    d.className = 'part'; d.dataset.id = x.id;
    d.innerHTML = '<div><b>' + x.name + '</b><small>' + fmt(x.p) + (x.unit ? ' / ' + x.unit : '') + '</small></div>' +
      '<div class="qty"><button type="button" aria-label="Меньше">−</button><span>0</span><button type="button" aria-label="Больше">+</button></div>';
    var bs = d.querySelectorAll('button');
    bs[0].addEventListener('click', function () { st.parts[x.id] = Math.max(0, (st.parts[x.id] || 0) - 1); update(); });
    bs[1].addEventListener('click', function () {
      var q = st.parts[x.id] || 0; if (q >= x.max) { toast(x.max === 1 ? 'Уже в заказе' : 'Максимум ' + x.max); return; }
      st.parts[x.id] = q + 1; update(); toast('Добавлено: ' + x.name); bump();
    });
    partsEl.appendChild(d);
  });

  /* ---------- ПАНЕЛЬ ЗАКАЗА ---------- */
  var cart = $('#cart'), cartBar = $('#cartBar'), cartList = $('#cartList'), cartCount = $('#cartCount'), cartShade = $('#cartShade');
  function setOpen(o) {
    cart.classList.toggle('open', o);
    cartBar.setAttribute('aria-expanded', o ? 'true' : 'false');
  }
  cartBar.addEventListener('click', function () { setOpen(!cart.classList.contains('open')); });
  cartShade.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setOpen(false); closeNav(); } });
  $$('[data-open-cart]').forEach(function (b) { b.addEventListener('click', function () { if (items().length) setOpen(true); else toast('Сначала выберите услугу'); }); });
  $('#cartClear').addEventListener('click', function () { st.main = null; st.extras = {}; st.parts = {}; update(); setOpen(false); toast('Заказ очищен'); });

  cartList.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-rm]'); if (!b) return;
    var k = b.dataset.rm.split(':');
    if (k[0] === 'main') st.main = null; else if (k[0] === 'extra') delete st.extras[k[1]]; else delete st.parts[k[1]];
    update();
  });

  function bump() { var ic = $('.cart-ic'); ic.classList.remove('bump'); void ic.offsetWidth; ic.classList.add('bump'); }

  /* плавный счётчик суммы */
  var shown = 0, animId;
  function animateSum(to) {
    cancelAnimationFrame(animId);
    var from = shown, t0 = performance.now(), dur = 550;
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3);
      shown = from + (to - from) * k;
      $$('[data-sum]').forEach(function (el) { el.textContent = fmt(shown); });
      if (k < 1) animId = requestAnimationFrame(step);
    })(t0);
  }

  function update(carChanged) {
    $$('.car', carsEl).forEach(function (b, i) { b.setAttribute('aria-checked', i === st.car ? 'true' : 'false'); });
    $$('.opt', mainsEl).forEach(function (b) {
      var m = MAINS.filter(function (x) { return x.id === b.dataset.id; })[0];
      b.setAttribute('aria-checked', st.main === m.id ? 'true' : 'false');
      var pr = b.querySelector('.pr'); pr.textContent = (m.id === 'dry' ? 'от ' : '') + fmt(m.p[st.car]);
      if (carChanged) { pr.classList.remove('flip'); void pr.offsetWidth; pr.classList.add('flip'); }
    });
    $$('.opt', extrasEl).forEach(function (b) { b.setAttribute('aria-pressed', st.extras[b.dataset.id] ? 'true' : 'false'); });
    $$('.part', partsEl).forEach(function (d) { var q = st.parts[d.dataset.id] || 0; d.querySelector('.qty span').textContent = q; d.classList.toggle('on', q > 0); });

    var its = items(), sum = total();
    cart.dataset.empty = its.length ? '0' : '1';
    document.body.classList.toggle('has-cart', its.length > 0);
    if (!its.length) setOpen(false);
    cartCount.textContent = its.length;
    $('#cartCar').textContent = 'Автомобиль: ' + CARS[st.car].name;
    cartList.innerHTML = its.map(function (i) {
      return '<li><span>' + i.name + '</span><b>' + fmt(i.price) + '</b><button type="button" aria-label="Убрать" data-rm="' + i.kind + ':' + i.id + '">✕</button></li>';
    }).join('');
    $$('[data-count]').forEach(function (el) { el.textContent = its.length ? plural(its.length) + ' · ' + CARS[st.car].name : 'Ничего не выбрано'; });
    animateSum(sum);
    renderFormCart();
    save();
  }
  function plural(n) { var a = n % 10, b = n % 100; return n + (a === 1 && b !== 11 ? ' услуга' : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? ' услуги' : ' услуг'); }

  /* ссылки «Посчитать» из карточек услуг */
  $$('[data-calc]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.dataset.calc;
      if (v.indexOf('extra:') === 0) { st.extras[v.slice(6)] = true; }
      else { var m = MAINS.filter(function (x) { return x.name === v; })[0]; if (m) st.main = m.id; }
      update(); bump();
    });
  });

  /* ---------- ПРАЙС ---------- */
  function plTable(head, rows, cls) {
    return '<table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }
  function plMobile(g, ci) {
    return plTable([g.head[0], g.head[ci + 1]], g.rows.map(function (r) { return [r[0], r[ci + 1]]; }));
  }
  $('#priceList').innerHTML = PRICE_LIST.map(function (g, gi) {
    var body;
    if (g.head.length > 2) {
      /* широкая таблица: на ПК целиком, на телефоне выбор типа авто + 2 колонки без прокрутки */
      body = plTable(g.head, g.rows, 'pl-wide') +
        '<div class="pl-narrow"><div class="pl-cars">' + g.head.slice(1).map(function (h, i) { return '<button type="button"' + (i === 0 ? ' class="on"' : '') + ' data-ci="' + i + '">' + h + '</button>'; }).join('') + '</div>' +
        '<div class="pl-m" data-g="' + gi + '">' + plMobile(g, 0) + '</div></div>';
    } else body = plTable(g.head, g.rows);
    return '<details class="pl reveal"' + (gi === 0 ? ' open' : '') + '><summary><span>' + g.title + (g.note ? '<small>' + g.note + '</small>' : '') + '</span></summary><div class="pl-body">' + body + '</div></details>';
  }).join('');
  $$('.pl-cars button').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('.pl-narrow'), m = $('.pl-m', box);
      $$('button', box).forEach(function (x) { x.classList.toggle('on', x === b); });
      m.innerHTML = plMobile(PRICE_LIST[+m.dataset.g], +b.dataset.ci);
    });
  });

  /* ---------- ДО / ПОСЛЕ ---------- */
  var ba = $('#ba'), range = $('.ba-range', ba);
  /* настоящие фото: CFG.beforeAfter = [{ before: 'url', after: 'url' }] заменяют рисунок */
  var pair = Array.isArray(CFG.beforeAfter) && CFG.beforeAfter[0];
  if (pair && pair.before && pair.after) {
    $('.ba-art-after', ba).innerHTML = '<img alt="После" src="' + pair.after + '">';
    $('.ba-art-before', ba).innerHTML = '<img alt="До" src="' + pair.before + '">';
    var exb = $('.ex-ba', ba); if (exb) exb.parentNode.removeChild(exb);
  }
  range.addEventListener('input', function () { ba.style.setProperty('--pos', range.value + '%'); });
  /* подсказка: ползунок сам «покачивается», когда блок появляется */
  var baHinted = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es, o) {
    es.forEach(function (e) {
      if (!e.isIntersecting || baHinted) return; baHinted = true; o.disconnect();
      var seq = [50, 25, 75, 50], i = 0;
      (function go() { if (i >= seq.length) return; ba.style.transition = ''; ba.style.setProperty('--pos', seq[i] + '%'); range.value = seq[i]; i++; setTimeout(go, 450); })();
    });
  }, { threshold: .6 }).observe(ba);

  /* ---------- ФОТО В УСЛУГАХ: листание ---------- */
  $$('.svc-car').forEach(function (car) {
    var track = $('.svc-track', car), imgs = $$('img', track), dots = $('.svc-dots', car);
    if (imgs.length < 2) { car.classList.add('single'); return; }
    dots.innerHTML = imgs.map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('');
    var cur = 0;
    function idx() { return Math.round(track.scrollLeft / track.clientWidth); }
    function go(i) { i = (i + imgs.length) % imgs.length; track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }); }
    track.addEventListener('scroll', function () {
      var i = idx(); if (i === cur) return; cur = i;
      $$('i', dots).forEach(function (d, k) { d.classList.toggle('on', k === i); });
    }, { passive: true });
    $('.prev', car).addEventListener('click', function () { go(idx() - 1); });
    $('.next', car).addEventListener('click', function () { go(idx() + 1); });
  });

  /* ---------- ЗАПИСЬ ---------- */
  var form = $('#bookForm'), daySel = $('#daySel'), timeSel = $('#timeSel'), svcSel = $('#svcSelect');
  var MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  var WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  for (var i = 0; i < 7; i++) {
    var d = new Date(); d.setDate(d.getDate() + i);
    var o = document.createElement('option');
    o.value = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    o.textContent = (i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : WD[d.getDay()]) + ', ' + d.getDate() + ' ' + MON[d.getMonth()];
    daySel.appendChild(o);
  }
  function fillTimes() {
    timeSel.innerHTML = '<option value="Любое">Любое время</option>';
    var now = new Date(), today = daySel.selectedIndex === 0;
    for (var h = 8; h < 23; h++) for (var m = 0; m < 60; m += 30) {
      if (h === 22 && m === 30) continue;
      if (today && (h * 60 + m) < now.getHours() * 60 + now.getMinutes() + 30) continue;
      var t = ('0' + h).slice(-2) + ':' + ('0' + m).slice(-2);
      var o = document.createElement('option'); o.value = o.textContent = t; timeSel.appendChild(o);
    }
  }
  daySel.addEventListener('change', fillTimes); fillTimes();

  var CALC_OPT = 'По калькулятору';
  function renderFormCart() {
    var fc = $('#formCart'), its = items();
    var opt = $$('option', svcSel).filter(function (o) { return o.value === CALC_OPT; })[0];
    if (!its.length) { fc.hidden = true; if (opt) { opt.remove(); svcSel.selectedIndex = 0; } return; }
    fc.hidden = false;
    fc.innerHTML = '<b>Ваш заказ из калькулятора</b> · ' + CARS[st.car].name + '<ul>' + its.map(function (i) { return '<li>• ' + i.name + ' — ' + fmt(i.price) + '</li>'; }).join('') + '</ul>Итого от <b>' + fmt(total()) + '</b>';
    if (!opt) { opt = document.createElement('option'); opt.value = opt.textContent = CALC_OPT; svcSel.insertBefore(opt, svcSel.firstChild); }
    svcSel.value = CALC_OPT;
  }
  $$('[data-book-cart]').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); renderFormCart(); setTimeout(function () { form.name.focus({ preventScroll: true }); }, 700); }); });
  $$('[data-prefill]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.dataset.prefill;
      var o = $$('option', svcSel).filter(function (x) { return x.value === v; })[0];
      if (!o) { o = document.createElement('option'); o.value = o.textContent = v; svcSel.appendChild(o); }
      svcSel.value = v;
    });
  });

  /* маска телефона */
  form.phone.addEventListener('input', function () {
    var d = form.phone.value.replace(/\D/g, '');
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d && d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    var r = d ? '+7' : '';
    if (d.length > 1) r += ' ' + d.slice(1, 4);
    if (d.length > 4) r += ' ' + d.slice(4, 7);
    if (d.length > 7) r += ' ' + d.slice(7, 9);
    if (d.length > 9) r += ' ' + d.slice(9, 11);
    form.phone.value = r;
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = false;
    [form.name, form.phone].forEach(function (f) { f.classList.remove('bad'); });
    if (form.name.value.trim().length < 2) { form.name.classList.add('bad'); bad = true; }
    if (form.phone.value.replace(/\D/g, '').length !== 11) { form.phone.classList.add('bad'); bad = true; }
    if (bad) { toast('Проверьте имя и телефон'); return; }
    if (form.website.value) return; // бот-ловушка

    var its = items();
    var data = {
      name: form.name.value.trim(), phone: form.phone.value, car: form.car.value.trim(),
      service: svcSel.value, day: daySel.options[daySel.selectedIndex].text, time: timeSel.value,
      comment: form.comment.value.trim(),
      cart: svcSel.value === CALC_OPT ? { carType: CARS[st.car].name, items: its.map(function (i) { return { name: i.name, price: i.price }; }), total: total() } : null,
      page: location.href
    };
    var btn = $('#bookBtn'); btn.disabled = true; btn.textContent = 'Отправляем…';

    var done = function (ok, viaWa) {
      btn.disabled = false; btn.textContent = 'Отправить заявку';
      if (!ok) { toast('Не получилось отправить. Откроем WhatsApp'); openWa(data); return; }
      $('#okText').textContent = viaWa ? 'Мы открыли WhatsApp с готовым сообщением, нажмите «Отправить».' : 'Мастера уже видят её в Telegram. Скоро перезвоним и подтвердим время.';
      $('#formOk').hidden = false;
    };

    if (CFG.endpoint) {
      var ctl = window.AbortController ? new AbortController() : null;
      var to = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { clearTimeout(to); return r.json().catch(function () { return {}; }).then(function (j) { done(r.ok && j.ok !== false, false); }); })
        .catch(function () { clearTimeout(to); done(false); });
    } else {
      openWa(data); done(true, true);
    }
  });
  $('#okAgain').addEventListener('click', function () { $('#formOk').hidden = true; form.reset(); fillTimes(); renderFormCart(); });

  function openWa(d) {
    var lines = ['Здравствуйте! Хочу записаться.', 'Имя: ' + d.name, 'Телефон: ' + d.phone];
    if (d.car) lines.push('Авто: ' + d.car);
    lines.push('Услуга: ' + d.service, 'Когда: ' + d.day + ', ' + d.time);
    if (d.cart) { lines.push('Заказ (' + d.cart.carType + '):'); d.cart.items.forEach(function (i) { lines.push('• ' + i.name + ' — ' + fmt(i.price)); }); lines.push('Итого от ' + fmt(d.cart.total)); }
    if (d.comment) lines.push('Комментарий: ' + d.comment);
    window.open('https://wa.me/' + (CFG.whatsapp || '77766777766') + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  }

  /* ---------- ТАЙМЕР АКЦИИ ---------- */
  function tick() {
    var now = new Date(), end = CFG.promoEnd ? new Date(CFG.promoEnd) : new Date(now.getFullYear(), now.getMonth() + 1, 1);
    var s = Math.max(0, Math.floor((end - now) / 1000));
    var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    for (var k in v) { var el = $('[data-t="' + k + '"]'); if (el) el.textContent = ('0' + v[k]).slice(-2); }
  }
  tick(); setInterval(tick, 1000);

  /* ---------- ОТКРЫТО СЕЙЧАС (время Алматы) ---------- */
  (function () {
    var el = $('#openNow'); if (!el) return;
    var h;
    try { h = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Almaty', hour: '2-digit', hour12: false }).format(new Date()); } catch (e) { h = new Date().getHours(); }
    var open = h >= 8 && h < 23;
    el.textContent = open ? '● сейчас открыто' : '● сейчас закрыто';
    el.className = 'open-now ' + (open ? 'y' : 'n');
  })();
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- МЕНЮ, ШАПКА, АНИМАЦИИ ---------- */
  var burger = $('#burger'), nav = $('#nav');
  function closeNav() { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () { var o = !nav.classList.contains('open'); nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });

  var hdr = $('#hdr');
  var onScroll = function () { hdr.classList.toggle('scrolled', scrollY > 20); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    // лёгкая «лесенка» для элементов в одной сетке
    $$('.reveal').forEach(function (el) {
      var sib = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
      var idx = sib.indexOf(el); if (idx > 0) el.style.setProperty('--d', Math.min(idx, 5) * 0.08 + 's');
      io.observe(el);
    });
    var links = $$('.nav a[href^="#"]:not(.btn)');
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('act', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { so.observe(s); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); }

  /* фото: если картинка не загрузилась, показываем красивый фон вместо «битой» иконки */
  $$('img[data-fallback]').forEach(function (img) {
    var f = function () { img.classList.add('broken'); };
    if (img.complete && !img.naturalWidth) f(); else img.addEventListener('error', f);
  });

  /* подмена фото из config.js (когда будут реальные фото Lux Line) */
  if (CFG.photos) Object.keys(CFG.photos).forEach(function (sel) {
    var img = $(sel); if (img && CFG.photos[sel]) { img.src = CFG.photos[sel]; var ex = img.parentElement.querySelector('.ex'); if (ex) ex.remove(); }
  });

  /* ---------- ГАЛЕРЕЯ: просмотр крупно ---------- */
  var gal = $$('.gi'), lb = $('#lb'), lbImg = $('img', lb), lbC = $('.lb-c', lb), gi = 0;
  function lbShow(i) {
    gi = (i + gal.length) % gal.length;
    lbImg.classList.remove('in'); lbImg.src = gal[gi].dataset.full; lbImg.alt = $('img', gal[gi]).alt;
    lbImg.onload = function () { lbImg.classList.add('in'); };
    lbC.textContent = (gi + 1) + ' / ' + gal.length + ' · ' + lbImg.alt;
  }
  function lbOpen(i) { lb.hidden = false; document.body.style.overflow = 'hidden'; requestAnimationFrame(function () { lb.classList.add('on'); }); lbShow(i); }
  function lbClose() { lb.classList.remove('on'); document.body.style.overflow = ''; setTimeout(function () { lb.hidden = true; }, 300); }
  gal.forEach(function (b, i) { b.addEventListener('click', function () { lbOpen(i); }); });
  $('.lb-x', lb).addEventListener('click', lbClose);
  $('.lb-p', lb).addEventListener('click', function (e) { e.stopPropagation(); lbShow(gi - 1); });
  $('.lb-n', lb).addEventListener('click', function (e) { e.stopPropagation(); lbShow(gi + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
  document.addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowLeft') lbShow(gi - 1); if (e.key === 'ArrowRight') lbShow(gi + 1); });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) lbShow(gi + (dx < 0 ? 1 : -1)); tx = null; });

  /* ---------- ТОСТ ---------- */
  var tEl = $('#toast'), tT;
  function toast(msg) { tEl.textContent = msg; tEl.classList.add('on'); clearTimeout(tT); tT = setTimeout(function () { tEl.classList.remove('on'); }, 1600); }

  update();
})();
