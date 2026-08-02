import { describe, expect, it } from "vitest";
import {
  createMemoryStorage,
  deleteUserState,
  exportUserState,
  importUserState,
  loadUserState,
  saveUserState,
} from "../../lib/storage";
import { SESSION_STORAGE_KEY } from "../../lib/constants";
import type { UserState } from "../../lib/schema";

const state: UserState = {
  schemaVersion: 1,
  sessionId: "c91e8654-2737-4ec1-a4e7-0294df927d84",
  currentStep: "priorities",
  comparisonAcknowledged: false,
  selectedCurrentSampleId: "urban-renter-low-limits",
  priorities: null,
  selectedPolicyIds: [],
  updatedAt: "2026-08-01T12:00:00.000Z",
};

describe("session storage", () => {
  it("round-trips, exports, imports, and deletes validated state", () => {
    const storage = createMemoryStorage();
    saveUserState(state, storage);
    expect(loadUserState(storage)).toEqual(state);

    const exported = exportUserState(state, "2026-08-01T12:30:00.000Z");
    expect(importUserState(exported)).toEqual(state);

    deleteUserState(storage);
    expect(loadUserState(storage)).toBeNull();
  });

  it("rejects malformed imports and clears corrupt stored state", () => {
    expect(() =>
      importUserState(
        JSON.stringify({
          format: "agent-bill-sample-session",
          version: 1,
          exportedAt: "not-a-date",
          state: {},
        })
      )
    ).toThrow();

    const storage = createMemoryStorage();
    storage.setItem(SESSION_STORAGE_KEY, "{bad json");
    expect(loadUserState(storage)).toBeNull();
    expect(storage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });
});
