import type { BotApi } from '../bot/api';
import { TelegramError } from '../bot/api';
import type { Logger } from './logger';

/** Safe wrappers for the Bot API methods beyond text: 400 and 403 are logged and return null. */
async function safe<T>(api: BotApi, method: string, params: object, logger?: Logger): Promise<T | null> {
  try {
    return await api.call<T>(method, params);
  } catch (e) {
    if (e instanceof TelegramError && (e.code === 400 || e.code === 403)) {
      logger?.warn(`${method} ignored`, { code: e.code, error: e.message });
      return null;
    }
    throw e;
  }
}

type P = Record<string, unknown>;
export const sendPhotoSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'sendPhoto', p, l);
export const sendDocumentSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'sendDocument', p, l);
export const sendVideoSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'sendVideo', p, l);
export const sendAudioSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'sendAudio', p, l);
export const sendVoiceSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'sendVoice', p, l);
export const sendAnimationSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'sendAnimation', p, l);
export const sendLocationSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'sendLocation', p, l);
export const sendContactSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'sendContact', p, l);
export const sendPollSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'sendPoll', p, l);
export const sendMediaGroupSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'sendMediaGroup', p, l);
export const deleteMessageSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'deleteMessage', p, l);
export const editMessageCaptionSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'editMessageCaption', p, l);
export const editMessageReplyMarkupSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'editMessageReplyMarkup', p, l);
export const pinChatMessageSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'pinChatMessage', p, l);
export const forwardMessageSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'forwardMessage', p, l);
export const copyMessageSafe = (api: BotApi, p: P, l?: Logger) => safe(api, 'copyMessage', p, l);
