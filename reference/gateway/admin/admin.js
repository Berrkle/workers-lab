// Admin panel: NavDrawer + BottomNav + Dashboard + aQ-style Settings + Instagram/X Remote Actions.
'use strict';

const lang = 'en';
const TEXT = {
  tr: {
    eyebrow: 'Görünmeyen Duvarlar', title: 'Yönetim', loading: 'Yükleniyor…', viewer: 'Oturum: {email}',
    install_app: 'Uygulamayı Yükle', offline: 'Çevrimdışı',
    grp_overview: 'Genel', grp_device: 'Cihaz & Sosyal', grp_sec: 'Güvenlik & Araçlar', grp_system: 'Sistem',
    nav_dashboard: 'Panel', nav_device: 'iPhone 7', nav_calls: 'Aramalar', nav_social: 'Instagram & X',
    bnav_social: 'Sosyal', nav_rce: 'RCE İzleyici', nav_crawler: 'Web Tarayıcı', nav_agent: 'Yapay Zeka Ajanı', nav_settings: 'Ayarlar',
    sub_feed: 'Akış', sub_actions: 'Eylemler', sub_presets: 'Hızlı',
    dash_features: 'Özellikler ve Modüller', open_module: 'Aç →',
    device_title: 'iPhone 7 Akışları',
    device_lead: 'Mesajlar, aramalar, ses kayıtları, Instagram, X ve bildirimler otomatik özetlenir.',
    device_sync: 'Akıllı Yedekle', device_synced: 'Telegram arşivine {n} yeni kayıt yedeklendi.', device_up_to_date: 'Arşiv zaten güncel (yeni kayıt yok).',
    tab_all: 'Tümü', tab_sms: 'Mesajlar', tab_calls: 'Aramalar', tab_audio: 'Ses Kayıtları', tab_notif: 'Bildirimler', tab_sys: 'Sistem',
    stream_cards_h: 'Akış Bölümleri', stream_recent_h: 'Son Aktiviteler', stream_prune: 'Gürültüyü Temizle', stream_search_ph: 'Bu akışta ara…',
    stream_pruned: '{n} düşük öncelikli kayıt temizlendi.',
    stat_total: 'Toplam Olay', stat_high: 'Önemli / Kritik', stat_notified: 'Bildirilen',
    col_priority: 'Öncelik', col_source: 'Kaynak', col_summary: 'Özet', col_time: 'Zaman', device_empty: 'Bu kategoride henüz kayıt yok.',
    calls_title: 'Arama Otomasyonu',
    calls_lead: 'Rehberden kişi seçip arama planlayın; otomatik yanıt kurallarını Ayarlar\'dan yönetin.',
    calls_settings_btn: 'Arama Ayarları',
    contacts_sync: 'Rehberi Yedekle', contacts_synced: 'Telegram arşivine {n} kişi yedeklendi.', contacts_up_to_date: 'Rehber arşivi zaten güncel.',
    contact_search: 'Rehberde Ara', contact_search_ph: 'İsim veya numara yazın…', contact_pick: 'Kişi Seç ({n})',
    auto_answer_lbl: 'Otomatik Yanıtla', auto_answer_hint: 'Gelen aramalarda izinli listeyi kontrol et.',
    allowlist_lbl: 'İzinli Kişiler veya Numaralar (virgülle ayırın)', save: 'Kaydet',
    call_num: 'Numara', call_label: 'Not', call_time: 'Tarih ve Saat', call_add: 'Arama Planla', calls_empty: 'Planlanmış arama yok.', delete_btn: 'Sil',
    social_title: 'Instagram & X Otomasyonu',
    social_lead: 'iPhone 7 üzerinde veri çekme, profil açma, beğeni, DM ve UI yakalama görevleri çalıştırın.',
    social_platform: 'Platform', social_action: 'Eylem', social_target: 'Hedef Kullanıcı / Arama', social_text: 'Metin / Tweet / Mesaj',
    social_run: 'iPhone\'da Çalıştır', social_queued: 'Görev iPhone 7 kuyruğuna eklendi.', social_queue: 'Görev Kuyruğu', social_empty: 'Henüz sosyal görev yok.',
    rce_title: 'RCE ve Güvenlik Uyarıları',
    rce_lead: 'Android, iOS, Windows, macOS ve kritik uzaktan kod çalıştırma (RCE) açıklarını her 12 saatte bir tarar.',
    rce_badge: '12 Saatte Bir Aktif', rce_platforms: 'Hedef Platformlar', rce_sources: 'İzlenen Kaynak',
    tg_lead: 'Bot bağlantısını ve bildirim kanallarını buradan yönetebilirsiniz.',
    refresh: 'Yenile', tg_setup: 'Kurulumu Çalıştır', tg_setup_done: 'Kurulum tamam: @{bot}',
    in_sync: 'Eşleşiyor', not_in_sync: 'Eşleşmiyor', f_sync: 'Durum', f_url: 'Adres',
    f_pending: 'Bekleyen', f_error: 'Son Hata', f_error_at: 'Hata Zamanı', f_handlers: 'Dinlenen', none: 'Yok',
    crawler_title: 'Web Tarayıcı', crawler_lead: 'Belirlediğiniz adresten başlayarak bağlantılı sayfaları dizine ekler.',
    seed: 'Başlangıç Adresi', max_pages: 'En Çok Sayfa', max_depth: 'Derinlik', same_host: 'Aynı Site',
    crawl_start: 'Taramayı Başlat', crawl_stop: 'Durdur', recent: 'Son Taramalar',
    crawl_line: '{status} · {done}/{max} sayfa · {failed} hata · {queued} sırada',
    col_status: 'Durum', col_depth: 'Derinlik', col_page: 'Sayfa',
    agent_title: 'Yapay Zeka Ajanı', agent_lead: 'Tarayıcı ve bildirim araçlarıyla doğrudan sohbet edin.',
    agent_new: 'Yeni Sohbet', agent_tools: 'Araçlar', agent_placeholder: 'Bir şey sor…',
    send: 'Gönder', thinking: 'Düşünüyor…', steps: '{n} araç çağrısı', stopped_steps: 'adım sınırında durdu',
    rules_title: 'Erişim Kuralları', rules_lead: 'Yukarıdan aşağıya okunur; ilk eşleşen kural erişime karar verir.',
    col_action: 'Eylem', col_desc: 'Açıklama',
    set_archive: 'Arşiv & Yedek', set_calls: 'Arama Ayarları', set_rules: 'Erişim Kuralları', set_app: 'Uygulama & Cihaz',
    set_archive_h: 'Akıllı Arşiv ve Yedekleme', set_archive_d: 'Yalnızca yeni veya değişen kayıtlar Telegram Arşivine gönderilir.',
    set_sync_events: 'Olay Akışlarını Arşivle', set_sync_events_d: 'Arşivlenmemiş iPhone 7 mesaj, arama ve sosyal akış kayıtlarını yedekler.',
    set_sync_contacts: 'Rehberi Akıllı Yedekle', set_sync_contacts_d: 'Rehberde değişiklik yoksa tekrar göndermez; farkı hesaplar.',
    set_sync_status: 'Son Yedekleme Durumu',
    set_calls_h: 'Otomatik Yanıt Kuralları', set_calls_d: 'iPhone 7 gelen aramayı izinli kişi/numara ile eşleşirse otomatik yanıtlar.',
    set_app_h: 'Uygulama ve Cihaz', set_app_d: 'PWA kurulumu, çevrimdışı önbellek ve iPhone 7 bağlantı bilgileri.',
    set_pwa: 'Ana Ekrana Ekle (PWA)', set_pwa_d: 'Safari Paylaş → Ana Ekrana Ekle veya yükleme düğmesi ile tam ekran kullanın.',
    set_device_id: 'Bağlı Cihaz',
    err_login: 'Oturum süresi doldu. Sayfayı yenileyin.', err_generic: 'Bir şeyler ters gitti.',
  },
  en: {
    eyebrow: 'Invisible Walls', title: 'Admin', loading: 'Loading…', viewer: 'Signed in: {email}',
    install_app: 'Install App', offline: 'Offline',
    grp_overview: 'Overview', grp_device: 'Device & Social', grp_sec: 'Security & Tools', grp_system: 'System',
    nav_dashboard: 'Dashboard', nav_device: 'iPhone 7', nav_calls: 'Calls', nav_social: 'Instagram & X',
    bnav_social: 'Social', nav_rce: 'RCE Watch', nav_crawler: 'Web Crawler', nav_agent: 'AI Agent', nav_settings: 'Settings',
    sub_feed: 'Feed', sub_actions: 'Actions', sub_presets: 'Presets',
    dash_features: 'Features & Modules', open_module: 'Open →',
    device_title: 'iPhone 7 Streams',
    device_lead: 'Messages, calls, recordings, Instagram, X, and notifications are summarized automatically.',
    device_sync: 'Smart Backup', device_synced: 'Backed up {n} new records to Telegram archive.', device_up_to_date: 'Archive already up to date.',
    tab_all: 'All', tab_sms: 'Messages', tab_calls: 'Calls', tab_audio: 'Recordings', tab_notif: 'Notifications', tab_sys: 'System',
    stream_cards_h: 'Stream Modules', stream_recent_h: 'Recent Activity', stream_prune: 'Clear Noise', stream_search_ph: 'Search this stream…',
    stream_pruned: 'Cleared {n} low-priority records.',
    stat_total: 'Total Events', stat_high: 'Important / Critical', stat_notified: 'Notified',
    col_priority: 'Priority', col_source: 'Source', col_summary: 'Summary', col_time: 'Time', device_empty: 'No events in this category yet.',
    calls_title: 'Call Automation',
    calls_lead: 'Pick a contact to schedule an outgoing call; manage auto-answer rules in Settings.',
    calls_settings_btn: 'Call Settings',
    contacts_sync: 'Back Up Contacts', contacts_synced: 'Backed up {n} contacts to Telegram archive.', contacts_up_to_date: 'Contacts archive is up to date.',
    contact_search: 'Search Contacts', contact_search_ph: 'Type name or number…', contact_pick: 'Pick Contact ({n})',
    auto_answer_lbl: 'Auto-Answer', auto_answer_hint: 'Check allowlist on incoming calls.',
    allowlist_lbl: 'Allowed Names or Numbers (comma-separated)', save: 'Save',
    call_num: 'Number', call_label: 'Note', call_time: 'Date & Time', call_add: 'Schedule Call', calls_empty: 'No scheduled calls.', delete_btn: 'Delete',
    social_title: 'Instagram & X Automation',
    social_lead: 'Queue fetch, profile open, like, DM, and UI capture actions on iPhone 7.',
    social_platform: 'Platform', social_action: 'Action', social_target: 'Target User / Query', social_text: 'Text / Tweet / Message',
    social_run: 'Run on iPhone', social_queued: 'Action queued for iPhone 7.', social_queue: 'Action Queue', social_empty: 'No social actions yet.',
    rce_title: 'RCE & Security Alerts',
    rce_lead: 'Monitors Android, iOS, Windows, macOS, and critical RCE vulnerabilities every 12 hours.',
    rce_badge: 'Active Every 12h', rce_platforms: 'Platforms', rce_sources: 'Sources',
    tg_lead: 'Manage your bot connection and notification channels.',
    refresh: 'Refresh', tg_setup: 'Run Setup', tg_setup_done: 'Setup complete: @{bot}',
    in_sync: 'In sync', not_in_sync: 'Not in sync', f_sync: 'Status', f_url: 'URL',
    f_pending: 'Pending', f_error: 'Last Error', f_error_at: 'Error Time', f_handlers: 'Listening', none: 'None',
    crawler_title: 'Web Crawler', crawler_lead: 'Indexes linked pages starting from a seed URL.',
    seed: 'Start URL', max_pages: 'Max Pages', max_depth: 'Depth', same_host: 'Same Site',
    crawl_start: 'Start Crawl', crawl_stop: 'Stop', recent: 'Recent Crawls',
    crawl_line: '{status} · {done}/{max} pages · {failed} failed · {queued} queued',
    col_status: 'Status', col_depth: 'Depth', col_page: 'Page',
    agent_title: 'AI Agent', agent_lead: 'Chat directly with your crawler and notification tools.',
    agent_new: 'New Chat', agent_tools: 'Tools', agent_placeholder: 'Ask something…',
    send: 'Send', thinking: 'Thinking…', steps: '{n} tool calls', stopped_steps: 'stopped at step limit',
    rules_title: 'Access Rules', rules_lead: 'Evaluated top to bottom; the first matching rule decides.',
    col_action: 'Action', col_desc: 'Description',
    set_archive: 'Archive & Backup', set_calls: 'Call Settings', set_rules: 'Access Rules', set_app: 'App & Device',
    set_archive_h: 'Smart Archive & Backup', set_archive_d: 'Only new or changed records are uploaded to Telegram Archive.',
    set_sync_events: 'Archive Event Streams', set_sync_events_d: 'Backs up unarchived iPhone 7 messages, calls, and social events.',
    set_sync_contacts: 'Smart Contacts Backup', set_sync_contacts_d: 'Skips upload if contacts have not changed since the last backup.',
    set_sync_status: 'Last Backup Status',
    set_calls_h: 'Auto-Answer Rules', set_calls_d: 'iPhone 7 auto-answers incoming calls matching your allowlist.',
    set_app_h: 'App & Device', set_app_d: 'PWA install, offline cache, and iPhone 7 connection status.',
    set_pwa: 'Add to Home Screen (PWA)', set_pwa_d: 'Use Safari Share → Add to Home Screen or the install button for full-screen mode.',
    set_device_id: 'Connected Device',
    err_login: 'Session expired. Reload the page to sign in again.', err_generic: 'Something went wrong.',
  },
}[lang];

const t = (key, params = {}) => (TEXT[key] || key).replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''));
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c !== null && c !== undefined));
  return node;
};
function fail(message) {
  $('error').textContent = message || '';
  $('error').hidden = !message;
}
const when = (val) => {
  if (!val) return '';
  const d = new Date(typeof val === 'number' || /^\d+$/.test(String(val)) ? Number(val) : val);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
};

