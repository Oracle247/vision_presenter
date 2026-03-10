import { emit, listen, type UnlistenFn, type Event } from '@tauri-apps/api/event';
import { EVENTS, type PresentationSyncPayload, type TimerSyncPayload } from './events';

type EventPayloadMap = {
  [EVENTS.PRESENTATION_SYNC]: PresentationSyncPayload;
  [EVENTS.TIMER_SYNC]: TimerSyncPayload;
  [EVENTS.BLACKOUT]: { isBlackout: boolean };
};

type EventName = keyof EventPayloadMap;

/** Type-safe emit wrapper */
export async function emitEvent<K extends EventName>(
  event: K,
  payload: EventPayloadMap[K]
): Promise<void> {
  await emit(event, payload);
}

/** Type-safe listen wrapper */
export async function listenEvent<K extends EventName>(
  event: K,
  handler: (payload: EventPayloadMap[K]) => void
): Promise<UnlistenFn> {
  return listen(event, (e: Event<EventPayloadMap[K]>) => {
    handler(e.payload);
  });
}
