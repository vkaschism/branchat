import { openDB } from "idb";
import type { MessageNode, Conversation, Branch } from "./types";

const dbPromise = openDB("branchat", 1, {
  upgrade(db) {
    db.createObjectStore("conversations", {
      keyPath: "id",
    });

    const nodeStore = db.createObjectStore("nodes", {
      keyPath: "id",
    });
    nodeStore.createIndex("conversationNodeIndex", "conversationId");

    const branchStore = db.createObjectStore("branches", { keyPath: "id" });

    branchStore.createIndex("conversationBranchIndex", "conversationId");

    db.createObjectStore("settings");
  },
});

export async function saveConversation(conversation: Conversation) {
  const db = await dbPromise;
  await db.put("conversations", conversation);
}

export async function saveBranch(branch: Branch) {
  const db = await dbPromise;
  await db.put("branches", branch);
}

export async function saveNode(node: MessageNode) {
  const db = await dbPromise;
  await db.put("nodes", node);
}

export async function getNode(id: string) {
  const db = await dbPromise;
  return db.get("nodes", id);
}

export async function getBranchByBranchId(id: string) {
  const db = await dbPromise;
  return db.get("branches", id);
}

export async function getAllConversations() {
  const db = await dbPromise;
  return db.getAll("conversations");
}

export async function getNodesByConversationId(conversationId: string) {
  const db = await dbPromise;
  return db.getAllFromIndex("nodes", "conversationNodeIndex", conversationId);
}

export async function getBranchesByConversationId(conversationId: string) {
  const db = await dbPromise;
  return db.getAllFromIndex(
    "branches",
    "conversationBranchIndex",
    conversationId,
  );
}

export async function getConversationByConversationId(conversationId: string) {
  const db = await dbPromise;
  return db.get("conversations", conversationId);
}