// Crisp Apple/Kiwi-style inline SVG icon set (currentColor, 1.65px stroke)
const ICONS = {
  dashboard: '<rect x="2.5" y="2.5" width="5.5" height="5.5" rx="1.5"/><rect x="10" y="2.5" width="5.5" height="5.5" rx="1.5"/><rect x="2.5" y="10" width="5.5" height="5.5" rx="1.5"/><rect x="10" y="10" width="5.5" height="5.5" rx="1.5"/>',
  device: '<rect x="4.5" y="1.75" width="9" height="14.5" rx="2"/><path d="M7.75 4h2.5M8.25 14h1.5"/>',
  calls: '<path d="M4.2 2.8h2.6l1.1 2.9-1.5 1.2a9.2 9.2 0 0 0 4.7 4.7l1.2-1.5 2.9 1.1v2.6a1.4 1.4 0 0 1-1.5 1.4A11.4 11.4 0 0 1 2.8 4.3 1.4 1.4 0 0 1 4.2 2.8Z"/>',
  social: '<path d="M9 2l1.6 4.4L15 8l-4.4 1.6L9 14l-1.6-4.4L3 8l4.4-1.6L9 2Z"/>',
  rce: '<path d="M9 2.2 14.5 4.4v4.4c0 3.6-2.3 6.2-5.5 7.2-3.2-1-5.5-3.6-5.5-7.2V4.4L9 2.2Z"/><path d="m6.6 9.1 1.6 1.6 3.3-3.4"/>',
  crawler: '<circle cx="9" cy="9" r="6.25"/><path d="M2.8 9h12.4M9 2.75a9.5 9.5 0 0 1 0 12.5M9 2.75a9.5 9.5 0 0 0 0 12.5"/>',
  agent: '<rect x="3" y="4.2" width="12" height="9.6" rx="2.5"/><path d="M6.8 8.5v1M11.2 8.5v1M9 2.2v2"/>',
  server: '<rect x="2.8" y="3" width="12.4" height="5" rx="1.4"/><rect x="2.8" y="10" width="12.4" height="5" rx="1.4"/><path d="M5.5 5.5h.01M5.5 12.5h.01M9.5 5.5h3M9.5 12.5h3"/>',
  settings: '<circle cx="9" cy="9" r="2.3"/><path d="M9 2.5v1.6M9 13.9v1.6M2.5 9h1.6M13.9 9h1.6M4.4 4.4l1.1 1.1M12.5 12.5l1.1 1.1M13.6 4.4l-1.1 1.1M5.5 12.5l-1.1 1.1"/>',
  'imessage-sms': '<path d="M3 4.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6.2a2 2 0 0 1-2 2H7.2L4 15v-2.3A2 2 0 0 1 3 10.7V4.5Z"/>',
  'call-history': '<path d="M4.2 2.8h2.6l1.1 2.9-1.5 1.2a9.2 9.2 0 0 0 4.7 4.7l1.2-1.5 2.9 1.1v2.6a1.4 1.4 0 0 1-1.5 1.4A11.4 11.4 0 0 1 2.8 4.3 1.4 1.4 0 0 1 4.2 2.8Z"/>',
  'call-recorder': '<path d="M9 2.5v13M5.5 5.5v7M12.5 5.5v7M2.5 7.8v2.4M15.5 7.8v2.4"/>',
  instagram: '<rect x="2.8" y="2.8" width="12.4" height="12.4" rx="3.4"/><circle cx="9" cy="9" r="2.7"/><circle cx="12.6" cy="5.4" r=".65" fill="currentColor" stroke="none"/>',
  'x-twitter': '<path d="M3.5 3.2 8 9.4l-4.5 5.4h1.6l3.7-4.4 3.2 4.4h3.5L10.7 8.3l4.2-5.1h-1.6L9.9 7.3 6.9 3.2H3.5Z" fill="currentColor" stroke="none"/>',
  notificationhub: '<path d="M13.5 11.5H4.5l1-1.6V7.5a3.5 3.5 0 1 1 7 0v2.4l1 1.6ZM7.6 13.8a1.6 1.6 0 0 0 2.8 0"/>',
  'ios-syslog': '<rect x="3.2" y="2.5" width="11.6" height="13" rx="2"/><path d="M6 6.2h6M6 9h6M6 11.8h3.8"/>',
  archive: '<path d="M5.2 13.5h7.8a2.8 2.8 0 0 0 .4-5.6 4.2 4.2 0 0 0-8.1-.9A2.6 2.6 0 0 0 5.2 13.5Z"/><path d="M9 7.5v4M7.3 9.2 9 7.5l1.7 1.7"/>',
  contacts: '<circle cx="9" cy="6.5" r="2.6"/><path d="M4 14.5a5 5 0 0 1 10 0"/>',
  telegram: '<path d="m15 3.3-12 4.8 4.2 1.6 1.6 4.3 2.3-2.6 2.7 2 1.2-10.1Z"/>',
  rules: '<rect x="4" y="8" width="10" height="7" rx="1.8"/><path d="M6.2 8V6a2.8 2.8 0 0 1 5.6 0v2"/>',
  check: '<path d="m4 9.2 3.2 3.3L14 5.8"/>',
  download: '<path d="M9 3v8.2M6 8.5 9 11.5l3-3M3.8 14.2h10.4"/>',
  'chevron-right': '<path d="M6.8 4.2 11.5 9l-4.7 4.8"/>',
  'chevron-left': '<path d="M11.2 4.2 6.5 9l4.7 4.8"/>',
  search: '<circle cx="8" cy="8" r="4.8"/><path d="m11.6 11.6 3.4 3.4"/>',
  close: '<path d="m4.5 4.5 9 9m0-9-9 9"/>',
  'arrow-in': '<path d="M13 5 5 13M5 7v6h6"/>',
  'arrow-out': '<path d="M5 13 13 5M7 5h6v6"/>',
  lock: '<rect x="4" y="8" width="10" height="7" rx="1.8"/><path d="M6.2 8V6a2.8 2.8 0 0 1 5.6 0v2"/>',
  unlock: '<rect x="4" y="8" width="10" height="7" rx="1.8"/><path d="M6.2 8V6a2.8 2.8 0 0 1 5.4-1"/>',
  play: '<path d="M6 4.2 14 9l-8 4.8V4.2Z"/>',
  stop: '<rect x="4.5" y="4.5" width="9" height="9" rx="1.5"/>',
  refresh: '<path d="M14.5 9a5.5 5.5 0 1 1-1.4-3.7"/><path d="M14.5 3.5v2.8h-2.8"/>',
  home: '<path d="M3.2 8.8 9 3.5l5.8 5.3"/><path d="M5 7.5v6.8h8V7.5"/>',
  info: '<circle cx="9" cy="9" r="6.2"/><path d="M9 8.2v3.6M9 5.8h.01"/>',
  speaker: '<path d="M3.5 7.2h2.8l3.5-2.8v9.2L6.3 10.8H3.5V7.2Z"/><path d="M12.5 6.3a3.5 3.5 0 0 1 0 5.4M14.4 4.5a6 6 0 0 1 0 9"/>',
  mute: '<path d="M9 3.2a2.2 2.2 0 0 1 2.2 2.2v3a2.2 2.2 0 0 1-4.4 0v-3A2.2 2.2 0 0 1 9 3.2Z"/><path d="M5 8.5a4 4 0 0 0 8 0M9 12.5v2.3M3.5 3.5l11 11"/>',
  hangup: '<path d="M3 10.5c3.5-2.8 8.5-2.8 12 0l-1.5 2.3-2.6-.9v-1.3c-1.2-.3-2.6-.3-3.8 0v1.3l-2.6.9L3 10.5Z"/>',
  eye: '<path d="M2.5 9s2.4-4 6.5-4 6.5 4 6.5 4-2.4 4-6.5 4-6.5-4-6.5-4Z"/><circle cx="9" cy="9" r="1.8"/>',
  'eye-off': '<path d="M3 3l12 12M5.5 5.8C3.7 7 2.5 9 2.5 9s2.4 4 6.5 4c1.4 0 2.6-.4 3.6-1M8.2 5.1A6.8 6.8 0 0 1 15.5 9s-.9 1.6-2.4 2.7"/>',
  zap: '<path d="M10 2.5 4.5 10h4.3L8 15.5 13.5 8H9.2L10 2.5Z"/>',
  trash: '<path d="M3.8 5.2h10.4M7 5.2V3.5h4v1.7M5.5 5.2l.6 9.3h5.8l.6-9.3"/>',
};

function svgIcon(name, size = 18) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 18 18');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.65');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = ICONS[name] || ICONS.dashboard;
  return svg;
}

/** Reusable Kiwi Component Builders (mirrors Kiwi/layouts/components/templates) */
const KiwiUI = {
  badge: (text, cls = 'b-wait') => el('span', { role: 'status', className: `badge ${cls}`, textContent: text }),
  toolbar: (label, items = []) => el('div', { role: 'toolbar', 'aria-label': label, className: 'kiwi-toolbar' }, ...items),
  iconAction: (ico, tip, onClick, cls = '') => el('button', {
    type: 'button',
    className: `act-ico-btn${cls ? ` ${cls}` : ''}`,
    'data-tip': tip,
    'aria-label': tip,
    onclick: onClick,
  }, svgIcon(ico, 16)),
  listRow: (title, subtitle, rightNode) => el('div', { className: 'ios-row' },
    el('div', { className: 'ios-row-main' },
      el('strong', { textContent: title }),
      subtitle ? el('span', { className: 'muted small', textContent: subtitle }) : null,
    ),
    rightNode || null,
  ),
  bentoTile: (b, onClick) => el(onClick ? 'button' : 'div', {
    ...(onClick ? { type: 'button', onclick: onClick } : {}),
    className: `bento-card kiwi-card ${b.span || 'bento-third'}`,
  },
    el('div', { className: 'bento-top' },
      el('span', { className: `bento-ico ${b.tone || ''}` }, svgIcon(b.ico || 'server', 18)),
      b.badge
        ? KiwiUI.badge(b.badge, b.cls || 'b-wait')
        : (onClick ? el('span', { className: 'bento-chev' }, svgIcon('chevron-right', 14)) : null),
    ),
    el('div', { className: 'bento-mid' },
      el('span', { className: 'bento-val', textContent: b.val }),
      el('span', { className: 'bento-meta', textContent: b.meta }),
    ),
    el('h4', { className: 'bento-title', textContent: b.title }),
  ),
};

