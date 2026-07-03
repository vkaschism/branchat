export type MessageRole = "user" | "assistant" | "system";
export type ProviderId = "openai" | "anthropic";
export interface MessageNode {
  id: string;

  conversationId: string;

  parentId: string | null;

  role: MessageRole;

  content: string;

  createdAt: number;
}

export interface Conversation {
  id: string;

  provider: ProviderId;

  model: string;

  title: string;

  rootNodeId: string;

  currentBranchId: string;

  createdAt: number;

  lastUsedAt: number;
}

export interface Branch {
  id: string;

  parentBranchId: string | null;

  number: number;

  conversationId: string;

  forkedNodeId: string;

  title: string | null;

  currentNodeId: string;

  createdAt: number;
}
