// The Mini App. One page, three ways in, and the server decides who you are every time:
//   inside Telegram  Authorization: tma <initData>   (Telegram signed this launch)
//   Login Widget     Authorization: Bearer <token>   (Telegram signed the login; we issued the token)
//   Cloudflare PIN   Authorization: Bearer <token>   (Access proved the email; /link proved the account)
// Nothing here is trusted by the server: initDataUnsafe is for display only, and the token is just a key.
'use strict';

const tg = window.Telegram && window.Telegram.WebApp;
const inTelegram = Boolean(tg && tg.initData);
const meta = (name) => (document.querySelector(`meta[name="${name}"]`) || {}).content || '';
const BOT = meta('tg-bot');
const BOT_ID = meta('tg-bot-id');
// Where the server side is: this origin's /tg/api/ (Cloudflare), or tgcloud's endpoints (app<id>.tgcloud.ai).
// tgcloud has no web login: there the page works inside Telegram only.
const TGCLOUD = meta('tg-api') === 'tgcloud';
const KEY = 'workers-lab.session';

const lang = ((inTelegram && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code) || navigator.language || 'en')
  .toLowerCase().startsWith('tr') ? 'tr' : 'en';

const TEXT = {
  tr: {
    eyebrow: 'Görünmeyen Duvarlar', title: 'Kimliğin bir adres değil, bir imza.', loading: 'Yükleniyor…',
    login_lead: 'Tarayıcıdan giriş için iki yol var. İkisinde de parolayı biz tutmuyoruz.',
    login_telegram: 'Telegram ile giriş', login_pin: 'Cloudflare PIN ile giriş',
    login_note: 'PIN: Cloudflare e-postana tek kullanımlık bir kod yollar. İlk seferde e-postanı Telegram hesabına bağlarsın.',
    open_bot: 'Telegram\'da aç',
    link_lead: 'E-postan doğrulandı ama henüz bir Telegram hesabına bağlı değil. Bota /link yaz ve gelen 8 haneli kodu buraya gir.',
    link_submit: 'Bağla', reminders: 'Bekleyen hatırlatıcılar', none: 'Yok.', logout: 'Çıkış yap',
    hello: 'Merhaba, {name}',
    f_id: 'id', f_username: 'kullanıcı adı', f_via: 'kanıt', f_email: 'e-posta', f_since: 'ilk görülme', f_tz: 'saat dilimi',
    via_miniapp: 'Telegram initData (bu açılış imzalı)', via_telegram: 'Telegram Login Widget', via_pin: 'Cloudflare Access PIN',
    err_session: 'Oturumun bitti. Yeniden giriş yap.', err_generic: 'Bir şeyler ters gitti.',
    err_no_bot: 'Bot adı ayarlı değil (BOT_USERNAME).',
    telegram_only: 'Bu sayfa yalnızca Telegram\'ın içinde açılır. Kimliğini Telegram imzalar.',
  },
  en: {
    eyebrow: 'Invisible Walls', title: 'Your identity is a signature, not an address.', loading: 'Loading…',
    login_lead: 'Two ways to sign in from a browser. Neither keeps a password here.',
    login_telegram: 'Sign in with Telegram', login_pin: 'Sign in with a Cloudflare PIN',
    login_note: 'PIN: Cloudflare mails you a one-time code. The first time, you link your email to your Telegram account.',
    open_bot: 'Open in Telegram',
    link_lead: 'Your email is proven but not linked to a Telegram account yet. Send /link to the bot and type the 8-digit code here.',
    link_submit: 'Link', reminders: 'Pending reminders', none: 'None.', logout: 'Sign out',
    hello: 'Hello, {name}',
    f_id: 'id', f_username: 'username', f_via: 'proof', f_email: 'email', f_since: 'first seen', f_tz: 'time zone',
    via_miniapp: 'Telegram initData (this launch is signed)', via_telegram: 'Telegram Login Widget', via_pin: 'Cloudflare Access PIN',
    err_session: 'Your session ended. Sign in again.', err_generic: 'Something went wrong.',
    err_no_bot: 'The bot name is not set (BOT_USERNAME).',
    telegram_only: 'This page opens inside Telegram only. Telegram signs who you are.',
  },
}[lang];
const t = (key, params = {}) => (TEXT[key] || key).replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''));

const $ = (id) => document.getElementById(id);
function show(id) {
  for (const s of ['loading', 'login', 'link', 'me']) $(s).hidden = s !== id;
}
function fail(message) {
  $('error').textContent = message;
  $('error').hidden = !message;
}

// A PIN login comes back with the token, or with "link first", in the fragment. Read it, then wipe it from the address bar.
const fragment = new URLSearchParams(location.hash.slice(1));
if (fragment.get('token')) sessionStorage.setItem(KEY, fragment.get('token'));
const needsLink = fragment.get('pin') === 'link';
if (location.hash) history.replaceState(null, '', location.pathname + location.search);

function authorization() {
  if (inTelegram) return `tma ${tg.initData}`;
  const token = sessionStorage.getItem(KEY);
  return token ? `Bearer ${token}` : null;
}

class CallError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

/** tgcloud: the platform sends the init data and checks it before the endpoint runs. */
function serverlessCall(name, input) {
  return new Promise((resolve, reject) => {
    tg.Serverless.call(name, input, (err, result) => {
      if (!err) return resolve(result);
      reject(new CallError(err.type === 'UNAUTHORIZED' ? 401 : 400, err.message || t('err_generic')));
    });
  });
}

