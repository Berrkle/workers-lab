export interface ParsedCommand {
  name: string;
  /** the @bot part, if any */
  mention: string | null;
  args: string;
  rawArgs: string;
}

/** `/remind@MyBot 10m tea` → { name: 'remind', mention: 'MyBot', args: '10m tea' }. A command for another bot is null. */
export function parseCommand(text: string, botUsername = ''): ParsedCommand | null {
  const m = /^\/([a-z0-9_]{1,32})(?:@([a-z0-9_]{3,64}))?(?:\s+([\s\S]*))?$/i.exec(text.trim());
  if (!m) return null;
  const [, name = '', mention, rawArgs = ''] = m;
  if (mention && botUsername && mention.toLowerCase() !== botUsername.toLowerCase()) return null;
  return { name: name.toLowerCase(), mention: mention ?? null, args: rawArgs.trim(), rawArgs };
}
