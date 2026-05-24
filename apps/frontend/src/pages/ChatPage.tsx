import { useCallback } from "react";
import { AppShell } from "../components/layout/AppShell";
import { ChatView } from "../components/chat/ChatView";
import { ConversationSidebar } from "../components/sidebar/ConversationSidebar";
import { InferenceInspector } from "../components/inspector/InferenceInspector";
import { useConversations, useConversation } from "../hooks/use-conversations";
import { useConversationLogs } from "../hooks/use-conversation-logs";
import { useSelectedInferenceLog } from "../hooks/use-selected-inference-log";
import { useIsDesktop, useIsLargeDesktop } from "../hooks/use-media-query";
import { useStreamChat } from "../hooks/use-stream-chat";
import { useChatStore } from "../store/chat-store";
import { useUiStore } from "../store/ui-store";
import { useObservabilityStore } from "../store/observability-store";
import { findMessageIdForLog } from "../lib/match-log-to-message";
import type { InferenceLog } from "../types/inference-log";

export function ChatPage() {
  const isDesktop = useIsDesktop();
  const isLargeDesktop = useIsLargeDesktop();

  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const startNewChat = useChatStore((s) => s.startNewChat);
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);

  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const mobileInspectorOpen = useUiStore((s) => s.logsPanelOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);
  const toggleMobileInspector = useUiStore((s) => s.toggleLogsPanel);
  const setMobileInspectorOpen = useUiStore((s) => s.setLogsPanelOpen);

  const desktopInspectorOpen = useObservabilityStore((s) => s.inspectorOpen);
  const setDesktopInspectorOpen = useObservabilityStore(
    (s) => s.setInspectorOpen,
  );
  const setSelectedMessageId = useObservabilityStore(
    (s) => s.setSelectedMessageId,
  );
  const clearSelection = useObservabilityStore((s) => s.clearSelection);

  const { data: conversations = [], isLoading } = useConversations();
  const { data: conversation } = useConversation(activeConversationId);
  const {
    data: logs = [],
    isLoading: logsLoading,
    error: logsError,
  } = useConversationLogs(activeConversationId);

  const { sendMessage } = useStreamChat(activeConversationId);

  const messages = conversation?.messages ?? [];
  const { selectedLog, selectedMessage } = useSelectedInferenceLog(
    messages,
    logs,
  );

  const handleNewChat = useCallback(() => {
    startNewChat();
    clearSelection();
    setMobileInspectorOpen(false);
    if (!isDesktop) setSidebarOpen(false);
  }, [
    startNewChat,
    clearSelection,
    setMobileInspectorOpen,
    isDesktop,
    setSidebarOpen,
  ]);

  const handleStartWithSuggestion = useCallback(
    (text: string) => {
      startNewChat();
      clearSelection();
      void sendMessage(text);
    },
    [startNewChat, clearSelection, sendMessage],
  );

  const handleSelectConversation = useCallback(
    (id: string) => {
      setActiveConversation(id);
      clearSelection();
    },
    [setActiveConversation, clearSelection],
  );

  const handleSelectLog = useCallback(
    (log: InferenceLog) => {
      const messageId = findMessageIdForLog(log.id, messages, logs);
      if (messageId) setSelectedMessageId(messageId);
    },
    [messages, logs, setSelectedMessageId],
  );

  const inspectorPanelOpen = isLargeDesktop
    ? Boolean(activeConversationId) && desktopInspectorOpen
    : mobileInspectorOpen;

  const handleToggleInspector = useCallback(() => {
    if (isLargeDesktop) {
      setDesktopInspectorOpen(!desktopInspectorOpen);
    } else {
      toggleMobileInspector();
    }
  }, [
    isLargeDesktop,
    desktopInspectorOpen,
    setDesktopInspectorOpen,
    toggleMobileInspector,
  ]);

  return (
    <AppShell
      sidebar={
        <ConversationSidebar
          conversations={conversations}
          activeId={activeConversationId}
          isLoading={isLoading}
          isOpen={isDesktop || sidebarOpen}
          isMobile={!isDesktop}
          onSelect={handleSelectConversation}
          onNew={handleNewChat}
          onClose={() => setSidebarOpen(false)}
        />
      }
      main={
        <ChatView
          conversationId={activeConversationId}
          onMenuClick={() => setSidebarOpen(true)}
          onNewChat={handleNewChat}
          onToggleInspector={handleToggleInspector}
          inspectorOpen={inspectorPanelOpen}
          onStartWithSuggestion={(text) => void handleStartWithSuggestion(text)}
        />
      }
      inspector={
        <InferenceInspector
          logs={logs}
          selectedLog={selectedLog}
          selectedMessage={selectedMessage}
          isLoading={logsLoading}
          error={logsError}
          isOpen={inspectorPanelOpen}
          isMobile={!isLargeDesktop}
          onClose={() => setMobileInspectorOpen(false)}
          onSelectLog={handleSelectLog}
        />
      }
    />
  );
}