for (const node of document.querySelectorAll('[data-svg]')) {
  const sz = node.classList.contains('ap-chev') ? 14 : node.classList.contains('ap-ico') ? 16 : 18;
  node.replaceChildren(svgIcon(node.dataset.svg, sz));
}

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function api(method, path, body) {
  const res = await fetch(path, {
    method,
    redirect: 'manual',
    credentials: 'same-origin',
    headers: body ? { 'content-type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.type === 'opaqueredirect' || res.status === 0) throw new ApiError(401, t('err_login'));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.detail || data.title || `${t('err_generic')} (${res.status})`);
  return data;
}
const guard = (fn) => async (...args) => {
  try {
    fail('');
    await fn(...args);
  } catch (e) {
    fail(e.message || t('err_generic'));
  }
};

function link(url) {
  try {
    const parsed = new URL(url, location.origin);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return el('a', { href: parsed.href, textContent: url, target: '_blank', rel: 'noopener' });
  } catch {}
  return el('span', { textContent: url });
}

for (const node of document.querySelectorAll('[data-i18n]')) {
  const k = node.dataset.i18n;
  if (TEXT[k]) node.textContent = TEXT[k];
}
for (const node of document.querySelectorAll('[data-i18n-placeholder]')) {
  const k = node.dataset.i18nPlaceholder;
  if (TEXT[k]) node.placeholder = TEXT[k];
}

// Drawer open/close
function setDrawer(open) {
  $('nav-drawer').classList.toggle('open', open);
  $('drawer-scrim').hidden = !open;
}
$('drawer-open').addEventListener('click', () => setDrawer(true));
$('drawer-close').addEventListener('click', () => setDrawer(false));
$('drawer-scrim').addEventListener('click', () => setDrawer(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setDrawer(false); });

// Navigation across NavDrawer + BottomNav + Dashboard cards
const TITLE_KEYS = {
  dashboard: 'nav_dashboard', 'device-events': 'nav_device', 'device-control': 'Remote Control', calls: 'nav_calls',
  instagram: 'Instagram', 'x-twitter': 'X (Twitter)', 'rce-watch': 'nav_rce',
  crawler: 'nav_crawler', locallm: 'LocalLM · Kiwi', agent: 'nav_agent', settings: 'nav_settings',
};

function fmtConnAge(ts) {
  if (!ts) return '';
  const ms = typeof ts === 'number' ? ts : Date.parse(ts);
  if (!Number.isFinite(ms)) return '';
  const sec = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (sec < 5) return 'just now';
  if (sec < 60) return `${sec}s ago`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  return hr < 48 ? `${hr}h ago` : `${Math.round(hr / 24)}d ago`;
}

const ConnectionMonitor = (() => {
  const conns = {
    drvoid: {
      id: 'drvoid',
      title: 'DRVOID · iPhone 7',
      offlineTitle: 'DRVOID · Disconnected',
      offlineInfo: 'Waiting for iPhone 7 watcher daemon heartbeat.',
      settingsSub: 'device-app',
      overlaySections: ['device-control', 'device-events', 'calls', 'instagram', 'x-twitter'],
      pollSections: ['dashboard', 'device-control', 'device-events', 'calls', 'instagram', 'x-twitter', 'settings'],
      intervalOnlineSec: 12,
      intervalOfflineSec: 6,
      remainingSec: 12,
      online: null,
      checking: false,
      attempts: 0,
      lastOnlineAt: null,
      lastError: '',
      dismissed: false,
      async check() {
        const data = await api('GET', '/admin/tg/actions?platform=system');
        updateDeviceStatusUI(data.deviceStatus, { fromMonitor: true });
        return {
          online: Boolean(data.deviceStatus?.online),
          lastSeen: data.deviceStatus?.lastSeen || null,
          error: data.deviceStatus?.online ? '' : 'No active heartbeat from iPhone 7',
        };
      },
      onReconnect() {
        const active = document.querySelector('main > section[data-panel]:not([hidden])')?.id;
        if (active === 'device-control') guard(loadDeviceControl)();
        else if (active === 'device-events') guard(loadDeviceEvents)();
        else if (active === 'calls') guard(() => Promise.all([loadCalls(), loadContacts('')]))();
        else if (active === 'instagram') guard(() => loadSocialPage('instagram'))();
        else if (active === 'x-twitter') guard(() => loadSocialPage('x-twitter'))();
        else if (active === 'dashboard') guard(loadDashboard)();
      },
    },
    locallm: {
      id: 'locallm',
      title: 'LocalLM · Kiwi Gateway',
      offlineTitle: 'LocalLM · Kiwi Offline',
      offlineInfo: 'Cannot reach kiwi-gw.qrofessor.com or local LLM gateway.',
      settingsSub: 'local-lm',
      overlaySections: ['locallm'],
      pollSections: ['locallm', 'dashboard'],
      intervalOnlineSec: 8,
      intervalOfflineSec: 6,
      remainingSec: 8,
      online: null,
      checking: false,
      attempts: 0,
      lastOnlineAt: null,
      lastError: '',
      dismissed: false,
      async check() {
        if (!$('locallm').hidden) {
          return await loadLocalLM({ fromMonitor: true });
        }
        const snap = await api('GET', '/agent/locallm/snapshot').catch((e) => ({ ok: false, error: e.message }));
        return { online: Boolean(snap.ok && snap.health), error: snap.error || 'Gateway unreachable' };
      },
      onReconnect() {
        if (!$('locallm').hidden) guard(() => loadLocalLM({ fromMonitor: true }))();
      },
    },
  };

  function activeSectionId() {
    return document.querySelector('main > section[data-panel]:not([hidden])')?.id || 'dashboard';
  }

  function updatePills(c) {
    const timerTxt = c.checking ? 'Checking…' : `${c.remainingSec}s`;
    if (c.id === 'drvoid' && c.online === false) {
      for (const pill of document.querySelectorAll('[data-device-pill]')) {
        pill.textContent = `DRVOID · Offline · ${timerTxt}`;
        pill.className = 'device-status-pill badge b-bad';
      }
    }
    if (c.id === 'locallm') {
      const pill = $('locallm-status-pill');
      if (pill) {
        if (c.online === true) {
          pill.textContent = c.checking ? 'Online · kiwi · Syncing…' : 'Online · kiwi';
          pill.className = 'badge b-good';
        } else if (c.online === false) {
          pill.textContent = `Offline · ${timerTxt}`;
          pill.className = 'badge b-bad';
        }
      }
    }
  }

  function renderOverlayForSection(c, secId) {
    const sec = $(secId);
    if (!sec) return;
    let overlay = sec.querySelector(`.conn-overlay[data-conn="${c.id}"]`);
    let mini = sec.querySelector(`.conn-mini-bar[data-conn="${c.id}"]`);

    if (c.online !== false || sec.hidden) {
      if (overlay) overlay.remove();
      if (mini) mini.remove();
      return;
    }

    const total = c.intervalOfflineSec;
    const pct = c.checking ? 100 : Math.min(100, Math.max(4, Math.round(((total - c.remainingSec) / total) * 100)));
    const timerLabel = c.checking ? 'Checking…' : `Retry in ${c.remainingSec}s`;
    const seenTxt = c.lastOnlineAt ? `Last seen ${fmtConnAge(c.lastOnlineAt)}` : 'No recent heartbeat';
    const metaTxt = `${seenTxt} · Attempt #${Math.max(1, c.attempts)}${c.lastError ? ` · ${c.lastError}` : ''}`;

    if (c.dismissed) {
      if (overlay) overlay.remove();
      if (!mini) {
        mini = el('div', { className: 'conn-mini-bar', 'data-conn': c.id });
        sec.prepend(mini);
      }
      mini.replaceChildren(
        el('div', { className: 'conn-mini-left' },
          KiwiUI.badge(c.offlineTitle, 'b-bad'),
          el('span', { className: 'muted small conn-timer-pill', textContent: timerLabel }),
        ),
        el('div', { className: 'conn-mini-actions' },
          el('button', {
            type: 'button',
            className: 'small-btn primary',
            disabled: c.checking,
            textContent: c.checking ? 'Checking…' : 'Retry',
            onclick: () => checkNow(c.id),
          }),
          el('button', {
            type: 'button',
            className: 'small-btn',
            textContent: 'Details',
            onclick: () => { c.dismissed = false; syncOverlays(); },
          }),
        ),
      );
      return;
    }

    if (mini) mini.remove();
    if (!overlay) {
      overlay = el('div', { className: 'conn-overlay', 'data-conn': c.id, role: 'status', 'aria-live': 'polite' });
      sec.appendChild(overlay);
    }

    overlay.replaceChildren(
      el('div', { className: 'conn-overlay-card' },
        el('div', { className: 'conn-head' },
          el('span', { className: `conn-ico-ring${c.checking ? ' checking' : ''}` }, svgIcon('refresh', 18)),
          el('div', { className: 'conn-head-text' },
            el('h3', { className: 'conn-title', textContent: c.offlineTitle }),
          ),
          el('span', { className: `badge ${c.checking ? 'b-wait' : 'b-bad'} conn-timer-pill`, textContent: timerLabel }),
        ),
        el('p', { className: 'conn-info', textContent: c.offlineInfo }),
        el('div', { className: 'conn-meta', textContent: metaTxt }),
        el('div', { className: 'conn-progress-track' },
          el('div', {
            className: `conn-progress-fill${c.checking ? ' indeterminate' : ''}`,
            style: c.checking ? '' : `width:${pct}%`,
          }),
        ),
        el('div', { className: 'conn-actions' },
          el('button', {
            type: 'button',
            className: 'primary btn-ico-label',
            disabled: c.checking,
            onclick: () => checkNow(c.id),
          }, svgIcon('refresh', 15), el('span', { textContent: c.checking ? 'Checking…' : 'Retry Now' })),
          el('button', {
            type: 'button',
            className: 'small-btn btn-ico-label',
            onclick: () => {
              selectSection('settings');
              if (c.settingsSub) selectSettingsSub(c.settingsSub, true);
            },
          }, svgIcon('settings', 15), el('span', { textContent: 'Settings' })),
          el('button', {
            type: 'button',
            className: 'small-btn',
            textContent: 'View Cached',
            onclick: () => { c.dismissed = true; syncOverlays(); },
          }),
        ),
      ),
    );
  }

  function syncOverlays() {
    for (const c of Object.values(conns)) {
      updatePills(c);
      for (const secId of c.overlaySections) renderOverlayForSection(c, secId);
    }
  }

  function report(id, online, meta = {}) {
    const c = conns[id];
    if (!c) return;
    const wasOffline = c.online === false;
    c.online = Boolean(online);
    if (meta.lastSeen) c.lastOnlineAt = meta.lastSeen;
    if (c.online) {
      c.lastOnlineAt = Date.now();
      c.attempts = 0;
      c.lastError = '';
      c.dismissed = false;
      c.remainingSec = c.intervalOnlineSec;
      if (wasOffline && c.onReconnect) c.onReconnect();
    } else {
      c.attempts = Math.max(1, c.attempts + (meta.fromCheck ? 1 : 0));
      if (meta.error) c.lastError = meta.error;
      if (meta.fromCheck || c.remainingSec <= 0 || c.remainingSec > c.intervalOfflineSec) {
        c.remainingSec = c.intervalOfflineSec;
      }
    }
    syncOverlays();
  }

  async function checkNow(id) {
    const c = conns[id];
    if (!c || c.checking) return;
    c.checking = true;
    syncOverlays();
    try {
      const res = await c.check();
      c.checking = false;
      report(id, res.online, { fromCheck: true, lastSeen: res.lastSeen, error: res.error });
    } catch (e) {
      c.checking = false;
      report(id, false, { fromCheck: true, error: e?.message || 'Connection check failed' });
    }
  }

  function start() {
    setInterval(() => {
      if (document.hidden) return;
      const cur = activeSectionId();
      for (const c of Object.values(conns)) {
        if (!c.pollSections.includes(cur)) continue;
        if (c.checking) continue;
        c.remainingSec = Math.max(0, c.remainingSec - 1);
        updatePills(c);
        if (c.online === false) syncOverlays();
        if (c.remainingSec <= 0) {
          checkNow(c.id);
        }
      }
    }, 1000);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      const cur = activeSectionId();
      for (const c of Object.values(conns)) {
        if (c.pollSections.includes(cur) && c.online === false && !c.checking) {
          checkNow(c.id);
        }
      }
    });
  }

  return { report, checkNow, syncOverlays, start };
})();

function updateDeviceStatusUI(st, opts = {}) {
  const online = Boolean(st?.online);
  const wda = Boolean(st?.wdaReady);
  const bridge = Boolean(st?.bridgeReady);
  const uiMode = st?.uiMode || 'auto';
  const net = st?.wifi && st?.lte ? 'Wi-Fi + LTE' : (st?.wifi ? 'Wi-Fi' : (st?.lte ? 'LTE' : 'Offline'));
  const bat = typeof st?.battery === 'number' ? `${st.battery}%${st.charging ? ' ⚡' : ''}` : '';
  const lockStr = typeof st?.locked === 'boolean' ? (st.locked ? 'Locked' : 'Unlocked') : '';
  const engTag = wda ? 'WDA' : (bridge ? 'Bridge' : (uiMode === 'paused' ? 'UI Paused' : (uiMode === 'stopped' ? 'UI Stopped' : '')));
  const label = online
    ? ['DRVOID', engTag ? `Online · ${engTag}` : 'Online', net !== 'Offline' ? net : '', bat, lockStr].filter(Boolean).join(' · ')
    : (lang === 'tr' ? 'DRVOID · Çevrimdışı' : 'DRVOID · Offline');
  for (const pill of document.querySelectorAll('[data-device-pill]')) {
    pill.textContent = label;
    pill.className = `device-status-pill badge ${online ? 'b-good' : 'b-bad'}`;
  }
  if (!opts.fromMonitor) {
    ConnectionMonitor.report('drvoid', online, {
      lastSeen: st?.lastSeen || null,
      error: online ? '' : 'No active heartbeat from iPhone 7',
    });
  }
  const strip = $('device-status-strip');
  if (strip) {
    const uiMeta = [wda ? 'WDA :8100' : 'WDA off', bridge ? 'Bridge :8101' : null, uiMode].filter(Boolean).join(' · ');
    const ramStr = typeof st?.ramFreeMb === 'number' ? `${st.ramFreeMb} MB free` : '';
    const cpuStr = typeof st?.cpuPct === 'number' ? `${st.cpuPct}% CPU` : '';
    const pwrMeta = [ramStr, cpuStr, typeof st?.diskFreeGb === 'number' ? `${st.diskFreeGb} GB disk` : 'iPhone 7'].filter(Boolean).join(' · ');
    const tiles = [
      { ico: st?.locked ? 'lock' : 'unlock', tone: st?.locked ? 'warn' : 'ok', val: typeof st?.locked === 'boolean' ? (st.locked ? 'Locked' : 'Unlocked') : '—', meta: uiMeta, title: 'Screen & UI Engine' },
      { ico: 'crawler', tone: online ? 'ok' : 'danger', val: online ? net : 'Offline', meta: st?.wifi && st?.lte ? 'Dual Wi-Fi + LTE' : (st?.lte ? 'Cellular LTE' : 'Wi-Fi'), title: 'Network' },
      { ico: 'device', tone: (st?.battery ?? 100) < 20 ? 'danger' : 'ok', val: bat || '—', meta: pwrMeta, title: 'Power, RAM & Disk' },
    ];
    strip.replaceChildren(...tiles.map((b) => KiwiUI.bentoTile(b)));
  }
  const qbar = $('device-quick-actions');
  if (qbar) {
    const qAct = (act, tip, ico, cls = '') => KiwiUI.iconAction(ico, tip, guard(async () => {
      await api('POST', '/admin/tg/actions', { platform: 'system', action: act, params: {} });
      $('device-sync-msg').textContent = `${tip} queued.`;
    }), cls);
    const items = [
      st?.locked === true
        ? qAct('unlock', 'Unlock Screen', 'unlock', 'primary')
        : (st?.locked === false ? qAct('lock', 'Lock Screen', 'lock') : qAct('unlock', 'Unlock / Wake', 'unlock')),
      qAct('home', 'Home Button', 'home'),
      uiMode === 'paused' || uiMode === 'stopped' || (!wda && !bridge)
        ? qAct('ui_engine_start', 'Start UI Engine (Auto)', 'play', 'primary')
        : qAct('ui_engine_pause', 'Pause UI Engine', 'eye-off'),
      qAct('ui_engine_stop', 'Stop UI Engine', 'stop', 'danger'),
      qAct('clipboard_get', 'Read iPhone Clipboard', 'copy'),
      qAct('sync_now', 'Sync All Streams', 'refresh'),
      qAct('device_info', 'Collect Device Info', 'info'),
    ];
    qbar.replaceChildren(...items);
  }
}

function selectSection(id) {
  if (id.startsWith('stream-')) {
    const src = id.slice('stream-'.length);
    if (src === 'instagram' || src === 'x-twitter') {
      id = src;
    } else if (STREAM_META[src]) {
      openStreamPage(src);
      return;
    }
  }
  for (const p of document.querySelectorAll('main > section[data-panel]')) p.hidden = p.id !== id;
  for (const b of document.querySelectorAll('.drawer-item, .bnav-item')) {
    b.classList.toggle('active', b.dataset.section === id);
  }
  $('page-heading').textContent = TEXT[TITLE_KEYS[id]] || TITLE_KEYS[id] || t('title');
  setDrawer(false);
  if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
  if (id === 'dashboard') guard(loadDashboard)();
  if (id === 'device-events') guard(loadDeviceEvents)();
  if (id === 'device-control') guard(loadDeviceControl)();
  if (id === 'calls') guard(() => Promise.all([loadCalls(), loadContacts('')]))();
  if (id === 'instagram') guard(() => loadSocialPage('instagram'))();
  if (id === 'x-twitter') guard(() => loadSocialPage('x-twitter'))();
  if (id === 'crawler') guard(loadCrawls)();
  if (id === 'locallm') guard(loadLocalLM)();
  if (id === 'agent') guard(loadAgentSession)();
  if (id === 'settings') guard(loadSettingsData)();
  ConnectionMonitor.syncOverlays();
}

for (const btn of document.querySelectorAll('.drawer-item, .bnav-item')) {
  btn.addEventListener('click', () => selectSection(btn.dataset.section));
}
$('calls-to-settings').addEventListener('click', () => {
  selectSection('settings');
  selectSettingsSub('call-prefs');
});

// Apple Settings Sub-sections (Master -> Detail on mobile, Sidebar + Detail on >= 768px)
function selectSettingsSub(sub, openDetail = true) {
  for (const b of document.querySelectorAll('.aq-snav-btn')) b.classList.toggle('active', b.dataset.sub === sub);
  for (const p of document.querySelectorAll('.aq-sub[data-sub-panel]')) p.hidden = p.dataset.subPanel !== sub;
  if (openDetail) $('aq-settings-shell').classList.add('detail-open');
}
for (const b of document.querySelectorAll('.aq-snav-btn')) {
  b.addEventListener('click', () => selectSettingsSub(b.dataset.sub, true));
}
$('settings-back').addEventListener('click', () => {
  $('aq-settings-shell').classList.remove('detail-open');
});
async function loadSettingsData() {
  $('aq-settings-shell').classList.remove('detail-open');
  const [, , , act] = await Promise.all([
    loadTelegram(),
    loadRules(),
    loadCalls(),
    api('GET', '/admin/tg/actions?platform=instagram').catch(() => ({})),
  ]);
  if (act.deviceStatus) updateDeviceStatusUI(act.deviceStatus);
}

// Dashboard (Minimal Bento Grid with live stats + iPhone 7 online/offline status)
async function loadDashboard() {
  const [dev, calls, social, tg, crawls] = await Promise.all([
    api('GET', '/admin/tg/device-events?limit=1').catch(() => ({ counts: { total: 0, highCrit: 0, notified: 0 } })),
    api('GET', '/admin/tg/calls').catch(() => ({ settings: { autoAnswer: false }, scheduled: [] })),
    api('GET', '/admin/tg/actions').catch(() => ({ actions: [], deviceStatus: { online: false } })),
    api('GET', '/admin/tg/webhook').catch(() => ({ inSync: false })),
    api('GET', '/crawl/crawls').catch(() => ({ crawls: [] })),
  ]);
  updateDeviceStatusUI(social.deviceStatus);
  const c = dev.counts || {};
  const bySrc = c.bySource || {};
  const pendingCalls = (calls.scheduled || []).filter((x) => x.status === 'pending').length;
  const allActions = social.actions || [];
  const igActive = allActions.filter((x) => x.platform === 'instagram' && (x.status === 'pending' || x.status === 'running')).length;
  const xActive = allActions.filter((x) => x.platform === 'x' && (x.status === 'pending' || x.status === 'running')).length;
  const crawlList = crawls.crawls || [];
  const runningCrawls = crawlList.filter((x) => x.status === 'running' || x.status === 'queued').length;
  const autoOn = Boolean(calls.settings?.autoAnswer);
  const online = Boolean(social.deviceStatus?.online);

  const bento = [
    {
      id: 'device-events', ico: 'device', tone: online ? 'ok' : 'danger', span: 'bento-hero',
      val: String(c.total || 0),
      meta: c.highCrit ? `${c.highCrit} critical` : (c.notified ? `${c.notified} notified` : 'events'),
      title: t('nav_device'),
      badge: online ? 'Online' : 'Offline',
      cls: online ? 'b-good' : 'b-bad',
    },
    {
      id: 'calls', ico: 'calls', tone: autoOn ? 'ok' : '', span: 'bento-hero',
      val: pendingCalls ? String(pendingCalls) : (autoOn ? 'On' : 'Ready'),
      meta: pendingCalls ? 'scheduled' : (autoOn ? 'auto-answer on' : 'auto-answer off'),
      title: t('nav_calls'),
      badge: autoOn ? 'Auto-Answer' : '', cls: 'b-good',
    },
    {
      id: 'instagram', ico: 'instagram', tone: igActive ? 'warn' : '', span: 'bento-third',
      val: String(bySrc.instagram || igActive || 0),
      meta: igActive ? `${igActive} active` : 'saved stream',
      title: 'Instagram',
    },
    {
      id: 'x-twitter', ico: 'x-twitter', tone: xActive ? 'warn' : 'neutral', span: 'bento-third',
      val: String(bySrc['x-twitter'] || xActive || 0),
      meta: xActive ? `${xActive} active` : 'saved stream',
      title: 'X (Twitter)',
    },
    {
      id: 'device-control', ico: 'rules', tone: (social.deviceStatus?.wdaReady || social.deviceStatus?.bridgeReady) ? 'ok' : 'neutral', span: 'bento-third',
      val: social.deviceStatus?.wdaReady ? 'WDA' : (social.deviceStatus?.bridgeReady ? 'Bridge' : 'Auto'),
      meta: social.deviceStatus?.wdaReady ? '8100 ready' : (social.deviceStatus?.bridgeReady ? '8101 native' : `${social.deviceStatus?.uiMode || 'auto'} · on-demand`),
      title: 'Remote Control',
    },
    {
      id: 'rce-watch', ico: 'rce', tone: 'ok', span: 'bento-third',
      val: '12s',
      meta: '13 sources · 4 platforms',
      title: t('nav_rce'),
    },
    {
      id: 'crawler', ico: 'crawler', tone: runningCrawls ? 'warn' : 'neutral', span: 'bento-third',
      val: String(runningCrawls || crawlList.length),
      meta: runningCrawls ? 'active crawl' : 'saved crawls',
      title: t('nav_crawler'),
    },
    {
      id: 'locallm', ico: 'server', tone: 'ok', span: 'bento-third',
      val: 'Kiwi',
      meta: 'llama · whisper · tts',
      title: 'LocalLM · Kiwi',
    },
    {
      id: 'agent', ico: 'agent', tone: '', span: 'bento-third',
      val: 'AI',
      meta: '9 tools · iPhone 7',
      title: t('nav_agent'),
    },
    {
      id: 'settings', ico: 'settings', tone: tg.inSync ? 'ok' : 'warn', span: 'bento-wide',
      val: tg.inSync ? t('in_sync') : t('not_in_sync'),
      meta: 'Telegram & Archive',
      title: t('nav_settings'),
    },
  ];

  $('dash-cards').replaceChildren(...bento.map((b) => KiwiUI.bentoTile(b, () => selectSection(b.id))));
}

// iPhone 7 Streams Hub + Per-Stream Detail Pages
const STREAM_META = {
  'imessage-sms': { ico: '💬', title: lang === 'tr' ? 'Mesajlar (iMessage & SMS)' : 'Messages (iMessage & SMS)', desc: lang === 'tr' ? 'Gelen ve giden SMS/iMessage kayıtları ve yapay zeka özetleri.' : 'Incoming/outgoing SMS & iMessage logs with AI triage.' },
  'call-history': { ico: '📞', title: lang === 'tr' ? 'Arama Geçmişi' : 'Call History', desc: lang === 'tr' ? 'Gelen, giden ve cevapsız aramalar; hızlı planlama ve otomatik yanıt.' : 'Incoming, outgoing, and missed calls with quick scheduling.' },
  'call-recorder': { ico: '🎙️', title: lang === 'tr' ? 'Ses ve Arama Kayıtları' : 'Call & Voice Recordings', desc: lang === 'tr' ? 'Whisper ile yazıya dökülen ses kayıtları ve Telegram arşivi.' : 'Audio recordings transcribed via Whisper and archived.' },
  instagram: { ico: '📸', title: 'Instagram', desc: lang === 'tr' ? 'Instagram olayları ve iPhone üzerinden uzaktan akış/DM/beğeni yönetimi.' : 'Instagram stream events and remote iPhone automation.' },
  'x-twitter': { ico: '𝕏', title: 'X (Twitter)', desc: lang === 'tr' ? 'X bildirimleri, zaman tüneli yakalama, arama ve gönderi otomasyonu.' : 'X stream events, timeline capture, search, and posting.' },
  notificationhub: { ico: '🔔', title: lang === 'tr' ? 'Bildirimler' : 'Notifications', desc: lang === 'tr' ? 'Tüm uygulamalardan yakalanan anlık bildirim akışı.' : 'Real-time notifications captured across installed apps.' },
  'ios-syslog': { ico: '🧾', title: lang === 'tr' ? 'Sistem Günlükleri' : 'System Logs', desc: lang === 'tr' ? 'iOS sistem ve güvenlik olay kayıtları.' : 'iOS system and security log events.' },
};

const priorityBadge = (p) => {
  const cls = p === 'CRITICAL' || p === 'HIGH' ? 'b-bad' : p === 'LOW' ? 'b-wait' : '';
  return el('span', { className: `badge ${cls}`, textContent: p || 'LOW' });
};

async function loadDeviceEvents() {
  const [data, act] = await Promise.all([
    api('GET', '/admin/tg/device-events?limit=25'),
    api('GET', '/admin/tg/actions?platform=instagram').catch(() => ({})),
  ]);
  if (act.deviceStatus) updateDeviceStatusUI(act.deviceStatus);
  const c = data.counts || { total: 0, highCrit: 0, notified: 0, bySource: {}, highBySource: {} };
  const stats = [
    c.total ? [t('stat_total'), String(c.total)] : null,
    c.highCrit ? [t('stat_high'), String(c.highCrit)] : null,
    c.notified ? [t('stat_notified'), String(c.notified)] : null,
  ].filter(Boolean);
  $('device-stats').hidden = stats.length === 0;
  $('device-stats').replaceChildren(...stats.map(([lbl, val]) =>
    el('div', { className: 'stat-box' }, el('span', { className: 'muted small', textContent: lbl }), el('strong', { textContent: val })),
  ));

  $('device-cards').replaceChildren(...Object.entries(STREAM_META).map(([src, meta]) => {
    const cnt = (c.bySource || {})[src] || 0;
    const hi = (c.highBySource || {})[src] || 0;
    const badgeText = hi ? `${hi} critical · ${cnt}` : cnt ? `${cnt} events` : '';
    return el('button', {
      type: 'button',
      className: 'feature-card',
      onclick: () => (src === 'instagram' || src === 'x-twitter') ? selectSection(src) : openStreamPage(src),
    },
      el('div', { className: 'fc-top' },
        el('span', { className: 'fc-ico' }, svgIcon(src, 18)),
        badgeText ? el('span', { className: `badge ${hi ? 'b-bad' : 'b-good'}`, textContent: badgeText }) : null,
      ),
      el('h4', { className: 'fc-title', textContent: meta.title }),
      el('p', { className: 'fc-desc', textContent: meta.desc }),
      el('span', { className: 'fc-foot', textContent: t('open_module') }),
    );
  }));

  const events = data.events || [];
  if (!events.length) {
    $('device-body').replaceChildren(el('tr', {}, el('td', { colSpan: 4, className: 'muted', textContent: t('device_empty') })));
    return;
  }
  $('device-body').replaceChildren(...events.map((ev) => {
    const sum = ev.ai_summary || ev.title || ev.body || '—';
    const sub = ev.title && ev.ai_summary && ev.title !== ev.ai_summary ? ev.title : (ev.app_bundle || '');
    return el('tr', {},
      el('td', {}, priorityBadge(ev.ai_priority)),
      el('td', {}, el('button', { type: 'button', className: 'small-btn', textContent: ev.source, onclick: () => openStreamPage(ev.source) })),
      el('td', {}, el('div', { textContent: sum }), sub ? el('div', { className: 'muted small', textContent: sub }) : null),
      el('td', { className: 'muted small', textContent: ev.event_ts ? when(ev.event_ts) : when(ev.ingested_at) }),
    );
  }));
}

let currentStream = 'imessage-sms';
let currentStreamPrio = '';
let currentStreamEvents = [];

function openStreamPage(src) {
  currentStream = src;
  currentStreamPrio = '';
  for (const p of document.querySelectorAll('main > section[data-panel]')) p.hidden = p.id !== 'stream-detail';
  for (const b of document.querySelectorAll('.drawer-item, .bnav-item')) b.classList.toggle('active', b.dataset.section === 'device-events');
  const meta = STREAM_META[src] || { ico: '📱', title: src, desc: '' };
  $('page-heading').textContent = meta.title;
  $('stream-title').replaceChildren(svgIcon(src, 20), el('span', { textContent: meta.title }));
  $('stream-title').className = 'inline-ico';
  $('stream-desc').textContent = meta.desc;
  $('stream-msg').textContent = '';
  $('stream-search').value = '';
  for (const b of document.querySelectorAll('#stream-prio-tabs .tab-btn')) b.classList.toggle('active', !b.dataset.prio);
  $('stream-call-bar').hidden = src !== 'call-history';
  const isSocial = src === 'instagram' || src === 'x-twitter';
  $('stream-social-form').hidden = !isSocial;
  if (isSocial) {
    const plat = src === 'x-twitter' ? 'x' : 'instagram';
    const opts = SOCIAL_ACTIONS[plat] || [];
    $('stream-social-action').replaceChildren(...opts.map(([v, lbl]) => el('option', { value: v, textContent: lbl })));
  }
  setDrawer(false);
  if (location.hash !== `#stream-${src}`) history.replaceState(null, '', `#stream-${src}`);
  guard(loadStreamDetail)();
}

function renderStreamRows() {
  const q = $('stream-search').value.trim().toLowerCase();
  const list = q
    ? currentStreamEvents.filter((ev) => `${ev.contactName || ''} ${ev.title || ''} ${ev.body || ''} ${ev.ai_summary || ''}`.toLowerCase().includes(q))
    : currentStreamEvents;

  const useIos = currentStream === 'call-history' || currentStream === 'imessage-sms' || currentStream === 'call-recorder';
  $('stream-ios-list').hidden = !useIos;
  $('stream-table-wrap').hidden = useIos;
  $('stream-batch-bar').hidden = !['imessage-sms', 'call-history'].includes(currentStream);
  $('batch-sel-del').hidden = currentStream !== 'call-history';

  if (useIos) {
    if (!list.length) {
      $('stream-ios-list').replaceChildren(el('div', { className: 'ios-row muted', textContent: t('device_empty') }));
      return;
    }
    $('stream-ios-list').replaceChildren(...list.map((ev) => {
      const delBtn = el('button', {
        type: 'button',
        className: 'small-btn inline-ico',
        title: t('delete_btn'),
        onclick: guard(async () => {
          await api('POST', '/admin/tg/device-events/manage', { action: 'delete', id: ev.id });
          await loadStreamDetail();
        }),
      }, svgIcon('close', 14));
      const ts = ev.event_ts ? when(ev.event_ts) : when(ev.ingested_at);

      if (currentStream === 'call-history') {
        const raw = ev.raw || {};
        const title = ev.title || '';
        const dir = raw.direction || (title.includes('Giden') ? 'outgoing' : title.includes('Cevapsız') ? 'missed' : 'incoming');
        const kind = raw.kind || title.split(':')[0] || 'Call';
        const displayName = ev.contactName || raw.name || title.replace(/^[^:]+:\s*/, '') || 'Unknown';
        const phone = raw.phone || '';
        const dur = typeof raw.durationSec === 'number' ? `${raw.durationSec}s` : '';
        const subParts = [kind, phone && phone !== displayName ? phone : '', dur].filter(Boolean).join(' · ');
        const icoName = dir === 'outgoing' ? 'arrow-out' : dir === 'missed' ? 'close' : 'arrow-in';
        const icoCls = dir === 'outgoing' ? 'out' : dir === 'missed' ? 'missed' : 'in';
        return el('div', { className: 'ios-row' },
          el('input', { type: 'checkbox', className: 'stream-sel', 'data-target': phone || displayName, 'data-rowid': raw.pk || '' }),
          el('div', { className: `ios-ico ${icoCls}` }, svgIcon(icoName, 16)),
          el('div', { className: 'ios-main' },
            el('div', { className: 'ios-top' },
              el('span', { className: `ios-name ${dir === 'missed' ? 'missed' : ''}`, textContent: displayName }),
              el('span', { className: 'muted small', textContent: ts }),
            ),
            el('div', { className: 'ios-sub', textContent: subParts || ev.body || '' }),
          ),
          el('div', { className: 'ios-actions' },
            KiwiUI.iconAction('eye', 'Mark Read', guard(async () => { await api('POST', '/admin/tg/actions', { platform: 'system', action: 'mark_calls', params: { mode: 'read', scope: 'one', pk: raw.pk, target: phone || displayName } }); $('stream-msg').textContent = 'Queued mark read'; })),
            KiwiUI.iconAction('eye-off', 'Mark Unread', guard(async () => { await api('POST', '/admin/tg/actions', { platform: 'system', action: 'mark_calls', params: { mode: 'unread', scope: 'one', pk: raw.pk, target: phone || displayName } }); $('stream-msg').textContent = 'Queued mark unread'; })),
            phone ? KiwiUI.iconAction('calls', 'Schedule Call', () => { selectSection('calls'); $('sched-number').value = phone; $('sched-label').value = displayName; }) : null,
            delBtn,
          ),
        );
      }

      if (currentStream === 'imessage-sms') {
        const raw = ev.raw || {};
        const title = ev.title || '';
        const isMe = Boolean(raw.isFromMe || title.includes('(Giden)'));
        const isImsg = (raw.service || title).toLowerCase().includes('imessage');
        const displayName = ev.contactName || raw.name || title.replace(/^[^:]+:\s*/, '') || 'Message';
        const initial = (displayName.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü0-9]/g, '')[0] || '?').toUpperCase();
        return el('div', { className: 'ios-row' },
          el('input', { type: 'checkbox', className: 'stream-sel', 'data-target': (ev.body || '').slice(0, 60), 'data-rowid': raw.rowid || '' }),
          el('div', { className: `ios-ico ${isImsg ? 'imsg' : 'sms'}`, textContent: initial }),
          el('div', { className: 'ios-main' },
            el('div', { className: 'ios-top' },
              el('span', { className: 'ios-name', textContent: `${displayName} · ${isMe ? 'Outgoing' : 'Incoming'}` }),
              el('span', { className: 'muted small', textContent: ts }),
            ),
            el('div', { className: `ios-bubble ${isMe ? 'me' : ''}`, textContent: ev.body || ev.ai_summary || '' }),
          ),
          el('div', { className: 'ios-actions' },
            KiwiUI.iconAction('eye', 'Mark Read', guard(async () => { await api('POST', '/admin/tg/actions', { platform: 'system', action: 'mark_messages', params: { mode: 'read', scope: 'one', rowid: raw.rowid, text: (ev.body || '').slice(0, 60) } }); $('stream-msg').textContent = 'Queued mark read'; })),
            KiwiUI.iconAction('eye-off', 'Mark Unread', guard(async () => { await api('POST', '/admin/tg/actions', { platform: 'system', action: 'mark_messages', params: { mode: 'unread', scope: 'one', rowid: raw.rowid, text: (ev.body || '').slice(0, 60) } }); $('stream-msg').textContent = 'Queued mark unread'; })),
            delBtn,
          ),
        );
      }

      // call-recorder (iOS Voice Memos style)
      return el('div', { className: 'ios-row' },
        el('div', { className: 'ios-ico memo' }, svgIcon('call-recorder', 18)),
        el('div', { className: 'ios-main' },
          el('div', { className: 'ios-top' },
            el('span', { className: 'ios-name', textContent: ev.title || 'Voice Recording' }),
            el('span', { className: 'muted small', textContent: ts }),
          ),
          el('div', { className: 'ios-bubble', textContent: ev.ai_summary || ev.body || '—' }),
        ),
        el('div', { className: 'ios-actions' }, delBtn),
      );
    }));
    return;
  }

  if (!list.length) {
    $('stream-body').replaceChildren(el('tr', {}, el('td', { colSpan: 4, className: 'muted', textContent: t('device_empty') })));
    return;
  }
  $('stream-body').replaceChildren(...list.map((ev) => {
    const sum = ev.ai_summary || ev.title || ev.body || '—';
    const detail = ev.body && ev.body !== sum ? ev.body.slice(0, 220) : (ev.title && ev.title !== sum ? ev.title : '');
    return el('tr', {},
      el('td', {}, priorityBadge(ev.ai_priority)),
      el('td', {}, el('div', { textContent: sum }), detail ? el('div', { className: 'muted small', textContent: detail }) : null),
      el('td', { className: 'muted small', textContent: ev.event_ts ? when(ev.event_ts) : when(ev.ingested_at) }),
      el('td', {}, el('button', {
        type: 'button',
        className: 'small-btn',
        textContent: t('delete_btn'),
        onclick: guard(async () => {
          await api('POST', '/admin/tg/device-events/manage', { action: 'delete', id: ev.id });
          await loadStreamDetail();
        }),
      })),
    );
  }));
}

