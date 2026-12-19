import type { ReadingTest } from '../types/ielts';

const ANSWERS_ENABLED_KEY = 'pariris_answers_enabled_v1';
const CUSTOM_PASSAGES_KEY = 'ielts_reading_custom_passages_v1';
const CHANNEL_NAME = 'pariris_ielts_sync_v1';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export function isCloudSyncConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

type SyncEvent =
  | { type: 'ANSWERS_STATE'; enabled: boolean }
  | { type: 'CUSTOM_PASSAGES'; passages: ReadingTest[] };

export function subscribeSyncEvents(
  onAnswersChange: (enabled: boolean) => void,
  onPassagesChange?: (passages: ReadingTest[]) => void
): () => void {
  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event: MessageEvent<SyncEvent>) => {
      if (event.data?.type === 'ANSWERS_STATE') {
        onAnswersChange(event.data.enabled);
      } else if (event.data?.type === 'CUSTOM_PASSAGES' && onPassagesChange) {
        onPassagesChange(event.data.passages);
      }
    };
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === ANSWERS_ENABLED_KEY) {
      onAnswersChange(e.newValue === 'true');
    } else if (e.key === CUSTOM_PASSAGES_KEY && e.newValue && onPassagesChange) {
      try {
        onPassagesChange(JSON.parse(e.newValue) as ReadingTest[]);
      } catch {
        // Ignore invalid JSON
      }
    }
  };

  window.addEventListener('storage', onStorage);

  // Optional Supabase polling fallback when cloud env vars are provided
  let pollTimer: number | undefined;
  if (isCloudSyncConfigured() && SUPABASE_URL && SUPABASE_ANON_KEY) {
    pollTimer = window.setInterval(async () => {
      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/pariris_settings?id=eq.global&select=answers_enabled`,
          {
            headers: {
              apikey: SUPABASE_ANON_KEY,
              Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            },
          }
        );
        if (res.ok) {
          const rows = (await res.json()) as { answers_enabled?: boolean }[];
          if (rows[0] && typeof rows[0].answers_enabled === 'boolean') {
            onAnswersChange(rows[0].answers_enabled);
          }
        }
      } catch {
        // Silent fallback to local state
      }
    }, 5000);
  }

  return () => {
    channel?.close();
    window.removeEventListener('storage', onStorage);
    if (pollTimer) window.clearInterval(pollTimer);
  };
}

export async function publishAnswersState(enabled: boolean): Promise<void> {
  try {
    localStorage.setItem(ANSWERS_ENABLED_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }

  if (typeof BroadcastChannel !== 'undefined') {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.postMessage({ type: 'ANSWERS_STATE', enabled } satisfies SyncEvent);
    ch.close();
  }

  if (isCloudSyncConfigured() && SUPABASE_URL && SUPABASE_ANON_KEY) {
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/pariris_settings?id=eq.global`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ answers_enabled: enabled }),
      });
    } catch {
      // Ignore network errors
    }
  }
}

export function publishCustomPassages(passages: ReadingTest[]): void {
  try {
    localStorage.setItem(CUSTOM_PASSAGES_KEY, JSON.stringify(passages));
  } catch {
    // Ignore storage quota errors
  }

  if (typeof BroadcastChannel !== 'undefined') {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.postMessage({ type: 'CUSTOM_PASSAGES', passages } satisfies SyncEvent);
    ch.close();
  }
}
