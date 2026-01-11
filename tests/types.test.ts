import { describe, test, expect } from "bun:test";
import { Role, SimpleMessage, Conversation } from "../src/types/index.js";

describe("Types", () => {
  describe("Role", () => {
    test("should accept 'user' role", () => {
      const role: Role = "user";
      expect(role).toBe("user");
    });

    test("should accept 'assistant' role", () => {
      const role: Role = "assistant";
      expect(role).toBe("assistant");
    });
  });

  describe("SimpleMessage", () => {
    test("should create user message", () => {
      const message: SimpleMessage = {
        role: "user",
        content: "Hello, world!",
      };
      expect(message.role).toBe("user");
      expect(message.content).toBe("Hello, world!");
    });

    test("should create assistant message", () => {
      const message: SimpleMessage = {
        role: "assistant",
        content: "Hello! How can I help you?",
      };
      expect(message.role).toBe("assistant");
      expect(message.content).toBe("Hello! How can I help you?");
    });
  });

  describe("Conversation", () => {
    test("should create conversation with all fields", () => {
      const messages: SimpleMessage[] = [
        { role: "user", content: "Hello" },
        { role: "assistant", content: "Hi there!" },
      ];

      const conversation: Conversation = {
        threadId: "thread-123",
        agentId: "agent-456",
        messages,
        createdAt: new Date("2024-01-01T00:00:00Z"),
        lastAccessedAt: new Date("2024-01-01T00:00:00Z"),
      };

      expect(conversation.threadId).toBe("thread-123");
      expect(conversation.agentId).toBe("agent-456");
      expect(conversation.messages).toHaveLength(2);
      expect(conversation.createdAt).toEqual(new Date("2024-01-01T00:00:00Z"));
      expect(conversation.lastAccessedAt).toEqual(new Date("2024-01-01T00:00:00Z"));
    });

    test("should allow empty messages array", () => {
      const conversation: Conversation = {
        threadId: "thread-123",
        agentId: "agent-456",
        messages: [],
        createdAt: new Date(),
        lastAccessedAt: new Date(),
      };

      expect(conversation.messages).toHaveLength(0);
    });
  });
});
