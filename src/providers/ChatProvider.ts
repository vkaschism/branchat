export interface ChatMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

export interface ChatResponse {
  content: string;
}

export interface ChatProvider {
  send(messages: ChatMessage[]): Promise<ChatResponse>;
}
