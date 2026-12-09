/**
 * Lux Line — приём заявок с сайта и отправка мастерам в Telegram.
 * Работает на Cloudflare Workers (бесплатный тариф: 100 000 запросов в день).
 *
 * Почему через Worker: токен бота нельзя класть в код сайта, его увидит любой
 * и сможет писать от имени бота. Здесь токен хранится как секрет Cloudflare.
 *
 * Маршруты:
 *   POST /            — заявка с сайта → сообщение в группу мастеров
 *   POST /tg          — webhook Telegram: кнопки «Беру», «Готово», команда /id
 *   GET  /setup       — один раз подключить webhook (безопасно открывать много раз)
 *   GET  /            — проверка, что Worker жив
 *
 * Секрет (Settings → Variables): BOT_TOKEN. Переменная: CHAT_ID (id группы).
 * Секрет для webhook вычисляется из токена сам, отдельно задавать не нужно.
 * Переменная: ALLOWED_ORIGINS — адреса сайта через запятую.
 */

const HITS = new Map(); // простая защита от спама: не больше 5 заявок с IP за 10 минут

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : (allowed[0] || '*'),
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors } });

    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });

    if (url.pathname === '/tg' && req.method === 'POST') return handleTelegram(req, env);

    if (url.pathname === '/setup' && req.method === 'GET') {
      if (!env.BOT_TOKEN) return new Response('Сначала добавьте секрет BOT_TOKEN', { status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      const hook = `${url.origin}/tg`;
      const r = await tg(env, 'setWebhook', { url: hook, secret_token: await hookSecret(env), allowed_updates: ['message', 'callback_query'] });
      return new Response(r.ok ? `Готово: webhook подключён к ${hook}` : `Ошибка: ${JSON.stringify(r)}`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }

    if (url.pathname === '/' && req.method === 'GET') return new Response('Lux Line bot: OK', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

    if (url.pathname !== '/' || req.method !== 'POST') return json({ ok: false, error: 'not found' }, 404);

    // ---- заявка с сайта ----
    if (allowed.length && !allowed.includes(origin)) return json({ ok: false, error: 'origin' }, 403);

    const ip = req.headers.get('CF-Connecting-IP') || 'x';
    const now = Date.now();
    const hits = (HITS.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
    if (hits.length >= 5) return json({ ok: false, error: 'too many' }, 429);
    hits.push(now); HITS.set(ip, hits);

    let d;
    try { d = await req.json(); } catch { return json({ ok: false, error: 'bad json' }, 400); }
    if (d.website) return json({ ok: true }); // бот заполнил скрытое поле
    const phone = String(d.phone || '').replace(/[^\d+ ]/g, '').slice(0, 20);
    const name = clip(d.name, 60);
    if (!name || phone.replace(/\D/g, '').length < 10) return json({ ok: false, error: 'name/phone' }, 400);

    const lines = [
      '🚗 <b>Новая заявка с сайта</b>',
      '',
      `👤 ${esc(name)}`,
      `📞 ${esc(phone)}`,
      d.car ? `🚘 ${esc(clip(d.car, 80))}` : null,
      `🧽 ${esc(clip(d.service, 80))}`,
      `🗓 ${esc(clip(d.day, 40))}, ${esc(clip(d.time, 20))}`
    ];
    if (d.cart && Array.isArray(d.cart.items) && d.cart.items.length) {
      lines.push('', `🧾 <b>Заказ из калькулятора</b> (${esc(clip(d.cart.carType, 30))}):`);
      d.cart.items.slice(0, 25).forEach(i => lines.push(`• ${esc(clip(i.name, 80))} — ${money(i.price)}`));
      lines.push(`<b>Итого от ${money(d.cart.total)}</b>`);
    }
    if (d.comment) lines.push('', `💬 ${esc(clip(d.comment, 500))}`);
    lines.push('', `⏱ ${almatyTime()}`);

    const r = await tg(env, 'sendMessage', {
      chat_id: env.CHAT_ID,
      text: lines.filter(l => l !== null).join('\n'),
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: { inline_keyboard: [[{ text: '✋ Беру заявку', callback_data: 'take' }]] }
    });
    if (!r.ok) return json({ ok: false, error: 'telegram' }, 502);
    return json({ ok: true });
  }
};

// ---- кнопки в группе: кто взял заявку, кто закрыл ----
async function handleTelegram(req, env) {
  if (req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== await hookSecret(env)) return new Response('forbidden', { status: 403 });
  const u = await req.json().catch(() => ({}));

  // /id — узнать id группы при настройке
  if (u.message && typeof u.message.text === 'string' && /^\/id(@\w+)?$/.test(u.message.text.trim())) {
    await tg(env, 'sendMessage', { chat_id: u.message.chat.id, text: `ID этого чата: ${u.message.chat.id}` });
    return new Response('ok');
  }

  const cq = u.callback_query;
  if (!cq || !cq.message) return new Response('ok');
  if (String(cq.message.chat.id) !== String(env.CHAT_ID)) { await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id }); return new Response('ok'); }

  const who = cq.from.username ? '@' + cq.from.username : [cq.from.first_name, cq.from.last_name].filter(Boolean).join(' ');
  const base = cq.message.text ? rebuild(cq.message) : '';

  if (cq.data === 'take') {
    if (/✋ Взял:/.test(cq.message.text || '')) {
      await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Эту заявку уже взяли', show_alert: true });
      return new Response('ok');
    }
    await tg(env, 'editMessageText', {
      chat_id: cq.message.chat.id, message_id: cq.message.message_id, parse_mode: 'HTML', disable_web_page_preview: true,
      text: `${base}\n\n✋ Взял: <b>${esc(who)}</b> в ${almatyTime(true)}`,
      reply_markup: { inline_keyboard: [[{ text: '✅ Клиент записан', callback_data: 'done' }, { text: '↩️ Отказаться', callback_data: 'drop' }]] }
    });
    await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Заявка ваша. Позвоните клиенту.' });
  } else if (cq.data === 'done') {
    await tg(env, 'editMessageText', {
      chat_id: cq.message.chat.id, message_id: cq.message.message_id, parse_mode: 'HTML', disable_web_page_preview: true,
      text: `${base}\n\n✅ Записан, отметил <b>${esc(who)}</b> в ${almatyTime(true)}`
    });
    await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Отлично!' });
  } else if (cq.data === 'drop') {
    const clean = base.replace(/\n\n✋ Взял:.*$/s, '');
    await tg(env, 'editMessageText', {
      chat_id: cq.message.chat.id, message_id: cq.message.message_id, parse_mode: 'HTML', disable_web_page_preview: true,
      text: `${clean}\n\n↩️ ${esc(who)} вернул заявку, нужен другой мастер`,
      reply_markup: { inline_keyboard: [[{ text: '✋ Беру заявку', callback_data: 'take' }]] }
    });
    await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id });
  } else {
    await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id });
  }
  return new Response('ok');
}

