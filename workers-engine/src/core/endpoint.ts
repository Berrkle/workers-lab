import { HttpError } from '../edge';
import { isUserError } from './errors';
import { createLogger, type Logger } from './logger';

/**
 * Wraps a Mini App endpoint: logs the call, turns a UserError into a 400 the Mini App can show,
 * and hides every other error behind a plain 500.
 */
export function defineEndpoint<I, C extends { user: { id: number } }, R>(
  name: string,
  fn: (input: I, c: C, tools: { logger: Logger }) => Promise<R>,
): (input: I, c: C) => Promise<R> {
  return async (input, c) => {
    const logger = createLogger(`endpoint:${name}`);
    try {
      logger.info('called', { userId: c.user.id });
      return await fn(input, c, { logger });
    } catch (e) {
      if (e instanceof HttpError) throw e;
      if (isUserError(e)) throw new HttpError(400, e.userMessage);
      logger.error('unhandled', { error: e instanceof Error ? e.message : String(e) });
      throw new HttpError(500, 'Internal error');
    }
  };
}