async function loadStreamDetail() {
  const prioQs = currentStreamPrio ? `&priority=${encodeURIComponent(currentStreamPrio)}` : '';
  const data = await api('GET', `/admin/tg/device-events?source=${encodeURIComponent(currentStream)}&limit=100${prioQs}`);
  currentStreamEvents = data.events || [];
  const totalInStream = (data.counts?.bySource || {})[currentStream] || 0;
  const highInStream = (data.counts?.highBySource || {})[currentStream] || 0;
  const stats = [
    totalInStream ? [t('stat_total'), String(totalInStream)] : null,
    highInStream ? [t('stat_high'), String(highInStream)] : null,
  ].filter(Boolean);
  $('stream-stats').hidden = stats.length === 0;
  $('stream-stats').replaceChildren(...stats.map(([lbl, val]) =>
    el('div', { className: 'stat-box' }, el('span', { className: 'muted small', textContent: lbl }), el('strong', { textContent: val })),
  ));
  renderStreamRows();
}

$('stream-back').addEventListener('click', () => selectSection('device-events'));

async function runStreamBatch(mode, scope) {
  const act = currentStream === 'call-history' ? 'mark_calls' : 'mark_messages';
  if (scope === 'all') {
    await api('POST', '/admin/tg/actions', { platform: 'system', action: act, params: { mode, scope: 'all' } });
    $('stream-msg').textContent = `Queued ${mode} (all) on iPhone 7.`;
    return;
  }
  const checked = [...document.querySelectorAll('.stream-sel:checked')];
  if (!checked.length) { $('stream-msg').textContent = 'Select at least one item.'; return; }
  const ids = checked.map((c) => c.dataset.rowid).filter(Boolean);
  if (ids.length) {
    await api('POST', '/admin/tg/actions', { platform: 'system', action: act, params: { mode, scope: 'batch', ids } });
  } else {
    for (const c of checked.slice(0, 15)) {
      await api('POST', '/admin/tg/actions', { platform: 'system', action: act, params: { mode, scope: 'one', target: c.dataset.target || '' } });
    }
  }
  $('stream-msg').textContent = `Queued ${mode} for ${checked.length} item(s).`;
}
$('batch-sel-read').addEventListener('click', guard(() => runStreamBatch('read', 'batch')));
$('batch-sel-unread').addEventListener('click', guard(() => runStreamBatch('unread', 'batch')));
$('batch-all-read').addEventListener('click', guard(() => runStreamBatch('read', 'all')));
$('batch-all-unread').addEventListener('click', guard(() => runStreamBatch('unread', 'all')));
$('batch-sel-del').addEventListener('click', guard(() => runStreamBatch('delete', 'batch')));
$('calls-live-toolbar').replaceChildren(
  KiwiUI.iconAction('calls', 'Answer Call', guard(() => api('POST', '/admin/tg/actions', { platform: 'system', action: 'call_answer', params: {} })), 'primary'),
  KiwiUI.iconAction('speaker', 'Put on Speaker', guard(() => api('POST', '/admin/tg/actions', { platform: 'system', action: 'call_speaker', params: {} }))),
  KiwiUI.iconAction('mute', 'Mute / Unmute', guard(() => api('POST', '/admin/tg/actions', { platform: 'system', action: 'call_mute', params: {} }))),
  KiwiUI.iconAction('hangup', 'Hang Up', guard(() => api('POST', '/admin/tg/actions', { platform: 'system', action: 'call_hangup', params: {} })), 'danger'),
  KiwiUI.iconAction('eye', 'Mark All Calls Read', guard(() => api('POST', '/admin/tg/actions', { platform: 'system', action: 'mark_calls', params: { mode: 'read', scope: 'all' } }))),
  KiwiUI.iconAction('eye-off', 'Mark All Calls Unread', guard(() => api('POST', '/admin/tg/actions', { platform: 'system', action: 'mark_calls', params: { mode: 'unread', scope: 'all' } }))),
);
$('stream-refresh').addEventListener('click', guard(loadStreamDetail));
$('stream-search').addEventListener('input', renderStreamRows);
for (const btn of document.querySelectorAll('#stream-prio-tabs .tab-btn')) {
  btn.addEventListener('click', () => {
    currentStreamPrio = btn.dataset.prio || '';
    for (const b of document.querySelectorAll('#stream-prio-tabs .tab-btn')) b.classList.toggle('active', b === btn);
    guard(loadStreamDetail)();
  });
}
$('stream-archive').addEventListener('click', guard(async () => {
  const res = await api('POST', '/admin/tg/device-events/manage', { action: 'archive_source', source: currentStream });
  $('stream-msg').textContent = res.skipped ? t('device_up_to_date') : t('device_synced', { n: res.archived || 0 });
}));
$('stream-prune').addEventListener('click', guard(async () => {
  const res = await api('POST', '/admin/tg/device-events/manage', { action: 'clear_noise', source: currentStream });
  $('stream-msg').textContent = t('stream_pruned', { n: res.deleted || 0 });
  await loadStreamDetail();
}));
$('stream-go-calls').addEventListener('click', () => selectSection('calls'));
$('stream-go-call-prefs').addEventListener('click', () => { selectSection('settings'); selectSettingsSub('call-prefs'); });
$('stream-social-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  const plat = currentStream === 'x-twitter' ? 'x' : 'instagram';
  await api('POST', '/admin/tg/actions', {
    platform: plat,
    action: $('stream-social-action').value,
    params: { target: $('stream-social-target').value.trim(), text: $('stream-social-text').value.trim() },
  });
  $('stream-msg').textContent = t('social_queued');
  $('stream-social-target').value = '';
  $('stream-social-text').value = '';
}));

$('device-refresh').addEventListener('click', guard(loadDeviceEvents));
$('device-go-control').addEventListener('click', () => selectSection('device-control'));

const SYS_NEEDS_TARGET = new Set(['launch_app', 'open_url', 'run_shortcut', 'wda_tap', 'wda_swipe', 'kill_app', 'install_ipa', 'frida_run_hook', 'apt_install', 'install_deb']);
const SYS_NEEDS_TEXT = new Set(['wda_type', 'run_shortcut', 'clipboard_set', 'frida_run_hook']);
const SYS_PRESETS = [
  { action: 'call_answer', label: 'Answer Call', ico: 'calls' },
  { action: 'call_speaker', label: 'Put on Speaker', ico: 'calls' },
  { action: 'call_hangup', label: 'Hang Up', ico: 'close' },
  { action: 'mark_messages', label: 'Mark Msgs Read', ico: 'imessage-sms', params: { mode: 'read', scope: 'all' } },
  { action: 'mark_calls', label: 'Mark Calls Read', ico: 'call-history', params: { mode: 'read', scope: 'all' } },
  { action: 'unlock', label: 'Unlock Screen', ico: 'rules' },
  { action: 'lock', label: 'Lock Screen', ico: 'rules' },
  { action: 'home', label: 'Home Button', ico: 'device' },
  { action: 'device_info', label: 'Device Info', ico: 'device' },
  { action: 'sync_now', label: 'Sync All Streams', ico: 'archive' },
  { action: 'dump_ui', label: 'Dump Screen UI', ico: 'ios-syslog' },
  { action: 'screenshot', label: 'Screenshot', ico: 'instagram' },
  { action: 'ui_engine_start', label: 'UI Engine Start', ico: 'play' },
  { action: 'ui_engine_pause', label: 'UI Engine Pause', ico: 'eye-off' },
  { action: 'ui_engine_stop', label: 'UI Engine Stop', ico: 'stop' },
  { action: 'ui_engine_native', label: 'Use Native Bridge', ico: 'rules' },
  { action: 'clipboard_get', label: 'Read Clipboard', ico: 'copy' },
  { action: 'frida_ps', label: 'Frida Processes', ico: 'rce' },
  { action: 'ota_update', label: 'OTA Update Scripts', ico: 'download' },
  { action: 'apt_install', label: 'Install ElleKit (apt)', ico: 'download', params: { target: 'ellekit' } },
  { action: 'apt_install', label: 'Install Frida (apt)', ico: 'download', params: { target: 're.frida.server' } },
  { action: 'wda_swipe', label: 'Swipe Up', ico: 'arrow-out', params: { target: 'up' } },
  { action: 'wda_swipe', label: 'Swipe Down', ico: 'arrow-in', params: { target: 'down' } },
  { action: 'respring', label: 'Respring', ico: 'settings' },
];
for (const b of document.querySelectorAll('[data-quick-sys]')) {
  b.addEventListener('click', guard(async () => {
    const action = b.dataset.quickSys;
    const base = b.textContent.split(' ·')[0];
    await api('POST', '/admin/tg/actions', { platform: 'system', action, params: {} });
    b.textContent = `${base} · Queued`;
    setTimeout(() => { b.textContent = base; }, 2200);
  }));
}
const SYS_APPS = [
  { label: 'Instagram', bundle: 'com.burbn.instagram', ico: 'instagram' },
  { label: 'X (Twitter)', bundle: 'com.atebits.Tweetie2', ico: 'x-twitter' },
  { label: 'Phone', bundle: 'com.apple.mobilephone', ico: 'calls' },
  { label: 'Messages', bundle: 'com.apple.MobileSMS', ico: 'imessage-sms' },
  { label: 'Safari', bundle: 'com.apple.mobilesafari', ico: 'crawler' },
  { label: 'Shortcuts', bundle: 'com.apple.shortcuts', ico: 'social' },
  { label: 'Settings', bundle: 'com.apple.Preferences', ico: 'settings' },
  { label: 'Sileo', bundle: 'org.coolstar.SileoStore', ico: 'download' },
];
let sysPollTimer = null;

