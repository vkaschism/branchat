import {
  createBranch,
  createConversation,
  createMessageNode,
} from "./conversation";
import {
  getBranchByBranchId,
  saveBranch,
  saveConversation,
  saveNode,
} from "./storage";
import type { Branch, Conversation, MessageNode, ProviderId } from "./types";

export async function startConversation(
  firstQuery: string,
  provider: ProviderId,
  model: string,
) {
  const conversation = createConversation(
    firstQuery.slice(0, 50),
    provider,
    model,
  );

  const rootNode = createMessageNode(conversation.id, null, "user", firstQuery);
  const branch = createBranch(conversation.id, null, rootNode.id, 1, "Main ");

  conversation.rootNodeId = rootNode.id;
  conversation.currentBranchId = branch.id;

  await saveConversation(conversation);
  await saveBranch(branch);
  await saveNode(rootNode);
  return {
    conversation,
    branch,
    rootNode,
  };
}

export async function switchToBranch(
  conversation: Conversation,
  branchId: string,
): Promise<Conversation> {
  const updatedConversation = { ...conversation, currentBranchId: branchId };
  await saveConversation(updatedConversation);
  return updatedConversation;
}

export async function addMessageToConversation(
  conversation: Conversation,
  role: "user" | "assistant" | "system",
  newMessage: string,
): Promise<{
  conversation: Conversation;
  branch: Branch;
  node: MessageNode;
}> {
  const currentBranch = await getBranchByBranchId(conversation.currentBranchId);
  const parentId = currentBranch.currentNodeId;
  const newNode = createMessageNode(
    conversation.id,
    parentId,
    role,
    newMessage,
  );
  const updatedConversation = {
    ...conversation,
    lastUsedAt: newNode.createdAt,
  };

  const updatedBranch = {
    ...currentBranch,
    currentNodeId: newNode.id,
  };

  await saveBranch(updatedBranch);
  await saveConversation(updatedConversation);

  await saveNode(newNode);

  return {
    conversation: updatedConversation,
    branch: updatedBranch,
    node: newNode,
  };
}

export async function addBranchToConversation(
  conversation: Conversation,
  newBranch: Branch,
): Promise<Conversation> {
  const updatedConversation = {
    ...conversation,
    currentBranchId: newBranch.id,
  };
  await saveBranch(newBranch);
  await saveConversation(updatedConversation);
  return updatedConversation;
}
