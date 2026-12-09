/* Настройки сайта. Меняются без программиста. */
window.LUX_CONFIG = {
  // Адрес вашего Cloudflare Worker (см. docs/TELEGRAM-BOT.md).
  // Если пусто или бот недоступен, заявка уходит в WhatsApp с готовым текстом.
  endpoint: 'https://luxline-bot.a-alinur2904.workers.dev/',

  // Номер WhatsApp для запасного варианта, только цифры
  whatsapp: '77766777766',

  // Конец акции. Пусто = до конца текущего месяца. Пример: '2026-12-31T23:59:00+05:00'
  promoEnd: '',

  // Реальные фото. Ключ = CSS-селектор картинки, значение = ссылка на фото.
  // Пример: '.hero-bg img': 'img/hero.jpg'
  photos: {},

  // Фото «до/после» для трёх вкладок: [{before:'img/1-do.jpg', after:'img/1-posle.jpg'}, ...]
  beforeAfter: []
};
