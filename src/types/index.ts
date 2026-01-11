export type Role = "user" | "assistant";

export interface SimpleMessage {
  role: Role;
  content: string;
}

export interface AzureMessage {
  id: string;
  role: Role;
  content: Array<
    | { type: "text"; text: { value: string } }
  >;
}

export interface Conversation {
  threadId: string;
  agentId: string;
  messages: SimpleMessage[];
  createdAt: Date;
  lastAccessedAt: Date;
}
