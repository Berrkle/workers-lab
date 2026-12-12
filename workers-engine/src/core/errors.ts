/** An error meant for the user: its message is shown as is. Every other error is logged and replaced. */
export class UserError extends Error {
  readonly userMessage: string;
  readonly code: string;
  readonly params: Record<string, unknown>;

  constructor(userMessage: string, opts: { code?: string; internalMessage?: string; params?: Record<string, unknown> } = {}) {
    super(opts.internalMessage ?? userMessage);
    this.name = 'UserError';
    this.userMessage = userMessage;
    this.code = opts.code ?? 'USER_ERROR';
    this.params = opts.params ?? {};
  }
}

export const isUserError = (e: unknown): e is UserError => e instanceof UserError;

export const toUserMessage = (e: unknown, fallback: string) => (isUserError(e) ? e.userMessage : fallback);