// Восстановить текст сообщения с жирным шрифтом и ссылками (Telegram отдаёт текст и entities отдельно)
function rebuild(m) {
  const t = m.text || '';
  const ents = (m.entities || []).slice().sort((a, b) => a.offset - b.offset);
  // работаем в UTF-16, как Telegram
  let out = '', pos = 0;
  for (const e of ents) {
    if (e.offset < pos) continue;
    out += esc(t.slice(pos, e.offset));
    const part = esc(t.slice(e.offset, e.offset + e.length));
    if (e.type === 'bold') out += `<b>${part}</b>`;
    else if (e.type === 'text_link') out += `<a href="${esc(e.url)}">${part}</a>`;
    else if (e.type === 'phone_number' || e.type === 'url') out += part;
    else out += part;
    pos = e.offset + e.length;
  }
  return out + esc(t.slice(pos));
}

// Секрет webhook = SHA-256 от токена: знает только Telegram и этот Worker
async function hookSecret(env) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('luxline:' + env.BOT_TOKEN));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  return r.json().catch(() => ({ ok: false }));
}
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function clip(s, n) { return String(s == null ? '' : s).trim().slice(0, n); }
function money(n) { n = Number(n) || 0; return n.toLocaleString('ru-RU').replace(/ |,/g, ' ') + ' ₸'; }
function almatyTime(short) {
  const o = short ? { hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' };
  return new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Almaty', ...o }).format(new Date());
}
