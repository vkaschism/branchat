import type { Branch, Conversation, MessageNode, ProviderId } from "./types";

export function createConversation(
  title: string,
  provider: ProviderId,
  model: string,
): Conversation {
  return {
    id: crypto.randomUUID(),
    provider,
    model,
    title,
    rootNodeId: "",
    currentBranchId: "",
    createdAt: Date.now(),
    lastUsedAt: Date.now(),
  };
}

export function createBranch(
  conversationId: string,
  parentBranchId: string | null,
  forkedNodeId: string,
  branchNumber: number,
  title: string | null,
): Branch {
  return {
    id: crypto.randomUUID(),
    parentBranchId: parentBranchId,
    number: branchNumber,
    conversationId,
    forkedNodeId,
    title: title ?? `Branch ${branchNumber}`,
    currentNodeId: forkedNodeId,
    createdAt: Date.now(),
  };
}

export function createMessageNode(
  conversationId: string,
  parentId: string | null,
  role: "user" | "assistant" | "system",
  content: string,
): MessageNode {
  return {
    id: crypto.randomUUID(),
    conversationId,
    parentId,
    role,
    content,
    createdAt: Date.now(),
  };
}

export function getPathToRoot(
  bottomNode: MessageNode,
  nodes: MessageNode[],
): MessageNode[] {
  const path: MessageNode[] = [];
  let current: MessageNode | undefined = bottomNode;
  while (current) {
    path.push(current);
    if (!current.parentId) break;
    const parentId: string = current.parentId;
    current = nodes.find((node) => node.id === parentId);
  }
  return path.reverse();
}

export function getNodeById(
  currentNodeId: string,
  nodes: MessageNode[],
): MessageNode {
  const node = nodes.find((node) => node.id === currentNodeId);
  if (!node) {
    throw new Error("node not found");
  }
  return node;
}
