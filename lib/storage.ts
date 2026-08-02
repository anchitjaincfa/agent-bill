import {
  ExportEnvelopeSchema,
  UserStateSchema,
  type ExportEnvelope,
  type UserState,
} from "./schema";
import { SESSION_STORAGE_KEY } from "./constants";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createMemoryStorage(): StorageLike {
  const values = new Map<string, string>();

  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: (key) => {
      values.delete(key);
    },
  };
}

let fallbackStorage: StorageLike | undefined;

export function browserSessionStorage(): StorageLike {
  if (typeof window !== "undefined") {
    try {
      const storage = window.sessionStorage;
      const probe = "agent-bill:storage-probe";
      storage.setItem(probe, "1");
      storage.removeItem(probe);
      return storage;
    } catch {
      // Browser privacy settings may make sessionStorage unavailable.
    }
  }

  fallbackStorage ??= createMemoryStorage();
  return fallbackStorage;
}

export function saveUserState(
  state: UserState,
  storage: StorageLike = browserSessionStorage()
): void {
  storage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(UserStateSchema.parse(state))
  );
}

export function loadUserState(
  storage: StorageLike = browserSessionStorage()
): UserState | null {
  const raw = storage.getItem(SESSION_STORAGE_KEY);
  if (raw === null) {
    return null;
  }

  try {
    const result = UserStateSchema.safeParse(JSON.parse(raw) as unknown);
    if (result.success) {
      return result.data;
    }
  } catch {
    // Corrupt or stale session data is discarded below.
  }

  storage.removeItem(SESSION_STORAGE_KEY);
  return null;
}

export function deleteUserState(
  storage: StorageLike = browserSessionStorage()
): void {
  storage.removeItem(SESSION_STORAGE_KEY);
}

export function exportUserState(
  state: UserState,
  exportedAt: string = new Date().toISOString()
): string {
  const envelope: ExportEnvelope = {
    format: "agent-bill-sample-session",
    version: 1,
    exportedAt,
    state,
  };

  return JSON.stringify(ExportEnvelopeSchema.parse(envelope), null, 2);
}

export function importUserState(serialized: string): UserState {
  const parsed: unknown = JSON.parse(serialized);
  return ExportEnvelopeSchema.parse(parsed).state;
}
