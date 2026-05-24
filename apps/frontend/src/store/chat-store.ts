import { create } from "zustand";
import type { Message } from "../types/chat";

interface ChatState {
  activeConversationId: string | null;
  streamingContent: string;
  isStreaming: boolean;
  streamError: string | null;
  abortController: AbortController | null;
  optimisticMessages: Message[];

  setActiveConversation: (id: string | null) => void;
  startNewChat: () => void;
  setStreamError: (error: string | null) => void;
  setStreamingContent: (content: string) => void;
  appendStreamingToken: (token: string) => void;
  setIsStreaming: (value: boolean) => void;
  setAbortController: (controller: AbortController | null) => void;
  addOptimisticMessage: (message: Message) => void;
  clearOptimisticMessages: () => void;
  resetStreamState: () => void;
  stopActiveStream: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  activeConversationId: null,
  streamingContent: "",
  isStreaming: false,
  streamError: null,
  abortController: null,
  optimisticMessages: [],

  setActiveConversation: (id) =>
    set({
      activeConversationId: id,
      streamingContent: "",
      streamError: null,
      optimisticMessages: [],
    }),

  startNewChat: () => {
    const { abortController } = get();
    abortController?.abort();

    set({
      activeConversationId: null,
      streamingContent: "",
      isStreaming: false,
      streamError: null,
      abortController: null,
      optimisticMessages: [],
    });
  },

  stopActiveStream: () => {
    const { abortController } = get();
    abortController?.abort();
    set({
      streamingContent: "",
      isStreaming: false,
      streamError: null,
      abortController: null,
    });
  },

  setStreamError: (error) => set({ streamError: error }),

  setStreamingContent: (content) => set({ streamingContent: content }),

  appendStreamingToken: (token) =>
    set((state) => ({
      streamingContent: state.streamingContent + token,
    })),

  setIsStreaming: (value) => set({ isStreaming: value }),

  setAbortController: (controller) => set({ abortController: controller }),

  addOptimisticMessage: (message) =>
    set((state) => ({
      optimisticMessages: [...state.optimisticMessages, message],
    })),

  clearOptimisticMessages: () => set({ optimisticMessages: [] }),

  resetStreamState: () =>
    set({
      streamingContent: "",
      isStreaming: false,
      streamError: null,
      abortController: null,
    }),
}));
