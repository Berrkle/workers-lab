import { log } from '../edge';

/** A logger whose every line carries its scope (the update kind, chat and user, or a task name). */
export interface Logger {
  debug(msg: string, data?: Record<string, unknown>): void;
  info(msg: string, data?: Record<string, unknown>): void;
  warn(msg: string, data?: Record<string, unknown>): void;
  error(msg: string, data?: Record<string, unknown>): void;
}

export function createLogger(scope: string): Logger {
  const at = (level: 'debug' | 'info' | 'warn' | 'error') => (msg: string, data: Record<string, unknown> = {}) =>
    log(level, msg, { scope, ...data });
  return { debug: at('debug'), info: at('info'), warn: at('warn'), error: at('error') };
}