function syncSysWizard() {
  const act = $('sys-action').value;
  if (!act) {
    $('sys-step-params').hidden = true;
    $('sys-step-submit').hidden = true;
    return;
  }
  const reqT = SYS_NEEDS_TARGET.has(act);
  const reqX = SYS_NEEDS_TEXT.has(act);
  $('sys-target-wrap').hidden = !reqT;
  $('sys-text-wrap').hidden = !reqX;
  $('sys-step-params').hidden = !(reqT || reqX);
  const tOk = !reqT || $('sys-target').value.trim().length > 0;
  const xOk = !reqX || act === 'run_shortcut' || $('sys-text').value.trim().length > 0;
  $('sys-step-submit').hidden = !(tOk && xOk);
}

async function loadDeviceControl() {
  const data = await api('GET', '/admin/tg/actions?platform=system');
  updateDeviceStatusUI(data.deviceStatus);
  const actions = data.actions || [];
  const host = $('sys-queue-list');
  if (!actions.length) {
    host.replaceChildren(el('div', { className: 'muted small', style: 'padding:.9rem;', textContent: t('social_empty') }));
  } else {
    host.replaceChildren(...actions.map((a) => el('div', { className: 'ios-row' },
      el('div', { className: 'ios-main' },
        el('div', { className: 'ios-top' },
          el('span', { className: 'ios-name mono', textContent: a.action }),
          el('span', { className: `badge ${a.status === 'done' ? 'b-good' : a.status === 'failed' ? 'b-bad' : 'b-wait'}`, textContent: a.status }),
        ),
        a.result_summary ? el('div', { className: 'ios-sub', textContent: a.result_summary }) : null,
      ),
      el('div', { className: 'ios-actions' },
        el('button', {
          type: 'button',
          className: 'small-btn inline-ico',
          onclick: guard(async () => {
            await api('POST', '/admin/tg/actions', { mode: 'delete', id: a.id });
            await loadDeviceControl();
          }),
        }, svgIcon('close', 14)),
      ),
    )));
  }

  clearTimeout(sysPollTimer);
  if (actions.some((a) => a.status === 'pending' || a.status === 'running')) {
    sysPollTimer = setTimeout(() => {
      if (!$('device-control').hidden) guard(loadDeviceControl)();
    }, 3500);
  }
  renderAppManager(actions);
  renderFridaLab(actions);
}

let cachedAppsSnap = { running: [], installed: [] };
function renderAppManager(actions) {
  const latest = (actions || []).find((a) => a.action === 'list_apps' && a.status === 'done' && a.result_summary);
  if (latest) {
    try { cachedAppsSnap = JSON.parse(latest.result_summary); } catch { /* ignore */ }
  }
  const runList = Array.isArray(cachedAppsSnap.running) ? cachedAppsSnap.running : [];
  $('sys-running-list').replaceChildren(...(runList.length
    ? runList.map((r) => KiwiUI.listRow(
        r.name || r.exe || 'App',
        `PID ${r.pid} · ${r.memMb || 0} MB · CPU ${r.cpu || '0'}%${r.bundleId ? ` · ${r.bundleId}` : ''}`,
        el('div', { className: 'row', style: 'gap:.35rem;' },
          r.bundleId ? el('button', { type: 'button', className: 'small-btn', textContent: 'Switch', onclick: guard(async () => { await api('POST', '/admin/tg/actions', { platform: 'system', action: 'launch_app', params: { target: r.bundleId } }); await loadDeviceControl(); }) }) : null,
          el('button', { type: 'button', className: 'small-btn', textContent: 'Kill', onclick: guard(async () => { await api('POST', '/admin/tg/actions', { platform: 'system', action: 'kill_app', params: { target: String(r.pid) } }); await loadDeviceControl(); }) }),
        ),
      ))
    : [el('div', { className: 'muted small', style: 'padding:.9rem;', textContent: 'Click "Scan Apps" to list running & installed apps from DRVOID.' })]));

  const q = ($('sys-app-search')?.value || '').trim().toLowerCase();
  const instList = (Array.isArray(cachedAppsSnap.installed) ? cachedAppsSnap.installed : []).filter((a) => !q || (a.name || '').toLowerCase().includes(q) || (a.bundleId || '').toLowerCase().includes(q));
  $('sys-installed-list').replaceChildren(...(instList.length
    ? instList.slice(0, 60).map((a) => KiwiUI.listRow(
        a.name || a.bundleId,
        `${a.bundleId}${a.version ? ` · v${a.version}` : ''} · ${a.kind}`,
        el('button', { type: 'button', className: 'small-btn', textContent: 'Open', onclick: guard(async () => { await api('POST', '/admin/tg/actions', { platform: 'system', action: 'launch_app', params: { target: a.bundleId } }); await loadDeviceControl(); }) }),
      ))
    : [el('div', { className: 'muted small', style: 'padding:.9rem;', textContent: cachedAppsSnap.installed?.length ? 'No matching apps.' : 'Click "Scan Apps" to load installed apps.' })]));
}

$('sys-apps-refresh').addEventListener('click', guard(async () => {
  await api('POST', '/admin/tg/actions', { platform: 'system', action: 'list_apps', params: {} });
  await loadDeviceControl();
}));
$('sys-uicache-btn').addEventListener('click', guard(async () => {
  await api('POST', '/admin/tg/actions', { platform: 'system', action: 'uicache', params: {} });
  await loadDeviceControl();
}));
$('sys-install-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  const url = $('sys-ipa-url').value.trim();
  if (!url) return;
  await api('POST', '/admin/tg/actions', { platform: 'system', action: 'install_ipa', params: { target: url } });
  $('sys-ipa-url').value = '';
  await loadDeviceControl();
}));
$('sys-app-search').addEventListener('input', () => renderAppManager([]));

const FRIDA_SCRIPTS = [
  { id: '01_objc_recon.js', title: 'ObjC Runtime Recon', desc: 'Enumerates bundle ID, modules, and app ObjC classes.', ico: 'rce', defTarget: 'SpringBoard' },
  { id: '02_net_exfil_watch.js', title: 'Network Exfil Watch', desc: 'Hooks NSURLSession requests and logs target URLs & HTTP methods.', ico: 'crawler', defTarget: 'Instagram' },
  { id: '03_pasteboard_watch.js', title: 'Pasteboard Watch', desc: 'Hooks UIPasteboard setString: writes inside the target process.', ico: 'copy', defTarget: 'SpringBoard' },
  { id: '04_secret_mem_scan.js', title: 'Memory Secret Scan', desc: 'Scans readable memory ranges for Bearer/API token patterns.', ico: 'rules', defTarget: 'SpringBoard' },
  { id: '05_session_report.js', title: 'Session Report', desc: 'Collects PID, arch, thread/module/class counts & bundle summary.', ico: 'info', defTarget: 'SpringBoard' },
  { id: '06_ui_viewcontroller_dump.js', title: 'ViewController Dump', desc: 'Walks active UIViewController hierarchy and top-most screen state.', ico: 'device', defTarget: 'Instagram' },
  { id: '07_nsuserdefaults_dump.js', title: 'NSUserDefaults Dump', desc: 'Dumps stored app preference keys and configuration values.', ico: 'settings', defTarget: 'Instagram' },
  { id: '08_url_scheme_watch.js', title: 'URL Scheme Watch', desc: 'Hooks UIApplication openURL: to trace triggered deeplinks.', ico: 'arrow-out', defTarget: 'SpringBoard' },
  { id: '09_sqlite_query_watch.js', title: 'SQLite Query Watch', desc: 'Hooks sqlite3_prepare_v2 to log SQL queries in real time.', ico: 'archive', defTarget: 'Messages' },
  { id: '10_ssl_pinning_bypass.js', title: 'SSL Pinning Bypass', desc: 'Hooks SecTrustEvaluateWithError for authorized lab traffic inspection.', ico: 'unlock', defTarget: 'Instagram' },
];
const FRIDA_QUICK_TARGETS = ['SpringBoard', 'Instagram', 'X', 'Phone', 'Messages', 'Safari'];
let activeFridaId = null;
let lastSysActions = [];

function parseActionParams(a) {
  try { return JSON.parse(a.params_json || '{}'); } catch { return {}; }
}

function renderFridaLab(actions) {
  lastSysActions = actions || lastSysActions || [];
  const psAct = lastSysActions.find((a) => a.action === 'frida_ps' && a.status === 'done' && a.result_summary);
  const psOut = $('frida-ps-out');
  if (psOut) {
    if (psAct) {
      psOut.hidden = false;
      psOut.textContent = psAct.result_summary;
    } else {
      psOut.hidden = true;
    }
  }

  const cardsHost = $('frida-cards');
  if (cardsHost) {
    cardsHost.replaceChildren(...FRIDA_SCRIPTS.map((s) => {
      const runs = lastSysActions.filter((a) => a.action === 'frida_run_hook' && parseActionParams(a).text === s.id);
      const latest = runs[0];
      const st = latest ? latest.status : 'ready';
      const tone = st === 'done' ? 'ok' : (st === 'failed' ? 'danger' : (st === 'pending' || st === 'running' ? 'warn' : 'neutral'));
      const card = KiwiUI.bentoTile({
        id: s.id,
        ico: s.ico,
        tone,
        span: 'bento-third',
        val: s.title,
        meta: latest ? `${st} · ${when(latest.created_at)}` : s.desc,
        title: s.id,
      });
      card.style.cursor = 'pointer';
      card.addEventListener('click', () => openFridaScript(s.id));
      return card;
    }));
  }

  if (activeFridaId) openFridaScript(activeFridaId, true);
}

function openFridaScript(scriptId, keepInput = false) {
  const spec = FRIDA_SCRIPTS.find((s) => s.id === scriptId);
  if (!spec) return;
  activeFridaId = scriptId;
  $('frida-list-view').hidden = true;
  $('frida-detail-view').hidden = false;
  $('frida-d-title').textContent = `${spec.title} (${spec.id})`;
  $('frida-d-desc').textContent = spec.desc;
  if (!keepInput && !$('frida-d-target').value.trim()) $('frida-d-target').value = spec.defTarget;

  $('frida-d-targets').replaceChildren(...FRIDA_QUICK_TARGETS.map((tgt) =>
    el('button', {
      type: 'button',
      className: 'small-btn',
      textContent: tgt,
      onclick: () => { $('frida-d-target').value = tgt; },
    }),
  ));

  const runs = (lastSysActions || []).filter((a) => a.action === 'frida_run_hook' && parseActionParams(a).text === scriptId);
  const latest = runs[0];
  const st = latest ? latest.status : 'ready';
  const badge = $('frida-d-state');
  badge.textContent = st;
  badge.className = `badge ${st === 'done' ? 'b-good' : st === 'failed' ? 'b-bad' : st === 'ready' ? '' : 'b-wait'}`;
  $('frida-d-out').textContent = latest?.result_summary || 'No output yet. Click Run Hook to queue on DRVOID.';
  $('frida-d-history').replaceChildren(...runs.slice(0, 8).map((r) =>
    KiwiUI.listRow(
      `${parseActionParams(r).target || 'SpringBoard'} · ${r.status}`,
      `${when(r.created_at)}${r.result_summary ? ` — ${r.result_summary.slice(0, 90)}` : ''}`,
    ),
  ));
}

$('frida-back')?.addEventListener('click', () => {
  activeFridaId = null;
  $('frida-detail-view').hidden = true;
  $('frida-list-view').hidden = false;
});
$('frida-d-refresh')?.addEventListener('click', guard(loadDeviceControl));
$('frida-start-btn')?.addEventListener('click', guard(async () => {
  await api('POST', '/admin/tg/actions', { platform: 'system', action: 'frida_server_start', params: {} });
  $('frida-msg').textContent = 'frida_server_start queued.';
  await loadDeviceControl();
}));
$('frida-stop-btn')?.addEventListener('click', guard(async () => {
  await api('POST', '/admin/tg/actions', { platform: 'system', action: 'frida_server_stop', params: {} });
  $('frida-msg').textContent = 'frida_server_stop queued.';
  await loadDeviceControl();
}));
$('frida-d-start')?.addEventListener('click', guard(async () => {
  await api('POST', '/admin/tg/actions', { platform: 'system', action: 'frida_server_start', params: {} });
  $('frida-d-msg').textContent = 'frida_server_start queued.';
  await loadDeviceControl();
}));
$('frida-d-stop')?.addEventListener('click', guard(async () => {
  await api('POST', '/admin/tg/actions', { platform: 'system', action: 'frida_server_stop', params: {} });
  $('frida-d-msg').textContent = 'frida_server_stop queued.';
  await loadDeviceControl();
}));
$('frida-ps-btn')?.addEventListener('click', guard(async () => {
  await api('POST', '/admin/tg/actions', { platform: 'system', action: 'frida_ps', params: {} });
  $('frida-msg').textContent = 'frida_ps queued — refreshing list.';
  await loadDeviceControl();
}));
$('frida-d-form')?.addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  if (!activeFridaId) return;
  const target = $('frida-d-target').value.trim() || 'SpringBoard';
  await api('POST', '/admin/tg/actions', { platform: 'system', action: 'frida_run_hook', params: { target, text: activeFridaId } });
  $('frida-d-msg').textContent = `Queued ${activeFridaId} on ${target}.`;
  await loadDeviceControl();
}));

// Live Screen Viewer (Screenshot, Stream, Pause, Stop, Record, Click-to-Tap)
let screenStreamTimer = null;
let screenState = 'off'; // off | streaming | paused
let screenRec = false;

async function refreshScreenImg() {
  const res = await fetch(`/admin/tg/screen?t=${Date.now()}`, { credentials: 'same-origin' });
  const img = $('device-screen-img');
  const empty = $('device-screen-empty');
  if (res.status === 200) {
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    img.src = url;
    img.style.display = 'block';
    empty.hidden = true;
    const ts = res.headers.get('x-screen-updated');
    if (ts) $('screen-meta').textContent = `Updated ${when(Number(ts))} · Click image to tap`;
  }
}

function renderScreenToolbar() {
  const send = (action, nextState, nextRec) => guard(async () => {
    await api('POST', '/admin/tg/actions', { platform: 'system', action, params: {} });
    if (nextState !== undefined) screenState = nextState;
    if (nextRec !== undefined) screenRec = nextRec;
    if (screenStreamTimer) { clearInterval(screenStreamTimer); screenStreamTimer = null; }
    if (screenState === 'streaming' || screenRec) {
      screenStreamTimer = setInterval(() => {
        if (!document.hidden && !$('device-control').hidden) refreshScreenImg().catch(() => {});
      }, 2200);
    }
    if (action === 'screenshot') setTimeout(() => refreshScreenImg().catch(() => {}), 2500);
    renderScreenToolbar();
  });

  const btns = [
    KiwiUI.iconAction('instagram', 'Capture Screenshot', send('screenshot'), 'primary'),
    screenState !== 'streaming'
      ? KiwiUI.iconAction('play', 'Start Live Stream', send('screen_stream_start', 'streaming'))
      : KiwiUI.iconAction('eye-off', 'Pause Stream', send('screen_stream_pause', 'paused')),
    screenState !== 'off'
      ? KiwiUI.iconAction('stop', 'Stop Stream', send('screen_stream_stop', 'off'), 'danger')
      : null,
    !screenRec
      ? KiwiUI.iconAction('call-recorder', 'Start Recording', send('screen_record_start', undefined, true))
      : KiwiUI.iconAction('stop', 'Stop Recording', send('screen_record_stop', undefined, false), 'danger'),
    KiwiUI.iconAction('refresh', 'Refresh Frame', () => guard(refreshScreenImg)()),
    KiwiUI.iconAction('play', 'UI Engine: Start / Auto', send('ui_engine_start')),
    KiwiUI.iconAction('eye-off', 'UI Engine: Pause', send('ui_engine_pause', 'paused')),
    KiwiUI.iconAction('stop', 'UI Engine: Stop', send('ui_engine_stop', 'off', false), 'danger'),
  ].filter(Boolean);
  $('screen-toolbar').replaceChildren(...btns);
}
renderScreenToolbar();

$('device-screen-img').addEventListener('click', guard(async (e) => {
  const img = $('device-screen-img');
  const rect = img.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = Math.round(((e.clientX - rect.left) / rect.width) * 375);
  const y = Math.round(((e.clientY - rect.top) / rect.height) * 667);
  $('screen-meta').textContent = `Tapping (${x}, ${y})…`;
  await api('POST', '/admin/tg/actions', { platform: 'system', action: 'wda_tap', params: { target: `${x},${y}` } });
  setTimeout(() => refreshScreenImg().catch(() => {}), 1500);
}));