/** Like tgcloud's Telegram.WebApp.Serverless.call(name, input), as a promise: POST /tg/api/<name>. */
async function call(name, input = {}) {
  if (TGCLOUD) return serverlessCall(name, input);
  const res = await fetch(`/tg/api/${encodeURIComponent(name)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: authorization() || '' },
    body: JSON.stringify(input),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new CallError(res.status, body.title || t('err_generic'));
  return body.result;
}

async function post(path, payload, headers = {}) {
  const res = await fetch(path, {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new CallError(res.status, body.title || t('err_generic'));
  return body;
}

function row(dl, key, value) {
  if (value === null || value === undefined || value === '') return;
  const dt = document.createElement('dt');
  const dd = document.createElement('dd');
  dt.textContent = t(key);
  dd.textContent = String(value);
  dl.append(dt, dd);
}

const when = (unix) => new Date(unix * 1000).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
const offset = (min) => `UTC${min < 0 ? '−' : '+'}${String(Math.floor(Math.abs(min) / 60)).padStart(2, '0')}:${String(Math.abs(min) % 60).padStart(2, '0')}`;

async function showMe() {
  show('loading');
  try {
    const [p, r] = await Promise.all([
      call('getProfile'),
      TGCLOUD
        ? null
        : call('listReminders', { limit: 20 }).catch((e) => (e instanceof CallError && e.status === 404 ? null : Promise.reject(e))),
    ]);
    const showReminders = Boolean(r);
    $('reminders-title').hidden = !showReminders;
    $('reminders').hidden = !showReminders;
    sessionStorage.setItem(`${KEY}.via`, p.via);
    $('hello').textContent = t('hello', { name: p.name });
    const dl = $('profile');
    dl.replaceChildren();
    row(dl, 'f_id', p.id);
    row(dl, 'f_username', p.username ? `@${p.username}` : null);
    row(dl, 'f_via', t(`via_${p.via}`));
    row(dl, 'f_email', p.email);
    row(dl, 'f_since', p.since ? when(p.since) : null);
    row(dl, 'f_tz', offset(p.tzOffset || 0));

    const ul = $('reminders');
    ul.replaceChildren();
    if (r) {
      for (const rem of r.reminders) {
        const li = document.createElement('li');
        const text = document.createElement('span');
        const due = document.createElement('span');
        text.textContent = rem.text;
        due.textContent = when(rem.due_at);
        due.className = 'muted';
        li.append(text, due);
        ul.append(li);
      }
      if (!r.reminders.length) {
        const li = document.createElement('li');
        li.textContent = t('none');
        li.className = 'muted';
        ul.append(li);
      }
    }
    $('logout').hidden = inTelegram;
    show('me');
  } catch (e) {
    if (!inTelegram && e.status === 401) {
      sessionStorage.removeItem(KEY);
      fail(t('err_session'));
      return show('login');
    }
    fail(e.message);
    show(inTelegram ? null : 'login'); // inside Telegram: the title and the error, not an empty profile
  }
}

/** telegram-widget.js, loaded only when needed. Telegram.Login.auth opens Telegram's own login window. */
function loadWidget() {
  if (window.Telegram && window.Telegram.Login) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://telegram.org/js/telegram-widget.js?22';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(t('err_generic')));
    document.head.append(s);
  });
}

async function telegramLogin() {
  fail('');
  if (!BOT_ID) return fail(t('err_no_bot'));
  $('tg-login').disabled = true;
  try {
    await loadWidget();
    const user = await new Promise((resolve) => {
      window.Telegram.Login.auth({ bot_id: BOT_ID, request_access: 'write', lang }, resolve);
    });
    if (!user) return; // the window was closed
    const { token } = await post('/tg/auth/telegram', user);
    sessionStorage.setItem(KEY, token);
    await showMe();
  } catch (e) {
    fail(e.message);
  } finally {
    $('tg-login').disabled = false;
  }
}

async function linkSubmit(event) {
  event.preventDefault();
  fail('');
  try {
    // Same origin: the browser sends the Access cookie, and the gateway turns it into a proven email.
    const { token } = await post('/tg/auth/pin/link', { code: $('link-code').value });
    sessionStorage.setItem(KEY, token);
    await showMe();
  } catch (e) {
    fail(e.message);
  }
}

async function logout() {
  const auth = authorization();
  const viaPin = sessionStorage.getItem(`${KEY}.via`) === 'pin';
  sessionStorage.removeItem(KEY);
  sessionStorage.removeItem(`${KEY}.via`);
  if (auth) await post('/tg/auth/logout', {}, { authorization: auth }).catch(() => {});
  // Our session is gone; Access's own login (its cookie) would still let the next PIN click straight in. End it too.
  if (viaPin) return location.assign('/cdn-cgi/access/logout');
  show('login');
}

function init() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  $('open-bot').href = BOT ? `https://t.me/${encodeURIComponent(BOT)}` : '#';
  $('tg-login').addEventListener('click', telegramLogin);
  $('link-form').addEventListener('submit', linkSubmit);
  $('logout').addEventListener('click', logout);

  if (inTelegram) {
    document.documentElement.dataset.tg = '';
    tg.ready();
    tg.expand();
    return showMe();
  }
  if (TGCLOUD) {
    // No server here to check a web login: offer Telegram only.
    $('login-lead').textContent = t('telegram_only');
    $('tg-login').hidden = true;
    $('pin-login').hidden = true;
    for (const p of document.querySelectorAll('#login .small')) p.hidden = p.contains($('open-bot')) ? false : true;
    return show('login');
  }
  if (needsLink) return show('link');
  if (authorization()) return showMe();
  show('login');
}

// A script error must not leave a silent page: show it where the user can read it and tell us.
window.addEventListener('error', (e) => fail(`${t('err_generic')} (${e.message || 'script'})`));
window.addEventListener('unhandledrejection', (e) => fail(`${t('err_generic')} (${(e.reason && e.reason.message) || 'promise'})`));
init();
