import { defineModule } from '../../engine/module';
import { nowSec } from '../../lib/context';
import { listReminders } from './listReminders';
import { reminders as list } from './list';
import { reminderPages } from './pages';
import { remind } from './remind';
import { queueDueReminders } from './schedule';
import { sendReminder } from './sendReminder';

/**
 * Reminders, as an optional module: `createWorker([reminders, myIdea])`. It shows every part of the module
 * contract at once — commands, a callback prefix, a minute cron, a queued task that runs once, a Mini App
 * endpoint, its own table (migrations/0001_reminders.sql), a privacy line, /forget and nightly cleanup.
 * Its bot's wrangler.jsonc must list the cron "* * * * *".
 */
export const reminders = defineModule({
  name: 'reminders',
  commands: [
    { command: 'remind', description: { tr: 'Hatırlat: /remind 10m çay', en: 'Remind me: /remind 10m tea' } },
    { command: 'reminders', description: { tr: 'Bekleyen hatırlatıcılar', en: 'Pending reminders' } },
  ],
  locales: {
    tr: {
      remind_usage: 'Kullanım: /remind 10m çay  (s, m, h, d; 10 saniye ile 30 gün arası)',
      remind_ok: 'Tamam. {when} hatırlatırım.',
      reminders_none: 'Bekleyen hatırlatıcın yok.',
      reminders_title: '<b>Bekleyen hatırlatıcılar</b> (sayfa {page})',
    },
    en: {
      remind_usage: 'Usage: /remind 10m tea  (s, m, h, d; 10 seconds to 30 days)',
      remind_ok: 'OK. I will remind you {when}.',
      reminders_none: 'You have no pending reminders.',
      reminders_title: '<b>Pending reminders</b> (page {page})',
    },
  },
  register(r) {
    r.onCommand('remind', remind).onCommand('reminders', list).onCallbackPrefix('rem:', reminderPages);
  },
  schedules: { '* * * * *': queueDueReminders },
  tasks: { sendReminder },
  endpoints: { listReminders },
  privacy: {
    tr: 'Hatırlatıcı metinlerin ve zamanları; gönderildikten 30 gün sonra silinir.',
    en: 'Your reminder texts and times; deleted 30 days after they are sent.',
  },
  async forget(db, userId) {
    await db.prepare('DELETE FROM reminders WHERE user_id = ?').bind(userId).run();
  },
  async cleanup(c) {
    const res = await c.env.DB.prepare('DELETE FROM reminders WHERE sent_at IS NOT NULL AND sent_at < ?').bind(nowSec() - 30 * 86_400).run();
    return { deleted: res.meta.changes };
  },
});