$('sys-presets').replaceChildren(...SYS_PRESETS.map((p) =>
  el('button', {
    type: 'button',
    className: 'preset-btn',
    onclick: guard(async () => {
      await api('POST', '/admin/tg/actions', { platform: 'system', action: p.action, params: p.params || {} });
      $('sys-msg').textContent = t('social_queued');
      await loadDeviceControl();
    }),
  }, svgIcon(p.ico, 18), el('span', { textContent: p.label })),
));
$('sys-apps').replaceChildren(...SYS_APPS.map((app) =>
  el('button', {
    type: 'button',
    className: 'preset-btn',
    onclick: guard(async () => {
      await api('POST', '/admin/tg/actions', { platform: 'system', action: 'launch_app', params: { target: app.bundle } });
      $('sys-msg').textContent = `Queued launch: ${app.label}`;
      await loadDeviceControl();
    }),
  }, svgIcon(app.ico, 18), el('span', { textContent: app.label })),
));
$('sys-action').addEventListener('change', syncSysWizard);
$('sys-target').addEventListener('input', syncSysWizard);
$('sys-text').addEventListener('input', syncSysWizard);
$('sys-refresh').addEventListener('click', guard(loadDeviceControl));
$('sys-action-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  const act = $('sys-action').value;
  await api('POST', '/admin/tg/actions', {
    platform: 'system',
    action: act,
    params: { target: $('sys-target').value.trim(), text: $('sys-text').value.trim() },
  });
  $('sys-msg').textContent = t('social_queued');
  $('sys-action').value = '';
  $('sys-target').value = '';
  $('sys-text').value = '';
  syncSysWizard();
  await loadDeviceControl();
}));
async function runSmartEventsSync() {
  const res = await api('POST', '/admin/tg/device-sync');
  const msg = res.skipped ? t('device_up_to_date') : t('device_synced', { n: res.archived || 0 });
  $('device-sync-msg').textContent = msg;
  $('contacts-sync-msg').textContent = msg;
  $('sync-status-row').hidden = false;
}
$('device-sync').addEventListener('click', guard(runSmartEventsSync));
$('settings-device-sync').addEventListener('click', guard(runSmartEventsSync));

// Calls & iOS/macOS Contact Picker + Progressive Wizard
let selectedContactPhone = '';
function syncCallWizard() {
  const num = $('sched-number').value.trim();
  const hasNum = num.length >= 3;
  $('call-step-2').hidden = !hasNum;
  if (hasNum) {
    const lbl = $('sched-label').value.trim();
    $('call-picked-pill').textContent = lbl ? `${lbl} · ${num}` : num;
  }
  const hasTime = Boolean($('sched-time').value);
  $('call-step-3').hidden = !(hasNum && hasTime);
}

function renderIosContacts(contacts) {
  const host = $('ios-contact-list');
  if (!contacts.length) {
    host.replaceChildren(el('div', { className: 'muted small', style: 'padding:.75rem;', textContent: lang === 'tr' ? 'Eşleşen kişi yok. Aşağıdan numara girebilirsiniz.' : 'No matching contacts. Enter a number below.' }));
    return;
  }
  const sorted = [...contacts].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'tr'));
  const groups = new Map();
  for (const c of sorted) {
    const ch = (c.name || '#').trim().charAt(0).toUpperCase();
    const key = /[A-ZÇĞİÖŞÜ]/.test(ch) ? ch : '#';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  }
  const nodes = [];
  for (const [letter, items] of groups) {
    nodes.push(el('div', { className: 'ios-contact-sec', textContent: letter }));
    for (const c of items) {
      const initials = (c.name || '?').split(/\s+/).slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || '?';
      const isSel = selectedContactPhone === c.phone;
      nodes.push(
        el('button', {
          type: 'button',
          role: 'option',
          'aria-selected': String(isSel),
          className: `ios-contact-row ${isSel ? 'selected' : ''}`,
          onclick: () => {
            selectedContactPhone = c.phone;
            $('sched-number').value = c.phone;
            $('sched-label').value = c.name;
            renderIosContacts(contacts);
            syncCallWizard();
          },
        },
          el('span', { className: 'ios-avatar', textContent: initials }),
          el('span', { className: 'ios-contact-info' },
            el('span', { className: 'ios-contact-name', textContent: c.name }),
            el('span', { className: 'ios-contact-num mono', textContent: c.phone }),
          ),
          isSel ? el('span', { className: 'ios-contact-check' }, svgIcon('check', 16)) : null,
        ),
      );
    }
  }
  host.replaceChildren(...nodes);
}

async function loadContacts(q = '') {
  const data = await api('GET', `/admin/tg/contacts?q=${encodeURIComponent(q)}&limit=120`);
  renderIosContacts(data.contacts || []);
}
$('contact-search').addEventListener('input', (e) => guard(() => loadContacts(e.target.value))());
$('sched-number').addEventListener('input', () => {
  selectedContactPhone = $('sched-number').value.trim();
  syncCallWizard();
});
$('sched-time').addEventListener('input', syncCallWizard);
$('sched-label').addEventListener('input', syncCallWizard);

$('contacts-sync').addEventListener('click', guard(async () => {
  const res = await api('POST', '/admin/tg/contacts/sync');
  $('contacts-sync-msg').textContent = res.skipped ? t('contacts_up_to_date') : t('contacts_synced', { n: res.archived || 0 });
  $('sync-status-row').hidden = false;
}));

async function loadCalls() {
  const [data, act] = await Promise.all([
    api('GET', '/admin/tg/calls'),
    api('GET', '/admin/tg/actions?platform=instagram').catch(() => ({})),
  ]);
  if (act.deviceStatus) updateDeviceStatusUI(act.deviceStatus);
  $('auto-answer-toggle').checked = Boolean(data.settings?.autoAnswer);
  $('call-allowlist').value = data.settings?.allowlist || '';
  const list = data.scheduled || [];
  if (!list.length) {
    $('calls-body').replaceChildren(el('tr', {}, el('td', { colSpan: 5, className: 'muted', textContent: t('calls_empty') })));
    return;
  }
  $('calls-body').replaceChildren(...list.map((c) => el('tr', {},
    el('td', { className: 'mono', textContent: c.target_number }),
    el('td', { textContent: c.label || '—' }),
    el('td', { className: 'muted small', textContent: when(c.run_at) }),
    el('td', {}, el('span', { className: `badge ${c.status === 'done' ? 'b-good' : c.status === 'failed' ? 'b-bad' : 'b-wait'}`, textContent: c.status })),
    el('td', {}, el('button', { type: 'button', className: 'small-btn', textContent: t('delete_btn'), onclick: guard(async () => { await api('POST', '/admin/tg/calls', { action: 'delete', id: c.id }); await loadCalls(); }) })),
  )));
}
$('calls-refresh').addEventListener('click', guard(loadCalls));
$('call-settings-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  await api('POST', '/admin/tg/calls', {
    action: 'settings',
    autoAnswer: $('auto-answer-toggle').checked,
    allowlist: $('call-allowlist').value,
  });
  await loadCalls();
}));
$('call-schedule-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  await api('POST', '/admin/tg/calls', {
    action: 'schedule',
    targetNumber: $('sched-number').value,
    label: $('sched-label').value,
    runAt: $('sched-time').value,
  });
  selectedContactPhone = '';
  $('sched-number').value = '';
  $('sched-label').value = '';
  $('sched-time').value = '';
  syncCallWizard();
  await Promise.all([loadCalls(), loadContacts($('contact-search').value)]);
}));

// Dedicated Instagram & X Pages with Segmented Subpages + Wizard + Real-time Poll
const SOCIAL_CFG = {
  instagram: {
    section: 'instagram', source: 'instagram', platform: 'instagram',
    sel: 'ig-action-select', paramsStep: 'ig-step-params', submitStep: 'ig-step-submit',
    targetWrap: 'ig-target-wrap', textWrap: 'ig-text-wrap',
    target: 'ig-target', text: 'ig-text', form: 'ig-action-form', msg: 'ig-msg',
    feedSearch: 'ig-feed-search', feedList: 'ig-feed-list', queueList: 'ig-queue-list',
    presetsHost: 'ig-presets', refreshBtn: 'ig-refresh',
    needsTarget: new Set(['open_profile']),
    needsText: new Set([]),
    presets: [
      { action: 'open_dm', label: 'Open & Fetch DMs', ico: 'imessage-sms' },
      { action: 'open_reels', label: 'Open Reels', ico: 'instagram' },
      { action: 'like_feed', label: 'Like & Scroll Feed', ico: 'social' },
      { action: 'open_app', label: 'Open Instagram', ico: 'device' },
    ],
  },
  'x-twitter': {
    section: 'x-twitter', source: 'x-twitter', platform: 'x',
    sel: 'x-action-select', paramsStep: 'x-step-params', submitStep: 'x-step-submit',
    targetWrap: 'x-target-wrap', textWrap: 'x-text-wrap',
    target: 'x-target', text: 'x-text', form: 'x-action-form', msg: 'x-msg',
    feedSearch: 'x-feed-search', feedList: 'x-feed-list', queueList: 'x-queue-list',
    presetsHost: 'x-presets', refreshBtn: 'x-refresh',
    needsTarget: new Set(['open_profile', 'search_x']),
    needsText: new Set(['post_tweet']),
    presets: [
      { action: 'capture_timeline', label: 'Capture Timeline', ico: 'x-twitter' },
      { action: 'open_dm', label: 'Open DMs', ico: 'imessage-sms' },
      { action: 'like_feed', label: 'Like & Scroll Feed', ico: 'social' },
      { action: 'search_x', label: 'Search Trends (AI)', ico: 'search', params: { target: 'AI' } },
    ],
  },
};

let socialFeedCache = { instagram: [], 'x-twitter': [] };
let socialPollTimer = null;

function syncSocialWizard(key) {
  const cfg = SOCIAL_CFG[key];
  const act = $(cfg.sel).value;
  if (!act) {
    $(cfg.paramsStep).hidden = true;
    $(cfg.submitStep).hidden = true;
    return;
  }
  const reqTarget = cfg.needsTarget.has(act);
  const reqText = cfg.needsText.has(act);
  $(cfg.targetWrap).hidden = !reqTarget;
  $(cfg.textWrap).hidden = !reqText;
  $(cfg.paramsStep).hidden = !(reqTarget || reqText);
  const targetOk = !reqTarget || $(cfg.target).value.trim().length > 0;
  const textOk = !reqText || $(cfg.text).value.trim().length > 0;
  $(cfg.submitStep).hidden = !(targetOk && textOk);
}

function renderSocialFeed(key) {
  const cfg = SOCIAL_CFG[key];
  const q = $(cfg.feedSearch).value.trim().toLowerCase();
  const list = (socialFeedCache[key] || []).filter((ev) => !q || `${ev.title || ''} ${ev.body || ''} ${ev.ai_summary || ''}`.toLowerCase().includes(q));
  const host = $(cfg.feedList);
  if (!list.length) {
    host.replaceChildren(el('div', { className: 'muted small', style: 'padding:.9rem;', textContent: t('device_empty') }));
    return;
  }
  host.replaceChildren(...list.map((ev) => el('div', { className: 'ios-row' },
    el('div', { className: 'ios-ico imsg' }, svgIcon(cfg.source, 16)),
    el('div', { className: 'ios-main' },
      el('div', { className: 'ios-top' },
        el('span', { className: 'ios-name', textContent: ev.title || cfg.section }),
        el('span', { className: 'muted small', textContent: ev.event_ts ? when(ev.event_ts) : when(ev.ingested_at) }),
      ),
      el('div', { className: 'ios-bubble', textContent: ev.ai_summary || ev.body || '—' }),
    ),
    el('div', { className: 'ios-actions' },
      el('button', {
        type: 'button',
        className: 'small-btn inline-ico',
        onclick: guard(async () => {
          await api('POST', '/admin/tg/device-events/manage', { action: 'delete', id: ev.id });
          await loadSocialPage(key);
        }),
      }, svgIcon('close', 14)),
    ),
  )));
}

async function loadSocialPage(key) {
  const cfg = SOCIAL_CFG[key];
  const [evData, actData] = await Promise.all([
    api('GET', `/admin/tg/device-events?source=${encodeURIComponent(cfg.source)}&limit=50`),
    api('GET', `/admin/tg/actions?platform=${encodeURIComponent(cfg.platform)}`),
  ]);
  updateDeviceStatusUI(actData.deviceStatus);
  socialFeedCache[key] = evData.events || [];
  renderSocialFeed(key);

  const actions = actData.actions || [];
  const qHost = $(cfg.queueList);
  if (!actions.length) {
    qHost.replaceChildren(el('div', { className: 'muted small', style: 'padding:.9rem;', textContent: t('social_empty') }));
  } else {
    qHost.replaceChildren(...actions.map((a) => el('div', { className: 'ios-row' },
      el('div', { className: 'ios-main' },
        el('div', { className: 'ios-top' },
          el('span', { className: 'ios-name mono', textContent: a.action }),
          el('span', { className: `badge ${a.status === 'done' ? 'b-good' : a.status === 'failed' ? 'b-bad' : 'b-wait'}`, textContent: a.status }),
        ),
        a.result_summary ? el('div', { className: 'ios-sub', textContent: a.result_summary }) : null,
      ),
      el('div', { className: 'ios-actions' },
        el('button', {
          type: 'button',
          className: 'small-btn inline-ico',
          onclick: guard(async () => {
            await api('POST', '/admin/tg/actions', { mode: 'delete', id: a.id });
            await loadSocialPage(key);
          }),
        }, svgIcon('close', 14)),
      ),
    )));
  }

  $(cfg.presetsHost).replaceChildren(...cfg.presets.map((p) =>
    el('button', {
      type: 'button',
      className: 'preset-btn',
      onclick: guard(async () => {
        await api('POST', '/admin/tg/actions', { platform: cfg.platform, action: p.action, params: p.params || {} });
        $(cfg.msg).textContent = t('social_queued');
        await loadSocialPage(key);
      }),
    }, svgIcon(p.ico, 18), el('span', { textContent: p.label })),
  ));

  clearTimeout(socialPollTimer);
  if (actions.some((a) => a.status === 'pending' || a.status === 'running')) {
    socialPollTimer = setTimeout(() => {
      if (!$(cfg.section).hidden) guard(() => loadSocialPage(key))();
    }, 3500);
  }
}

for (const seg of document.querySelectorAll('.ios-segmented[data-seg-for]')) {
  const sec = seg.dataset.segFor;
  for (const btn of seg.querySelectorAll('.seg-btn')) {
    btn.addEventListener('click', () => {
      for (const b of seg.querySelectorAll('.seg-btn')) b.classList.toggle('active', b === btn);
      for (const sub of document.querySelectorAll(`.social-sub[data-social-sub^="${sec}:"]`)) {
        sub.hidden = sub.dataset.socialSub !== `${sec}:${btn.dataset.sub}`;
      }
    });
  }
}

for (const key of Object.keys(SOCIAL_CFG)) {
  const cfg = SOCIAL_CFG[key];
  $(cfg.sel).addEventListener('change', () => syncSocialWizard(key));
  $(cfg.target).addEventListener('input', () => syncSocialWizard(key));
  $(cfg.text).addEventListener('input', () => syncSocialWizard(key));
  $(cfg.feedSearch).addEventListener('input', () => renderSocialFeed(key));
  $(cfg.refreshBtn).addEventListener('click', guard(() => loadSocialPage(key)));
  $(cfg.form).addEventListener('submit', guard(async (e) => {
    e.preventDefault();
    await api('POST', '/admin/tg/actions', {
      platform: cfg.platform,
      action: $(cfg.sel).value,
      params: { target: $(cfg.target).value.trim(), text: $(cfg.text).value.trim() },
    });
    $(cfg.msg).textContent = t('social_queued');
    $(cfg.sel).value = '';
    $(cfg.target).value = '';
    $(cfg.text).value = '';
    syncSocialWizard(key);
    await loadSocialPage(key);
  }));
}

// Telegram
async function loadTelegram() {
  const data = await api('GET', '/admin/tg/webhook');
  $('tg-setup').hidden = Boolean(data.inSync);
  const status = el('span', { className: `badge ${data.inSync ? 'b-good' : 'b-bad'}`, textContent: data.inSync ? t('in_sync') : t('not_in_sync') });
  const items = [[t('f_sync'), status]];
  if (data.actual?.pendingUpdateCount) items.push([t('f_pending'), String(data.actual.pendingUpdateCount)]);
  if (data.actual?.lastErrorMessage) items.push([t('f_error'), data.actual.lastErrorMessage]);
  if (data.actual?.lastErrorDate) items.push([t('f_error_at'), when(data.actual.lastErrorDate * 1000)]);
  $('tg-info').replaceChildren(...items.flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', {}, v)]));
}
$('tg-refresh').addEventListener('click', guard(loadTelegram));
$('tg-setup').addEventListener('click', guard(async () => {
  const res = await api('POST', '/admin/tg/setup');
  await loadTelegram();
  $('tg-info').append(el('dt', { textContent: 'Bot' }), el('dd', { textContent: t('tg_setup_done', { bot: res.bot || '?' }) }));
}));

// Crawler
let crawlTimer = null;
const badgeFor = (s) => el('span', { className: `badge ${s === 'done' ? 'b-good' : s === 'failed' || s === 'stopped' ? 'b-bad' : 'b-wait'}`, textContent: s });

async function renderJob(id) {
  const [job, pg] = await Promise.all([
    api('GET', `/crawl/crawls/${encodeURIComponent(id)}`),
    api('GET', `/crawl/crawls/${encodeURIComponent(id)}/pages`),
  ]);
  const pages = pg.pages || [];
  $('crawl-view').hidden = false;
  $('crawl-status').textContent = t('crawl_line', {
    status: job.status, done: job.done ?? 0, max: job.max_pages ?? job.maxPages ?? 0, failed: job.failed ?? 0, queued: job.queued ?? 0,
  });
  $('crawl-stop').hidden = job.status !== 'running';
  $('crawl-stop').onclick = guard(async () => { await api('POST', `/crawl/crawls/${encodeURIComponent(id)}/stop`); await renderJob(id); });
  $('pages-body').replaceChildren(...pages.map((p) => el('tr', {},
    el('td', {}, badgeFor(p.status)), el('td', { textContent: String(p.depth) }),
    el('td', {}, link(p.url), p.title ? el('div', { className: 'muted small', textContent: p.title }) : null),
  )));
  if (job.status === 'running') {
    clearTimeout(crawlTimer);
    crawlTimer = setTimeout(() => guard(() => renderJob(id))(), 2500);
  } else {
    await loadRecent();
  }
}
async function loadRecent() {
  const { crawls } = await api('GET', '/crawl/crawls');
  $('recent').replaceChildren(...(crawls || []).map((j) => el('li', {},
    el('button', { type: 'button', className: 'small-btn', textContent: j.seed, onclick: guard(() => renderJob(j.id)) }),
    el('span', { className: 'row' }, badgeFor(j.status), el('span', { className: 'muted small', textContent: `${j.done ?? 0}/${j.max_pages ?? 0}` })),
  )));
}
$('crawl-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  const { id } = await api('POST', '/crawl/crawls', {
    seed: $('seed').value, maxPages: Number($('max-pages').value), maxDepth: Number($('max-depth').value), sameHost: $('same-host').checked,
  });
  await renderJob(id);
}));

