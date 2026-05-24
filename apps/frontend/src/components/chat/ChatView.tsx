import { AlertCircle } from "lucide-react";
import { useConversation } from "../../hooks/use-conversations";
import { useConversationLogs } from "../../hooks/use-conversation-logs";
import { useSelectedInferenceLog } from "../../hooks/use-selected-inference-log";
import { useStreamChat } from "../../hooks/use-stream-chat";
import { useChatStore } from "../../store/chat-store";
import { useObservabilityStore } from "../../store/observability-store";
import type { Message } from "../../types/chat";
import { ChatComposer } from "./ChatComposer";
import { ChatHeader } from "./ChatHeader";
import { EmptyState } from "./EmptyState";
import { MessageList } from "./MessageList";

interface ChatViewProps {
  conversationId: string | null;
  onMenuClick: () => void;
  onNewChat: () => void;
  onToggleInspector: () => void;
  inspectorOpen: boolean;
  onStartWithSuggestion: (text: string) => void;
}

export function ChatView({
  conversationId,
  onMenuClick,
  onNewChat,
  onToggleInspector,
  inspectorOpen,
  onStartWithSuggestion,
}: ChatViewProps) {
  const isDraftChat = conversationId === null;

  const { data: conversation, isLoading, isFetching } =
    useConversation(conversationId);
  const { data: logs = [] } = useConversationLogs(conversationId);

  const {
    streamingContent,
    isStreaming,
    optimisticMessages,
    streamError,
  } = useChatStore();

  const setSelectedMessageId = useObservabilityStore(
    (s) => s.setSelectedMessageId,
  );

  const { sendMessage, cancelGeneration } = useStreamChat(conversationId);

  const persistedMessages = conversation?.messages ?? [];
  const displayMessages: Message[] = isDraftChat
    ? optimisticMessages
    : [
        ...persistedMessages,
        ...optimisticMessages.filter(
          (optimistic) =>
            !persistedMessages.some((message) => message.id === optimistic.id),
        ),
      ];

  const { selectedMessageId, logByMessageId } = useSelectedInferenceLog(
    displayMessages,
    logs,
  );

  const hasVisibleMessages =
    displayMessages.length > 0 || isStreaming || Boolean(streamingContent);

  const showEmptyState = isDraftChat && !hasVisibleMessages;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ChatHeader
        title={isDraftChat ? "New chat" : (conversation?.title ?? "Conversation")}
        onMenuClick={onMenuClick}
        onNewChat={onNewChat}
        onToggleInspector={onToggleInspector}
        inspectorOpen={inspectorOpen}
      />

      {streamError ? (
        <div className="mx-4 mt-2 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300 md:mx-6">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{streamError}</span>
        </div>
      ) : null}

      {showEmptyState ? (
        <EmptyState onSuggestionClick={onStartWithSuggestion} />
      ) : (
        <MessageList
          messages={displayMessages}
          streamingContent={streamingContent}
          isStreaming={isStreaming}
          isLoading={!isDraftChat && isLoading && !conversation}
          selectedMessageId={selectedMessageId}
          logByMessageId={logByMessageId}
          onSelectMessage={setSelectedMessageId}
        />
      )}

      <ChatComposer
        disabled={!isDraftChat && isFetching && !isStreaming}
        isStreaming={isStreaming}
        onSend={(content) => void sendMessage(content)}
        onCancel={cancelGeneration}
      />
    </div>
  );
}
