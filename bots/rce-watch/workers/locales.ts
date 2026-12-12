import type { Dictionary } from '@workers-lab/engine';

export const tr: Dictionary = {
  cves_empty: 'Henüz önbelleğe alınmış kritik RCE uyarısı yok.',
  cves_title: '<b>Son RCE / KEV uyarıları</b>',
  cve_not_found: 'Bu uyarı artık önbellekte değil.',
  sub_ok: 'Bu sohbet uyarı listesine eklendi (en düşük CVSS: {cvss}).',
  sub_bad_cvss: 'CVSS eşiği 0.0 ile 10.0 arasında olmalıdır.',
  unsub_ok: 'Bu sohbet uyarı listesinden çıkarıldı.',
};

export const en: Dictionary = {
  cves_empty: 'No critical RCE advisories cached yet.',
  cves_title: '<b>Latest RCE / KEV advisories</b>',
  cve_not_found: 'That advisory is no longer in the cache.',
  sub_ok: 'Subscribed this chat to alerts (min CVSS: {cvss}).',
  sub_bad_cvss: 'CVSS threshold must be between 0.0 and 10.0.',
  unsub_ok: 'Unsubscribed this chat from alerts.',
};