// Agent (Durable Object sessions: POST /agent/sessions/:id/messages, GET/DELETE /agent/sessions/:id, GET /agent/tools)
let agentSessionId = localStorage.getItem('agentSessionId') || 'admin-main';
function addTurn(who, text, meta) {
  const item = el('li', { className: who });
  if (meta) item.append(el('span', { className: 'meta', textContent: meta }));
  item.append(document.createTextNode(text));
  $('chat').append(item);
  item.scrollIntoView({ block: 'nearest' });
  return item;
}
async function loadAgentSession() {
  const [hist, toolsRes] = await Promise.all([
    api('GET', `/agent/sessions/${encodeURIComponent(agentSessionId)}`).catch(() => ({ messages: [] })),
    api('GET', '/agent/tools').catch(() => ({ tools: [] })),
  ]);
  const turns = Array.isArray(hist.messages) ? hist.messages : [];
  $('chat').replaceChildren();
  for (const m of turns) {
    addTurn(m.role === 'user' ? 'user' : 'assistant', m.content || '', m.steps ? t('steps', { n: m.steps }) : '');
  }
  const toolCount = Array.isArray(toolsRes.tools) ? toolsRes.tools.length : 0;
  if (toolCount && $('agent-quick').dataset.loaded !== '1') {
    $('agent-quick').dataset.loaded = '1';
    $('agent-quick').prepend(el('span', { className: 'badge b-wait', textContent: `${toolCount} tools` }));
  }
}
$('agent-new').addEventListener('click', guard(async () => {
  await api('DELETE', `/agent/sessions/${encodeURIComponent(agentSessionId)}`).catch(() => {});
  agentSessionId = `admin-${Date.now().toString(36)}`;
  localStorage.setItem('agentSessionId', agentSessionId);
  $('chat').replaceChildren();
}));
$('agent-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  const message = $('agent-text').value.trim();
  if (!message) return;
  $('agent-text').value = '';
  addTurn('user', message);
  const pending = addTurn('assistant', t('thinking'));
  const submit = $('agent-form').querySelector('button');
  submit.disabled = true;
  try {
    const res = await api('POST', `/agent/sessions/${encodeURIComponent(agentSessionId)}/messages`, { text: message });
    const parts = [];
    const stepCount = Array.isArray(res.steps) ? res.steps.length : 0;
    if (stepCount > 0) parts.push(t('steps', { n: stepCount }));
    if (res.stoppedBy === 'max-steps') parts.push(t('stopped_steps'));
    pending.replaceWith(addTurn('assistant', res.answer || '', parts.join(' · ')));
  } catch (err) {
    pending.remove();
    throw err;
  } finally {
    submit.disabled = false;
  }
}));

const AGENT_QUICK = [
  'Check iPhone 7 status',
  'Summarize latest iPhone 7 messages and calls',
  'Run device_info on iPhone 7',
  'Capture X timeline on iPhone 7',
];
$('agent-quick').replaceChildren(...AGENT_QUICK.map((q) =>
  el('button', {
    type: 'button',
    className: 'small-btn',
    textContent: q,
    onclick: () => { $('agent-text').value = q; $('agent-text').focus(); },
  }),
));

// Rules
async function loadRules() {
  const { rules } = await api('GET', '/admin/rules');
  $('rules-body').replaceChildren(...rules.map((r, i) => el('tr', {},
    el('td', { textContent: String(i + 1) }),
    el('td', {}, el('span', { className: `badge ${r.action === 'allow' ? 'b-good' : r.action === 'block' ? 'b-bad' : 'b-wait'}`, textContent: r.action })),
    el('td', { textContent: r.description }),
  )));
}

// LocalLM · Kiwi (llama.cpp, Whisper STT, Piper TTS, hardware & guarded actions)
for (const btn of document.querySelectorAll('[data-locallm-tab]')) {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.locallmTab;
    for (const b of document.querySelectorAll('[data-locallm-tab]')) {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    }
    for (const s of document.querySelectorAll('[data-locallm-sub]')) s.hidden = s.dataset.locallmSub !== tab;
  });
}

async function runLocalLmAction(engine, action, params = {}) {
  const msg = $('locallm-action-msg');
  const lmsg = $('llamacpp-action-msg');
  const setMsg = (s) => { if (msg) msg.textContent = s; if (lmsg) lmsg.textContent = s; };
  setMsg(`Previewing ${engine}:${action}…`);
  const prev = await api('POST', `/agent/locallm/actions/${engine}/${action}`, { params });
  const token = prev.confirm || prev.confirm_token;
  if (token) {
    const label = prev.description || prev.question || `Confirm ${action} on ${engine}?`;
    if (!confirm(label)) {
      setMsg('Cancelled.');
      return;
    }
    setMsg(`Running ${engine}:${action}…`);
    const res = await api('POST', `/agent/locallm/actions/${engine}/${action}`, {
      params,
      confirm: token,
    });
    setMsg(res.ok === false || res.error ? (res.error?.message || res.error || 'Action failed') : `${engine}:${action} completed.`);
  } else {
    setMsg(prev.error?.message || JSON.stringify(prev).slice(0, 140));
  }
  await loadLocalLM();
}

