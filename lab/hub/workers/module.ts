import {
  adminOnly,
  defineEndpoint,
  defineModule,
  escapeHtml,
  guarded,
  json,
  safeEqual,
  UserError,
  type BotContext,
  type EndpointContext,
  type Env,
  type TaskContext,
} from '@workers-lab/engine';

export interface HubEnv extends Env {
  GITHUB_WEBHOOK_SECRET?: string;
  GITHUB_REPO?: string;
  HUB_BASE_URL?: string;
  HUB_GROUP_ID?: string;
  HUB_TOPIC_ANNOUNCEMENTS?: string;
  HUB_TOPIC_PRS?: string;
  HUB_TOPIC_SHOWCASE?: string;
  HUB_TOPIC_SECURITY?: string;
}

export interface CatalogItem {
  id: string;
  title: string;
  course: 'BGT207' | 'MYO062';
  status: string;
  github?: string;
  slug?: string;
}

const DEFAULT_TASKS: CatalogItem[] = [
  { id: 'WRK-00', title: 'RCE Watch (Instructor Example)', course: 'BGT207', status: 'example', slug: 'rce-watch' },
  { id: 'WRK-01', title: 'Firewall Log Alarm', course: 'BGT207', status: 'available' },
  { id: 'WRK-02', title: 'Vendor Firewall CVE Watch', course: 'BGT207', status: 'available' },
  { id: 'WRK-03', title: 'TLS Certificate Expiry Monitor', course: 'BGT207', status: 'available' },
  { id: 'WPT-01', title: 'Engagement Scope & Rules Manager', course: 'MYO062', status: 'available' },
  { id: 'WPT-02', title: 'Out-of-Band Interaction Catcher', course: 'MYO062', status: 'available' },
];

