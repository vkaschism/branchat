import { useEffect, useRef, useState } from "react";
import type { Branch, Conversation, MessageNode } from "../types";
import "../styles/MainChat.css";
import { ArrowUp, Copy, ScanEye, Split } from "lucide-react";

interface MainChatProps {
  currentConversation: Conversation | null;
  currentBranches: Branch[];
  currentBranchMessages: MessageNode[];
  onSendMessage: (text: string) => Promise<void>;
  onCreateNewBranch: () => Promise<void>;
  onSelectBranch: (id: string) => Promise<void>;
  onTestDataGeneration: () => Promise<void>;
}

export function MainChat({
  currentConversation,
  currentBranches,
  currentBranchMessages,
  onSendMessage,
  onSelectBranch,
  onCreateNewBranch,
  onTestDataGeneration,
}: MainChatProps) {
  const [showBranchList, setShowBranchList] = useState(false);

  const [input, setInput] = useState("");

  function calculateBranchFraction(
    currentConversation: Conversation,
    currentBranches: Branch[],
  ) {
    const currBranch = currentBranches.find(
      (branch) => branch.id === currentConversation.currentBranchId,
    );
    const fractionString = ` < ${currBranch?.number}/${currentBranches.length} > `;
    return fractionString;
  }

  const branchMap = new Map<string | null, Branch[]>();
  for (const branch of currentBranches) {
    const parentId = branch.parentBranchId;
    if (!branchMap.has(parentId)) {
      branchMap.set(parentId, []);
    }
    branchMap.get(parentId)!.push(branch);
  }

  function renderBranchTree(
    parentId: string | null,
    prefix = "",
  ): React.ReactNode[] {
    const children = branchMap.get(parentId) ?? [];

    return children.flatMap((branch, index) => {
      const isLast = index === children.length - 1;

      const nextPrefix = prefix + (isLast ? "   " : "│  ");

      return [
        <button
          key={branch.id}
          className="branch-line"
          onClick={() => onSelectBranch(branch.id)}
        >
          {prefix}
          {isLast ? "└─ " : "├─ "}
          <span
            className={
              branch.id === currentConversation?.currentBranchId
                ? "active-branch"
                : ""
            }
          >
            {branch.title}
          </span>
        </button>,
        ...renderBranchTree(branch.id, nextPrefix),
      ];
    });
  }
  async function handleSubmit() {
    if (!input.trim()) {
      return;
    }

    await onSendMessage(input);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }

  function toggleBranchMap() {
    setShowBranchList((prev) => !prev);
  }

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value);

    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [currentBranchMessages]);

  return (
    <main className="chat-container">
      {currentConversation && (
        <header className="chat-header">
          <div className="content-width">
            <h1>{currentConversation.title}</h1>
          </div>
        </header>
      )}

      <div className="messages content-width">
        {!currentConversation && currentBranchMessages.length === 0 && (
          <div className="empty-state">
            <h1>Branchat</h1>
            <p>Start a conversation</p>
          </div>
        )}
        {currentBranchMessages.map((message) => (
          <div key={message.id} className={`message ${message.role}`}>
            <div className="message-content">{message.content}</div>
          </div>
        ))}
        {currentConversation && (
          <div className="response-actions">
            <button>
              <Copy></Copy>
            </button>
            <button onClick={onCreateNewBranch}>
              <Split></Split>
            </button>
            <button onClick={toggleBranchMap}>
              <ScanEye></ScanEye>
            </button>
          </div>
        )}

        {currentConversation && (
          <div className="branch-fraction">
            {calculateBranchFraction(currentConversation, currentBranches)}
          </div>
        )}
      </div>
      {showBranchList && currentBranches.length > 0 && (
        <div className="branch-list content-width">
          {renderBranchTree(null)}
        </div>
      )}
      <div ref={bottomRef} />
      <div className="input-area">
        <div className="input-wrapper content-width">
          <textarea
            ref={textareaRef}
            value={input}
            placeholder="Message Branchat..."
            onChange={handleChange}
          />

          <button onClick={handleSubmit}>
            <ArrowUp></ArrowUp>
          </button>
          {import.meta.env.DEV && (
            <button onClick={onTestDataGeneration}>test</button>
          )}
        </div>
      </div>
    </main>
  );
}
