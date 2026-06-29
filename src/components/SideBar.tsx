import type { Conversation } from "../types";
import "../styles/SideBar.css";

interface SideBarProps {
  conversations: Conversation[];
  currentConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
}

export function SideBar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewChat,
}: SideBarProps) {
  return (
    <aside className="sidebar">
      <button className="new-chat-btn" onClick={onNewChat}>
        New Chat
      </button>
      <div className="conversations-list">
        {conversations.map((conversation) => (
          <button
            key={conversation.id}
            className={
              conversation.id === currentConversationId
                ? "conversation-item active"
                : "conversation-item"
            }
            onClick={() => onSelectConversation(conversation.id)}
          >
            {conversation.title}
          </button>
        ))}
      </div>
    </aside>
  );
}
