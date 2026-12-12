import { escapeHtml } from '../../../../../workers-engine-tgcloud/tgcloud/lib/format.js';
import { createMessageHandler } from '../../../../../workers-engine-tgcloud/tgcloud/handlers/message.js';

export default createMessageHandler({
  helpLines: ['/ping — check that the bot is alive'],
  privacyLines: ['Template tgcloud bot stores no extra data.'],
  commands: {
    ping: (ctx) => ctx.reply(`Alive: <b>${escapeHtml(ctx.message?.from?.first_name ?? 'there')}</b>`, { parse_mode: 'HTML' }),
  },
});
