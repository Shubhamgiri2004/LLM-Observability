import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { streamChat } from "../api/chat";
import { conversationLogKeys } from "./use-conversation-logs";
import { useChatStore } from "../store/chat-store";
import type { Message } from "../types/chat";
import { conversationKeys } from "./use-conversations";

export function useStreamChat(conversationId: string | null) {
  const queryClient = useQueryClient();
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);

  const {
    isStreaming,
    appendStreamingToken,
    setStreamingContent,
    setIsStreaming,
    setAbortController,
    addOptimisticMessage,
    clearOptimisticMessages,
    resetStreamState,
    setStreamError,
    stopActiveStream,
  } = useChatStore();

  const sendMessage = useCallback(
    async (content: string, targetConversationId?: string) => {
      const id = targetConversationId ?? conversationId ?? undefined;

      if (useChatStore.getState().isStreaming) return;

      const userMessage: Message = {
        id: `optimistic-user-${Date.now()}`,
        conversationId: id ?? "draft",
        role: "USER",
        content,
        createdAt: new Date().toISOString(),
      };

      addOptimisticMessage(userMessage);
      setStreamingContent("");
      setStreamError(null);
      setIsStreaming(true);

      const controller = new AbortController();
      setAbortController(controller);

      let resolvedConversationId = id;

      try {
        await streamChat(
          { message: content, conversationId: id },
          {
            onStart: (newId) => {
              resolvedConversationId = newId;
              const currentActive = useChatStore.getState().activeConversationId;
              if (!currentActive || currentActive === newId) {
                setActiveConversation(newId);
              }
            },
            onToken: (token) => appendStreamingToken(token),
            onDone: () => undefined,
            onError: (error) => setStreamError(error),
          },
          controller.signal,
        );

        clearOptimisticMessages();
        resetStreamState();

        const finalId = resolvedConversationId;
        if (!finalId) return;

        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: conversationKeys.detail(finalId),
          }),
          queryClient.invalidateQueries({
            queryKey: conversationKeys.all,
          }),
          queryClient.invalidateQueries({
            queryKey: conversationLogKeys.list(finalId),
          }),
        ]);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          resetStreamState();
          clearOptimisticMessages();
          if (resolvedConversationId) {
            await queryClient.invalidateQueries({
              queryKey: conversationKeys.detail(resolvedConversationId),
            });
          }
          return;
        }

        const message =
          error instanceof Error ? error.message : "Failed to send message";
        setStreamError(message);
        resetStreamState();
      }
    },
    [
      conversationId,
      addOptimisticMessage,
      setStreamingContent,
      setStreamError,
      setIsStreaming,
      setAbortController,
      appendStreamingToken,
      clearOptimisticMessages,
      resetStreamState,
      setActiveConversation,
      queryClient,
    ],
  );

  const cancelGeneration = useCallback(() => {
    stopActiveStream();
    clearOptimisticMessages();
  }, [stopActiveStream, clearOptimisticMessages]);

  return {
    sendMessage,
    cancelGeneration,
    isStreaming,
  };
}