export async function verifyGithubSignature(secret: string, body: string, header: string | null): Promise<boolean> {
  if (!secret || !header || !header.startsWith('sha256=')) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  const expected =
    'sha256=' +
    Array.from(new Uint8Array(sigBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  return safeEqual(expected, header);
}

async function loadCatalog(env: HubEnv): Promise<CatalogItem[]> {
  try {
    const cached = await env.CACHE?.get('hub:catalog', 'json');
    if (Array.isArray(cached) && cached.length > 0) {
      return cached as CatalogItem[];
    }
  } catch {
    // fall back to built-in summary
  }
  return DEFAULT_TASKS;
}

function topicIdFor(env: HubEnv, topicKey: string): number | undefined {
  const map: Record<string, string | undefined> = {
    announcements: env.HUB_TOPIC_ANNOUNCEMENTS,
    prs: env.HUB_TOPIC_PRS,
    showcase: env.HUB_TOPIC_SHOWCASE,
    security: env.HUB_TOPIC_SECURITY,
  };
  const raw = map[topicKey.toLowerCase()];
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

const hubCatalogEndpoint = defineEndpoint('hubCatalog', async (_input: Record<string, unknown>, c: EndpointContext) => {
  const items = await loadCatalog(c.env as HubEnv);
  return { ok: true, items };
});

const hubMyProgressEndpoint = defineEndpoint('hubMyProgress', async (_input: Record<string, unknown>, c: EndpointContext) => {
  const row = await c.env.DB.prepare('SELECT github_handle FROM hub_watches WHERE user_id = ?')
    .bind(c.user.id)
    .first<{ github_handle: string }>();
  const items = await loadCatalog(c.env as HubEnv);
  const mine = row ? items.filter((i) => i.github?.toLowerCase() === row.github_handle.toLowerCase()) : [];
  return { ok: true, userId: c.user.id, github: row?.github_handle ?? null, items: mine };
});

export const hubModule = defineModule({
  name: 'hub',
  commands: [
    { command: 'tasks', description: { tr: 'Uygun görev kimliklerini listele', en: 'List available task IDs' } },
    { command: 'task', description: { tr: 'Tek bir görevin detayını göster', en: 'Show one task detail' } },
    { command: 'status', description: { tr: 'Katkıcı rezervasyon ve PR durumu', en: 'Contributor reservation & PR status' } },
    { command: 'topicid', description: { tr: 'Bulunulan konunun thread ID bilgisini yazdır', en: 'Print current topic thread ID' }, admin: true },
    { command: 'announce', description: { tr: 'Belirtilen grup konusuna duyuru gönder', en: 'Post announcement to a group topic' }, admin: true },
  ],

  register(r) {
    r.onCommand('tasks', async (c) => {
      const items = await loadCatalog(c.env as HubEnv);
      const lines = items.slice(0, 15).map(
        (t) => `• <code>${escapeHtml(t.id)}</code> [${escapeHtml(t.course)}] — ${escapeHtml(t.title)} (<i>${escapeHtml(t.status)}</i>)`
      );
      await c.reply(
        `<b>workers-lab Tasks</b>\n\n${lines.join('\n')}\n\nUse <code>/task WRK-01</code> or open the Mini App.`
      );
    });

    r.onCommand('task', async (c, cmd) => {
      const id = cmd.args.trim().toUpperCase();
      if (!/^(WRK|WPT)-[0-9]{2}$/.test(id)) {
        throw new UserError('Usage: /task WRK-01 or /task WPT-01');
      }
      const items = await loadCatalog(c.env as HubEnv);
      const item = items.find((t) => t.id === id);
      if (!item) {
        await c.reply(`Task <code>${escapeHtml(id)}</code> is open in the full catalog (tasks/TASKS.md).`);
        return;
      }
      await c.reply(
        `<b>${escapeHtml(item.id)} — ${escapeHtml(item.title)}</b>\nCourse: ${escapeHtml(item.course)}\nStatus: ${escapeHtml(item.status)}`
      );
    });

    r.onCommand('status', async (c, cmd) => {
      const handle = cmd.args.trim().replace(/^@/, '');
      if (!/^[a-zA-Z0-9-]{1,39}$/.test(handle)) {
        throw new UserError('Usage: /status <github-username>');
      }
      const items = await loadCatalog(c.env as HubEnv);
      const matches = items.filter((t) => t.github?.toLowerCase() === handle.toLowerCase());
      if (matches.length === 0) {
        await c.reply(`No active reservation or merged bot found for @${escapeHtml(handle)}.`);
        return;
      }
      const lines = matches.map((m) => `• <code>${escapeHtml(m.id)}</code> — ${escapeHtml(m.status)}`);
      await c.reply(`<b>Status for @${escapeHtml(handle)}</b>\n${lines.join('\n')}`);
    });

    r.onCommand('topicid', guarded(adminOnly(), async (c) => {
      const msg = c.update?.message as { chat?: { id?: number }; message_thread_id?: number } | undefined;
      const chatId = msg?.chat?.id ?? c.chatId;
      const threadId = msg?.message_thread_id ?? 'none (General)';
      await c.reply(`chat_id: <code>${escapeHtml(String(chatId))}</code>\nthread_id: <code>${escapeHtml(String(threadId))}</code>`);
    }));

    r.onCommand('announce', guarded(adminOnly(), async (c, cmd) => {
      const [topicKey, ...rest] = cmd.args.trim().split(/\s+/);
      const text = rest.join(' ').trim();
      if (!topicKey || !text) {
        throw new UserError('Usage: /announce <announcements|prs|showcase|security> <message>');
      }
      const env = c.env as HubEnv;
      if (!env.HUB_GROUP_ID) {
        throw new UserError('HUB_GROUP_ID is not configured.');
      }
      const threadId = topicIdFor(env, topicKey);
      await env.TASKS?.send({
        name: 'sendTopicAlert',
        input: {
          chatId: Number(env.HUB_GROUP_ID),
          threadId,
          text: escapeHtml(text),
        },
        enqueuedAt: Date.now(),
      });
      await c.reply(`Queued announcement for <b>${escapeHtml(topicKey)}</b>.`);
    }));
  },

  endpoints: {
    hubCatalog: hubCatalogEndpoint,
    hubMyProgress: hubMyProgressEndpoint,
  },

  routes: [
    {
      method: 'POST',
      path: '/github',
      handler: async (req, env) => {
        const hubEnv = env as HubEnv;
        const body = await req.text();
        const sig = req.headers.get('X-Hub-Signature-256');
        if (!(await verifyGithubSignature(hubEnv.GITHUB_WEBHOOK_SECRET ?? '', body, sig))) {
          return json({ error: 'Invalid signature' }, { status: 401 });
        }

        const delivery = req.headers.get('X-GitHub-Delivery') ?? '';
        const event = req.headers.get('X-GitHub-Event') ?? 'unknown';
        if (delivery) {
          const existing = await env.DB.prepare('SELECT delivery_id FROM hub_deliveries WHERE delivery_id = ?')
            .bind(delivery)
            .first();
          if (existing) return json({ ok: true, duplicate: true });
          await env.DB.prepare('INSERT INTO hub_deliveries (delivery_id, event, created_at) VALUES (?, ?, ?)')
            .bind(delivery, event, Math.floor(Date.now() / 1000))
            .run();
        }

        let payload: Record<string, unknown> = {};
        try {
          payload = JSON.parse(body) as Record<string, unknown>;
        } catch {
          return json({ error: 'Invalid JSON' }, { status: 400 });
        }

        if (hubEnv.HUB_GROUP_ID && hubEnv.TASKS) {
          const pr = payload.pull_request as { title?: string; merged?: boolean; user?: { login?: string } } | undefined;
          const action = typeof payload.action === 'string' ? payload.action : '';
          if (event === 'pull_request' && pr) {
            const topicKey = pr.merged ? 'showcase' : 'prs';
            const text = `<b>PR ${escapeHtml(action)}</b>: ${escapeHtml(pr.title ?? '(untitled)')}\nby @${escapeHtml(pr.user?.login ?? 'unknown')}`;
            await hubEnv.TASKS.send({
              name: 'sendTopicAlert',
              input: {
                chatId: Number(hubEnv.HUB_GROUP_ID),
                threadId: topicIdFor(hubEnv, topicKey),
                text,
              },
              enqueuedAt: Date.now(),
            });
          }
        }

        return json({ ok: true, event });
      },
    },
  ],

  tasks: {
    sendTopicAlert: async (input: unknown, c: TaskContext) => {
      const { chatId, threadId, text } = input as { chatId: number; threadId?: number; text: string };
      if (!chatId || !text) return;
      await c.api.sendMessage({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        ...(threadId ? { message_thread_id: threadId } : {}),
      });
    },
  },

  schedules: {
    '0 9 * * *': async (c: BotContext) => {
      const env = c.env as HubEnv;
      if (!env.HUB_GROUP_ID || !env.TASKS) return;
      const items = await loadCatalog(env);
      const available = items.filter((i) => i.status === 'available').length;
      await c.enqueue('sendTopicAlert', {
        chatId: Number(env.HUB_GROUP_ID),
        threadId: topicIdFor(env, 'announcements'),
        text: `<b>workers-lab Daily Digest</b>\nAvailable catalog items: ${available}/${items.length}`,
      });
    },
  },

  privacy: {
    tr: 'Hub botu yalnızca isteğe bağlı GitHub kullanıcı eşlemenizi saklar; /forget ile silinir.',
    en: 'The hub bot stores only your optional GitHub handle link; deleted by /forget.',
  },

  async forget(db, userId) {
    await db.prepare('DELETE FROM hub_watches WHERE user_id = ?').bind(userId).run();
  },
});
