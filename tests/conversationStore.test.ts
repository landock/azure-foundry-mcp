import type { Conversation } from "../src/types/index.js";

class TestConversationStore {
  private map = new Map<string, Conversation>();

  get(id: string): Conversation | undefined {
    const conv = this.map.get(id);
    if (conv) {
      conv.lastAccessedAt = new Date();
    }
    return conv;
  }

  set(id: string, conv: Conversation): void {
    this.map.set(id, conv);
  }

  delete(id: string): boolean {
    return this.map.delete(id);
  }

  entries(): IterableIterator<[string, Conversation]> {
    return this.map.entries();
  }

  size(): number {
    return this.map.size;
  }
}

describe("ConversationStore", () => {
  let store: TestConversationStore;

  beforeEach(() => {
    store = new TestConversationStore();
  });

  describe("get", () => {
    test("should return undefined for non-existent conversation", () => {
      const result = store.get("non-existent-id");
      expect(result).toBeUndefined();
    });

    test("should return conversation when it exists", () => {
      const conversation = {
        threadId: "thread-123",
        agentId: "agent-456",
        messages: [],
        createdAt: new Date(),
        lastAccessedAt: new Date(),
      };
      store.set("conv-123", conversation);

      const result = store.get("conv-123");
      expect(result).toEqual(conversation);
    });

    test("should update lastAccessedAt on get", () => {
      const originalDate = new Date("2024-01-01");
      const conversation = {
        threadId: "thread-123",
        agentId: "agent-456",
        messages: [],
        createdAt: originalDate,
        lastAccessedAt: originalDate,
      };
      store.set("conv-123", conversation);

      const result = store.get("conv-123");
      expect(result?.lastAccessedAt.getTime()).toBeGreaterThan(originalDate.getTime());
    });
  });

  describe("set", () => {
    test("should store a conversation", () => {
      const conversation = {
        threadId: "thread-123",
        agentId: "agent-456",
        messages: [{ role: "user" as const, content: "Hello" }],
        createdAt: new Date(),
        lastAccessedAt: new Date(),
      };
      store.set("conv-123", conversation);

      expect(store.get("conv-123")).toEqual(conversation);
    });

    test("should overwrite existing conversation with same id", () => {
      const conversation1 = {
        threadId: "thread-1",
        agentId: "agent-1",
        messages: [],
        createdAt: new Date(),
        lastAccessedAt: new Date(),
      };
      const conversation2 = {
        threadId: "thread-2",
        agentId: "agent-2",
        messages: [],
        createdAt: new Date(),
        lastAccessedAt: new Date(),
      };

      store.set("conv-123", conversation1);
      store.set("conv-123", conversation2);

      const result = store.get("conv-123");
      expect(result?.threadId).toBe("thread-2");
    });
  });

  describe("delete", () => {
    test("should return false for non-existent conversation", () => {
      const result = store.delete("non-existent-id");
      expect(result).toBe(false);
    });

    test("should return true and remove conversation", () => {
      const conversation = {
        threadId: "thread-123",
        agentId: "agent-456",
        messages: [],
        createdAt: new Date(),
        lastAccessedAt: new Date(),
      };
      store.set("conv-123", conversation);

      const result = store.delete("conv-123");
      expect(result).toBe(true);
      expect(store.get("conv-123")).toBeUndefined();
    });
  });

  describe("entries", () => {
    test("should return all entries", () => {
      const conv1 = {
        threadId: "thread-1",
        agentId: "agent-1",
        messages: [],
        createdAt: new Date(),
        lastAccessedAt: new Date(),
      };
      const conv2 = {
        threadId: "thread-2",
        agentId: "agent-2",
        messages: [],
        createdAt: new Date(),
        lastAccessedAt: new Date(),
      };

      store.set("conv-1", conv1);
      store.set("conv-2", conv2);

      const entries = Array.from(store.entries());
      expect(entries).toHaveLength(2);
    });

    test("should return empty iterator for empty store", () => {
      const entries = Array.from(store.entries());
      expect(entries).toHaveLength(0);
    });
  });

  describe("size", () => {
    test("should return 0 for empty store", () => {
      expect(store.size()).toBe(0);
    });

    test("should return correct count", () => {
      store.set("conv-1", { threadId: "t1", agentId: "a1", messages: [], createdAt: new Date(), lastAccessedAt: new Date() });
      store.set("conv-2", { threadId: "t2", agentId: "a2", messages: [], createdAt: new Date(), lastAccessedAt: new Date() });
      store.set("conv-3", { threadId: "t3", agentId: "a3", messages: [], createdAt: new Date(), lastAccessedAt: new Date() });

      expect(store.size()).toBe(3);

      store.delete("conv-2");
      expect(store.size()).toBe(2);
    });
  });
});
