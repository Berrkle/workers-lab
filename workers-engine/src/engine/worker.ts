import { json, Router } from '../edge';
import { handleWebhook } from '../bot/webhook';
import { setupWebhook, webhookInfo } from '../bot/setup';
import { handleEndpoint } from '../endpoints';
import type { Env } from '../env';
import { useBot } from '../lib/context';
import { basics } from '../modules/basics';
import { runSchedule } from '../schedules';
import { runBatch } from '../tasks';
import type { TaskMessage } from '../tasks/queue';
import { serveApp } from '../web/app';
import { logout, pinLink, pinLogin, telegramLogin } from '../web/auth';
import { requireAdmin } from './admin';
import { createBot, type Bot, type BotOptions } from './bot';
import type { BotModule } from './module';

/**
 * The whole worker from a list of modules: `export default createWorker([myIdea])`.
 * The built-in `basics` module (start, help, privacy, forget, settings, sign-in…) always comes first.
 *
 *   POST /tg/webhook          Telegram → the bot (secret token checked)
 *   POST /tg/api/:name        Mini App / browser → a module endpoint (signed init data or web session)
 *   GET  /tg/app/*            the Mini App's files (needs the ASSETS binding)
 *   POST /tg/auth/telegram    browser sign-in with the Telegram Login Widget
 *   GET  /tg/auth/pin, POST /tg/auth/pin/link   browser sign-in with a Cloudflare Access one-time PIN
 *   POST /tg/auth/logout
 *   POST /admin/tg/setup, GET /admin/tg/webhook   ADMIN_TOKEN only
 *   *    /m/<module>/<path>   a module's own routes
 *   GET  /                    health
 */
export function createWorker(modules: readonly BotModule[], opts: BotOptions = {}): ExportedHandler<Env, TaskMessage> & { bot: Bot } {
  const bot = createBot([basics, ...modules], opts);
  useBot(bot);

  const router = new Router<Env>()
    .get('/', () => json({ ok: true }))
    .post('/tg/webhook', handleWebhook)
    .post('/tg/api/:name', handleEndpoint)
    .get('/tg/app/*', serveApp)
    .post('/tg/auth/telegram', telegramLogin)
    .get('/tg/auth/pin', pinLogin)
    .post('/tg/auth/pin/link', pinLink)
    .post('/tg/auth/logout', logout)
    .post('/admin/tg/setup', requireAdmin(setupWebhook))
    .get('/admin/tg/webhook', requireAdmin(webhookInfo));
  for (const r of bot.routes) router.on(r.method, `/m/${r.module}${r.path}`, r.handler);

  return {
    bot,
    fetch: (req, env, ctx) => router.handle(req, env, ctx),
    queue: (batch, env, ctx) => runBatch(batch, env, ctx),
    scheduled: (controller, env, ctx) => ctx.waitUntil(runSchedule(controller, env, ctx)),
  };
}