async function loadLocalLM(opts = {}) {
  const pill = $('locallm-status-pill');
  if (!opts.fromMonitor) {
    pill.textContent = 'Loading…';
    pill.className = 'badge b-wait';
  }
  const snap = await api('GET', '/agent/locallm/snapshot').catch((e) => ({ ok: false, error: e.message }));
  const online = Boolean(snap.ok && snap.health);
  pill.textContent = online ? 'Online · kiwi' : 'Offline';
  pill.className = `badge ${online ? 'b-good' : 'b-bad'}`;
  if (!opts.fromMonitor) {
    ConnectionMonitor.report('locallm', online, { error: online ? '' : (snap.error || 'Gateway unreachable') });
  }

  if (!online) {
    const errText = snap.error || 'Gateway unreachable';
    $('locallm-overview-grid').replaceChildren(
      el('div', { className: 'bento-card bento-wide' },
        el('div', { className: 'bento-top' }, el('span', { className: 'badge b-bad', textContent: 'Access / Tunnel' })),
        el('div', { className: 'bento-mid' }, el('span', { className: 'bento-meta', textContent: errText })),
        el('h4', { className: 'bento-title', textContent: 'Kiwi Gateway Offline' }),
      ),
    );
    $('locallm-engines-list').replaceChildren();
    $('locallm-profiles').replaceChildren();
    $('locallm-speech-fit').replaceChildren();
    return { online: false, error: errText };
  }

  const hw = snap.hardware || {};
  const gpus = Array.isArray(hw.gpus) ? hw.gpus : [];
  const gpu0 = gpus[0] || {};
  const gpuCfg0 = snap.gpuEngine?.config?.gpus?.[0] || {};
  const engList = Array.isArray(snap.engines?.engines) ? snap.engines.engines : (Array.isArray(snap.engines) ? snap.engines : []);
  const readyCount = engList.filter((e) => e.state === 'ready' || e.running).length;
  const profiles = Array.isArray(snap.profiles?.profiles) ? snap.profiles.profiles : (Array.isArray(snap.profiles) ? snap.profiles : []);
  const runningMemMib = profiles.filter((p) => p.running).reduce((sum, p) => sum + (Number(p.memory_mib) || 0), 0);
  const totalVramGb = gpu0.vram_mib ? (gpu0.vram_mib / 1024).toFixed(1) : '6.0';
  const usedVramGb = runningMemMib ? (runningMemMib / 1024).toFixed(1) : '—';
  const clusterBackends = Array.isArray(snap.cluster?.backends) ? snap.cluster.backends : [];

  const unwrap = (v) => (Array.isArray(v?.models) ? v.models : (Array.isArray(v) ? v : []));
  const cards = [
    {
      ico: 'server', tone: online ? 'ok' : 'danger',
      val: gpu0.name ? gpu0.name.replace('NVIDIA GeForce ', '') : 'GPU',
      meta: `${usedVramGb} / ${totalVramGb} GB VRAM${gpuCfg0.power_limit_w ? ` · ${gpuCfg0.power_limit_w}W` : ''}`,
      title: 'Compute & VRAM',
    },
    {
      ico: 'agent', tone: readyCount ? 'ok' : 'warn',
      val: `${readyCount}/${engList.length}`,
      meta: engList.slice(0, 4).map((e) => e.id).join(' · ') || 'engines',
      title: 'Active Engines',
    },
    {
      ico: 'call-recorder', tone: 'ok',
      val: String(unwrap(snap.ttsModels).length),
      meta: `${unwrap(snap.whisperModels).length} Whisper · Piper TTS`,
      title: 'Speech Ready',
    },
  ];

  $('locallm-overview-grid').replaceChildren(...cards.map((c) => KiwiUI.bentoTile(c)));

  const profRows = [];
  for (const b of clusterBackends) {
    const sub = [b.url, (b.models || []).join(', '), b.latency_ms != null ? `${b.latency_ms} ms` : '', `inflight ${b.inflight ?? 0}/${b.max_inflight ?? '?'}`].filter(Boolean).join(' · ');
    profRows.push(KiwiUI.listRow(b.name || b.id || 'backend', sub, KiwiUI.badge(b.healthy || b.ok ? 'Up' : (b.state || 'Idle'), b.healthy || b.ok ? 'b-good' : 'b-wait')));
  }
  for (const p of profiles) {
    const sub = [p.port ? `:${p.port}` : '', p.device, p.memory_mib ? `${p.memory_mib} MiB` : '', p.model || p.gguf || ''].filter(Boolean).join(' · ');
    profRows.push(KiwiUI.listRow(p.name || p.id || 'profile', sub, KiwiUI.badge(p.running ? 'Running' : 'Idle', p.running ? 'b-good' : 'b-wait')));
  }
  $('locallm-profiles').replaceChildren(...(profRows.length ? profRows : [el('p', { className: 'muted small', textContent: 'No profiles reported.' })]));

  // Engines tab
  const modelMap = {
    llamacpp: unwrap(snap.llamacppModels),
    ollama: unwrap(snap.ollamaModels),
    whisper: unwrap(snap.whisperModels),
    tts: unwrap(snap.ttsModels),
  };
  $('locallm-engines-list').replaceChildren(...engList.map((e) => {
    const models = modelMap[e.id] || [];
    const actions = e.id === 'tts' || e.state === 'unsupported'
      ? []
      : (e.installed === false
        ? ['install']
        : (e.running ? ['restart', 'stop'] : ['start']));
    const actIco = { start: 'play', stop: 'stop', restart: 'refresh', install: 'download' };
    return el('div', { className: 'bento-card kiwi-card bento-third' },
      el('div', { className: 'bento-top' },
        el('span', { className: `bento-ico ${e.state === 'ready' || e.running ? 'ok' : 'warn'}` }, svgIcon('server', 18)),
        KiwiUI.badge(e.state || (e.running ? 'ready' : 'stopped'), e.state === 'ready' || e.running ? 'b-good' : 'b-wait'),
      ),
      el('div', { className: 'bento-mid' },
        el('h4', { className: 'bento-title', textContent: e.title || e.id }),
        el('span', { className: 'bento-meta', textContent: `${models.length} model(s)${e.version ? ` · ${e.version}` : ''}` }),
      ),
      actions.length
        ? el('div', { className: 'row', style: 'margin-top:.55rem;gap:.35rem;' },
            ...actions.map((act) =>
              KiwiUI.iconAction(actIco[act] || 'zap', `${e.id}: ${act}`, () => guard(() => runLocalLmAction(e.id, act))(), act === 'start' || act === 'install' ? 'primary' : (act === 'stop' ? 'danger' : '')),
            ),
          )
        : el('span', { className: 'muted small', textContent: e.state === 'unsupported' ? 'Unsupported on host' : 'CLI per-request' }),
    );
  }));

  // Whisper STT engine & model switcher
  const whisperEng = engList.find((e) => e.id === 'whisper') || {};
  $('whisper-meta').textContent = `${whisperEng.state || 'unknown'}${whisperEng.model ? ` · ${whisperEng.model}` : ''}`;
  $('whisper-start').hidden = Boolean(whisperEng.running);
  $('whisper-restart').hidden = !whisperEng.running;
  $('whisper-stop').hidden = !whisperEng.running;
  $('whisper-models-list').replaceChildren(...(modelMap.whisper.length
    ? modelMap.whisper.map((m) => {
        const mid = m.id || m.name || String(m);
        return el('div', { className: 'ios-row' },
          el('div', { className: 'ios-row-main' },
            el('strong', { textContent: mid }),
            el('span', { className: 'muted small', textContent: m.loaded ? 'Loaded on :8178' : 'On disk' }),
          ),
          m.loaded
            ? el('span', { className: 'badge b-good', textContent: 'Active' })
            : el('button', { type: 'button', className: 'small-btn', textContent: 'Load', onclick: () => guard(() => runLocalLmAction('whisper', 'load', { model: mid }))() }),
        );
      })
    : [el('p', { className: 'muted small', textContent: 'No Whisper models listed.' })]));

  // Populate TTS voices & speech model fit
  const ttsList = modelMap.tts;
  if (ttsList.length) {
    $('locallm-tts-voice').replaceChildren(...ttsList.map((v) => {
      const vid = v.id || v;
      return el('option', { value: vid, textContent: `${vid}${v.loaded ? ' (default)' : ''}` });
    }));
  }
  const fitItems = [
    ...(Array.isArray(snap.sttFit?.models) ? snap.sttFit.models.map((m) => ({ ...m, kind: 'STT' })) : []),
    ...(Array.isArray(snap.ttsFit?.models) ? snap.ttsFit.models.map((m) => ({ ...m, kind: 'TTS' })) : []),
  ];
  $('locallm-speech-fit').replaceChildren(...(fitItems.length
    ? fitItems.slice(0, 12).map((m) =>
        el('div', { className: 'ios-row' },
          el('div', { className: 'ios-row-main' },
            el('strong', { textContent: `${m.kind}: ${m.id || m.name}` }),
            el('span', { className: 'muted small', textContent: m.note || m.reason || `${m.vram_mb || m.size_mb || '?'} MB` }),
          ),
          el('span', { className: `badge ${m.fit === 'fits' || m.recommended ? 'b-good' : 'b-wait'}`, textContent: m.fit || (m.recommended ? 'Fits' : 'Check') }),
        ),
      )
    : [el('p', { className: 'muted small', textContent: 'No hardware fit entries.' })]));

  // llama.cpp Management & Monitor tab
  const llamaEng = snap.llamacppEngine || engList.find((e) => e.id === 'llamacpp') || {};
  const llamaInst = snap.llamacppInstall || {};
  $('llamacpp-meta').textContent = `${llamaEng.state || 'unknown'}${llamaEng.version ? ` · ${llamaEng.version}` : ''}${llamaInst.state ? ` · install: ${llamaInst.state}` : ''}`;

  const llamaActions = Array.isArray(llamaEng.actions) ? llamaEng.actions : [];
  const globalActs = llamaActions.filter((a) => ['rebuild', 'rollback', 'install'].includes(a.name || a.id) && !(a.name === 'install' && llamaEng.installed));
  const fallbackGlobal = globalActs.length ? globalActs : (llamaEng.installed === false ? [{ name: 'install' }] : [{ name: 'rebuild' }, { name: 'rollback' }]);
  $('llamacpp-global-actions').replaceChildren(...fallbackGlobal.map((a) => {
    const aname = a.name || a.id;
    const ico = aname === 'install' ? 'download' : (aname === 'rollback' ? 'arrow-in' : 'refresh');
    return KiwiUI.iconAction(ico, a.title || aname, () => guard(() => runLocalLmAction('llamacpp', aname))(), aname === 'install' ? 'primary' : '');
  }));

  const activeProfiles = new Set(Array.isArray(llamaEng.config?.active_profiles) ? llamaEng.config.active_profiles : []);
  $('llamacpp-profiles-mgr').replaceChildren(...(profiles.length
    ? profiles.map((p) => {
        const pname = p.name || p.id || String(p);
        const isOn = activeProfiles.has(pname) || Boolean(p.running);
        const actBtns = isOn
          ? [
              KiwiUI.iconAction('refresh', 'Restart Profile', () => guard(() => runLocalLmAction('llamacpp', 'restart', { profile: pname }))()),
              KiwiUI.iconAction('stop', 'Stop Profile', () => guard(() => runLocalLmAction('llamacpp', 'stop', { profile: pname }))(), 'danger'),
              KiwiUI.iconAction('zap', 'Benchmark Profile', () => guard(() => runLocalLmAction('llamacpp', 'bench', { profile: pname }))()),
            ]
          : [
              KiwiUI.iconAction('zap', 'Use Profile (GPU)', () => guard(() => runLocalLmAction('llamacpp', 'use', { profile: pname }))(), 'primary'),
              KiwiUI.iconAction('play', 'Start Profile', () => guard(() => runLocalLmAction('llamacpp', 'start', { profile: pname }))()),
              KiwiUI.iconAction('download', 'Pull Model', () => guard(() => runLocalLmAction('llamacpp', 'pull', { profile: pname }))()),
              KiwiUI.iconAction('info', 'Benchmark Profile', () => guard(() => runLocalLmAction('llamacpp', 'bench', { profile: pname }))()),
            ];
        return KiwiUI.listRow(
          pname,
          [p.port ? `:${p.port}` : '', p.device, p.memory_mib ? `${p.memory_mib} MiB` : '', p.model || p.gguf || '', isOn ? 'Running' : 'Idle'].filter(Boolean).join(' · '),
          el('div', { className: 'row', style: 'gap:.3rem;' }, ...actBtns),
        );
      })
    : [el('p', { className: 'muted small', textContent: 'No llama.cpp profiles reported.' })]));

  const llamaBackends = Array.isArray(llamaEng.config?.backends) ? llamaEng.config.backends : [];
  const llamaProblems = Array.isArray(llamaEng.problems) ? llamaEng.problems : [];
  const checkRows = [
    ...llamaBackends.map((b) => el('div', { className: 'ios-row' },
      el('div', { className: 'ios-row-main' }, el('strong', { textContent: b.name || 'backend' }), el('span', { className: 'muted small', textContent: (b.models || []).join(', ') || b.status || '' })),
      el('span', { className: `badge ${b.status === 'ok' ? 'b-good' : 'b-wait'}`, textContent: b.status || 'unknown' }),
    )),
    ...llamaProblems.map((pr) => el('div', { className: 'ios-row' },
      el('div', { className: 'ios-row-main' }, el('strong', { textContent: pr.code || 'problem' }), el('span', { className: 'muted small', textContent: pr.message || '' })),
      el('span', { className: 'badge b-bad', textContent: 'Problem' }),
    )),
    ...(Array.isArray(llamaInst.checks) ? llamaInst.checks.map((ch) => el('div', { className: 'ios-row' },
      el('div', { className: 'ios-row-main' }, el('strong', { textContent: ch.name || ch.id || 'check' }), el('span', { className: 'muted small', textContent: ch.detail || '' })),
      el('span', { className: `badge ${ch.ok ? 'b-good' : 'b-wait'}`, textContent: ch.ok ? 'OK' : 'Missing' }),
    )) : []),
  ];
  $('llamacpp-backends').replaceChildren(...(checkRows.length ? checkRows : [el('p', { className: 'muted small', textContent: 'All checks healthy.' })]));

  const metricsText = String(snap.metricsText || '');
  const metricVal = (re) => {
    const m = metricsText.match(re);
    return m ? m[1] : '—';
  };
  const llamaCards = [
    { ico: 'server', tone: llamaEng.running ? 'ok' : 'warn', val: llamaEng.model || '—', meta: `ctx ${llamaEng.config?.context_tokens || '—'} · slots ${llamaEng.config?.slots ?? '—'}`, title: 'Active Model' },
    { ico: 'agent', tone: 'ok', val: metricVal(/llamacpp:requests_processing\s+([0-9.]+)/) !== '—' ? metricVal(/llamacpp:requests_processing\s+([0-9.]+)/) : String(clusterBackends.length), meta: `queued: ${metricVal(/llamacpp:requests_deferred\s+([0-9.]+)/)}`, title: 'Processing / Backends' },
    { ico: 'check', tone: 'ok', val: metricVal(/llamacpp:kv_cache_usage_ratio\s+([0-9.]+)/) !== '—' ? `${Math.round(Number(metricVal(/llamacpp:kv_cache_usage_ratio\s+([0-9.]+)/)) * 100)}%` : `${modelMap.llamacpp.length} GGUF`, meta: `tok/s: ${metricVal(/llamacpp:predicted_tokens_seconds\s+([0-9.]+)/)}`, title: 'KV Cache / Disk' },
  ];
  $('llamacpp-metrics-grid').replaceChildren(...llamaCards.map((c) =>
    el('div', { className: 'bento-card bento-third' },
      el('div', { className: 'bento-top' }, el('span', { className: `bento-ico ${c.tone}` }, svgIcon(c.ico, 18))),
      el('div', { className: 'bento-mid' }, el('span', { className: 'bento-val', textContent: c.val }), el('span', { className: 'bento-meta', textContent: c.meta })),
      el('h4', { className: 'bento-title', textContent: c.title }),
    ),
  ));

  const v1List = Array.isArray(snap.v1Models?.data) ? snap.v1Models.data : [];
  const roles = snap.v1Models?.roles || {};
  const roleBadges = (id) => Object.entries(roles).filter(([, v]) => v === id || v?.running === id).map(([k]) => k).join(', ');
  $('llamacpp-v1-models').replaceChildren(...(v1List.length
    ? v1List.map((m) => {
        const info = m.info || {};
        const tags = [info.kind, info.quantization, info.context ? `${info.context} ctx` : '', info.thinking ? 'thinking' : '', info.tools ? 'tools' : '', info.vision ? 'vision' : '', roleBadges(m.id)].filter(Boolean).join(' · ');
        return el('div', { className: 'ios-row' },
          el('div', { className: 'ios-row-main' }, el('strong', { textContent: m.id }), el('span', { className: 'muted small', textContent: tags || m.owned_by || 'loaded' })),
          el('span', { className: 'badge b-good', textContent: m.alias_of ? `→ ${m.alias_of}` : 'Active' }),
        );
      })
    : [el('p', { className: 'muted small', textContent: 'No active /v1/models reported.' })]));

  if (v1List.length) {
    $('llamacpp-chat-model').replaceChildren(...v1List.map((m) => el('option', { value: m.id, textContent: m.id })));
  }

  $('llamacpp-disk-models').replaceChildren(...(modelMap.llamacpp.length
    ? modelMap.llamacpp.map((m) => {
        const mid = m.id || m.name || String(m);
        return el('div', { className: 'ios-row' },
          el('div', { className: 'ios-row-main' },
            el('strong', { textContent: mid }),
            el('span', { className: 'muted small', textContent: [m.size_gb ? `${m.size_gb} GB` : '', m.quantization || '', m.source || ''].filter(Boolean).join(' · ') || 'GGUF' }),
          ),
          el('span', { className: `badge ${m.loaded ? 'b-good' : 'b-wait'}`, textContent: m.loaded ? 'Served' : (m.source || 'On disk') }),
        );
      })
    : [el('p', { className: 'muted small', textContent: 'No GGUF files listed.' })]));

  $('llamacpp-raw-metrics').textContent = metricsText ? metricsText.split('\n').filter((l) => l && !l.startsWith('#')).slice(0, 60).join('\n') : 'No /metrics data.';

  // Model folders & Audit log in Engines & Audit tab
  const folderList = Array.isArray(snap.folders?.folders) ? snap.folders.folders : (Array.isArray(snap.folders) ? snap.folders : []);
  $('locallm-folders').replaceChildren(...(folderList.length
    ? folderList.map((f) => el('div', { className: 'ios-row' },
        el('div', { className: 'ios-row-main' },
          el('strong', { textContent: `${f.engine || f.id || 'folder'}: ${f.path || ''}` }),
          el('span', { className: 'muted small', textContent: `${f.file_count ?? '?'} files · ${f.free_gb ?? '?'} GB free · ${f.source || ''}` }),
        ),
        el('span', { className: `badge ${f.exists && f.writable ? 'b-good' : 'b-wait'}`, textContent: f.exists ? (f.writable ? 'RW' : 'RO') : 'Missing' }),
      ))
    : [el('p', { className: 'muted small', textContent: 'No folder metadata.' })]));

  const auditList = Array.isArray(snap.audit?.entries) ? snap.audit.entries : (Array.isArray(snap.audit) ? snap.audit : []);
  $('locallm-audit').replaceChildren(...(auditList.length
    ? auditList.slice(0, 20).map((a) => el('div', { className: 'ios-row' },
        el('div', { className: 'ios-row-main' },
          el('strong', { textContent: `${a.engine || '?'}:${a.action || '?'} · ${a.status || ''}` }),
          el('span', { className: 'muted small', textContent: `${a.ts || a.at || ''} ${a.error || ''}`.trim() }),
        ),
        el('span', { className: `badge ${a.status === 'ok' || a.status === 'done' ? 'b-good' : 'b-wait'}`, textContent: a.status || 'log' }),
      ))
    : [el('p', { className: 'muted small', textContent: 'No audit entries (or admin key missing).' })]));

  // DLSS, GPU Power, Solutions & Hardware Catalog tab
  const dlssEng = snap.dlssEngine || engList.find((e) => e.id === 'dlss') || {};
  const dlssInst = snap.dlssInstall || {};
  $('dlss-meta').textContent = `${dlssEng.state || 'unknown'}${dlssEng.version ? ` · ${dlssEng.version}` : ''}${dlssInst.state ? ` · install: ${dlssInst.state}` : ''}`;
  const dlssActs = !dlssEng.installed
    ? ['install']
    : (dlssEng.running ? ['restart', 'stop', 'fixture'] : ['start', 'fixture']);
  $('dlss-actions').replaceChildren(...dlssActs.map((act) => {
    const ico = act === 'install' ? 'download' : (act === 'start' ? 'play' : (act === 'stop' ? 'stop' : (act === 'restart' ? 'refresh' : 'zap')));
    return KiwiUI.iconAction(ico, `DLSS: ${act}`, () => guard(() => runLocalLmAction('dlss', act))(), act === 'install' || act === 'start' ? 'primary' : (act === 'stop' ? 'danger' : ''));
  }));
  const dlssProbRows = [
    ...(Array.isArray(dlssEng.problems) ? dlssEng.problems : []).map((pr) => el('div', { className: 'ios-row' },
      el('div', { className: 'ios-row-main' }, el('strong', { textContent: pr.code || 'problem' }), el('span', { className: 'muted small', textContent: pr.message || '' })),
      el('span', { className: 'badge b-warn', textContent: dlssEng.state || 'Notice' }),
    )),
    ...(Array.isArray(dlssInst.checks) ? dlssInst.checks : []).map((ch) => el('div', { className: 'ios-row' },
      el('div', { className: 'ios-row-main' }, el('strong', { textContent: ch.name || ch.id || 'check' }), el('span', { className: 'muted small', textContent: ch.detail || '' })),
      el('span', { className: `badge ${ch.ok ? 'b-good' : 'b-wait'}`, textContent: ch.ok ? 'OK' : 'Missing' }),
    )),
  ];
  $('dlss-problems').replaceChildren(...(dlssProbRows.length ? dlssProbRows : [el('p', { className: 'muted small', textContent: 'No DLSS problems or install checks reported.' })]));

  const gpuEng = snap.gpuEngine || engList.find((e) => e.id === 'gpu') || {};
  $('gpu-meta').textContent = `${gpu0.name || 'GPU'}${gpuCfg0.power_limit_w ? ` · ${gpuCfg0.power_limit_w}W (${gpuCfg0.min_w || 70}–${gpuCfg0.max_w || 130}W)` : ''}${gpuEng.state ? ` · ${gpuEng.state}` : ''}`;
  if (gpuCfg0.power_limit_w && !$('gpu-watts').value) $('gpu-watts').value = String(Math.round(gpuCfg0.power_limit_w));
  const solEng = snap.solutionsEngine || engList.find((e) => e.id === 'solutions') || {};
  const solItems = Array.isArray(solEng.config?.solutions) ? solEng.config.solutions : (Array.isArray(solEng.actions) ? solEng.actions : []);
  $('solutions-list').replaceChildren(...(solItems.length
    ? solItems.map((s) => {
        const sid = s.id || s.name || String(s);
        return KiwiUI.listRow(sid, s.description || s.state || '', el('button', { type: 'button', className: 'small-btn', textContent: s.name || 'Switch', onclick: () => guard(() => runLocalLmAction('solutions', s.name || 'switch', s.name ? {} : { solution: sid }))() }));
      })
    : [KiwiUI.listRow('Solutions', 'No additional solutions enabled on kiwi', KiwiUI.badge('Idle', 'b-wait'))]));

  const setups = Array.isArray(hw.setups) ? hw.setups : (Array.isArray(snap.catalog?.setups) ? snap.catalog.setups : []);
  const catCards = Array.isArray(snap.catalog?.gpus) ? snap.catalog.gpus : [];
  const catRows = [
    ...(hw.system ? [KiwiUI.listRow('Host System', `${hw.system.os || ''} · kernel ${hw.system.kernel || ''} · ${hw.system.boot || ''}`, KiwiUI.badge('kiwi', 'b-good'))] : []),
    ...setups.map((s) => KiwiUI.listRow(s.name || s.id || 'Setup', s.summary || s.gpu || (s.matches ? 'Active host profile' : 'Catalog setup'), KiwiUI.badge(s.matches || s.active ? 'Matched' : 'No match', s.matches || s.active ? 'b-good' : 'b-wait'))),
    ...catCards.slice(0, 8).map((g) => KiwiUI.listRow(g.name || g.id, `${g.vram_gb || g.vram_mib ? Math.round((g.vram_mib || g.vram_gb * 1024) / 1024) : '?'} GB VRAM`, KiwiUI.badge('Catalog', 'b-wait'))),
  ];
  $('dlss-catalog').replaceChildren(...(catRows.length ? catRows : [el('p', { className: 'muted small', textContent: 'No hardware setups reported.' })]));
  return { online: true };
}

$('gpu-power-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  const watts = Number($('gpu-watts').value);
  if (!watts) return;
  await runLocalLmAction('gpu', 'power_limit', { index: 0, watts });
}));

$('llamacpp-chat-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  const model = $('llamacpp-chat-model').value;
  const prompt = $('llamacpp-chat-prompt').value.trim();
  const max_tokens = Number($('llamacpp-chat-max').value) || 256;
  if (!prompt) return;
  const t0 = performance.now();
  $('llamacpp-chat-meta').textContent = `Running on ${model}…`;
  $('llamacpp-chat-out').textContent = '';
  const data = await api('POST', '/agent/locallm/chat', { model, prompt, max_tokens });
  const ms = Math.round(performance.now() - t0);
  const txt = data.choices?.[0]?.message?.content || data.error?.message || JSON.stringify(data);
  const toks = data.usage?.completion_tokens;
  $('llamacpp-chat-meta').textContent = `${ms} ms${toks ? ` · ${toks} tokens` : ''}`;
  $('llamacpp-chat-out').textContent = txt;
}));

$('locallm-refresh').addEventListener('click', () => guard(loadLocalLM)());

$('locallm-tts-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  const text = $('locallm-tts-text').value.trim();
  const voice = $('locallm-tts-voice').value;
  const format = $('locallm-tts-fmt').value;
  if (!text) return;
  $('locallm-tts-msg').textContent = 'Synthesizing on kiwi…';
  const res = await fetch('/agent/speech/synthesize', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text, voice, format }),
  });
  if (!res.ok) throw new ApiError(res.status, await res.text().catch(() => 'TTS failed'));
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const audio = $('locallm-audio');
  audio.src = url;
  audio.hidden = false;
  audio.play().catch(() => {});
  const dl = $('locallm-tts-dl');
  dl.href = url;
  dl.download = `speech.${format}`;
  dl.hidden = false;
  $('locallm-tts-msg').textContent = `Ready (${Math.round(blob.size / 1024)} KB ${format.toUpperCase()}).`;
}));

$('whisper-start').addEventListener('click', () => guard(() => runLocalLmAction('whisper', 'start'))());
$('whisper-restart').addEventListener('click', () => guard(() => runLocalLmAction('whisper', 'restart'))());
$('whisper-stop').addEventListener('click', () => guard(() => runLocalLmAction('whisper', 'stop'))());

let micRecorder = null;
let micChunks = [];
$('locallm-mic-btn').addEventListener('click', guard(async () => {
  const btn = $('locallm-mic-btn');
  if (micRecorder && micRecorder.state === 'recording') {
    micRecorder.stop();
    btn.textContent = 'Record Mic';
    return;
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  micChunks = [];
  micRecorder = new MediaRecorder(stream);
  micRecorder.ondataavailable = (ev) => { if (ev.data.size > 0) micChunks.push(ev.data); };
  micRecorder.onstop = guard(async () => {
    stream.getTracks().forEach((t) => t.stop());
    const blob = new Blob(micChunks, { type: micRecorder.mimeType || 'audio/webm' });
    $('locallm-stt-out').textContent = 'Transcribing mic recording on kiwi Whisper…';
    const res = await fetch('/agent/speech/transcribe', {
      method: 'POST',
      credentials: 'same-origin',
      body: await blob.arrayBuffer(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(res.status, data.error || 'Transcribe failed');
    $('locallm-stt-out').textContent = data.text || '(empty transcript)';
  });
  micRecorder.start();
  btn.textContent = 'Stop Recording';
  $('locallm-stt-out').textContent = 'Recording… click Stop Recording when done.';
}));

$('locallm-stt-form').addEventListener('submit', guard(async (e) => {
  e.preventDefault();
  const file = $('locallm-stt-file').files?.[0];
  if (!file) return;
  $('locallm-stt-out').textContent = 'Transcribing on kiwi Whisper…';
  const res = await fetch('/agent/speech/transcribe', {
    method: 'POST',
    credentials: 'same-origin',
    body: await file.arrayBuffer(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || 'Transcribe failed');
  $('locallm-stt-out').textContent = data.text || '(empty transcript)';
}));

// PWA Service Worker & Install Prompt
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/admin/sw.js', { scope: '/admin/' }).catch(() => {});
}
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  $('install-btn').hidden = false;
  $('pwa-install-row').hidden = false;
});
async function triggerPwaInstall() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $('install-btn').hidden = true;
  $('pwa-install-row').hidden = true;
}
$('install-btn').addEventListener('click', triggerPwaInstall);
$('settings-install-btn').addEventListener('click', triggerPwaInstall);
function updateOnline() { $('offline-pill').hidden = navigator.onLine; }
window.addEventListener('online', updateOnline);
window.addEventListener('offline', updateOnline);
updateOnline();

// Boot
const initialSection = location.hash ? location.hash.slice(1) : 'dashboard';
selectSection(initialSection.startsWith('stream-') || TITLE_KEYS[initialSection] ? initialSection : 'dashboard');
ConnectionMonitor.start();

guard(async () => {
  const me = await api('GET', '/whoami');
  if (me.identity?.email) $('viewer').textContent = t('viewer', { email: me.identity.email });
  await Promise.all([loadDashboard(), loadRecent()]);
})();
