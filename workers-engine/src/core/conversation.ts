import type { AppContext } from './context';
import type { ConversationState } from './session';

/**
 * A conversation is a flat state machine in `session.conv`. While one is set, the next message
 * (that is not a command) goes to its handler, registered with `registry.onConversation(name, ...)`.
 */
export const setConversation = (c: AppContext, name: string, state: Omit<ConversationState, 'name'> = {}) =>
  c.setState({ conv: { ...state, name } });

export const getConversationState = (c: AppContext): ConversationState | null => c.session.conv ?? null;

export const clearConversation = (c: AppContext) => c.setState({ conv: undefined });
