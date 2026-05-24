import { useQuery } from "@tanstack/react-query";
import { fetchConversation, fetchConversations } from "../api/conversations";

export const conversationKeys = {
  all: ["conversations"] as const,
  detail: (id: string) => ["conversations", id] as const,
};

export function useConversations() {
  return useQuery({
    queryKey: conversationKeys.all,
    queryFn: fetchConversations,
  });
}

export function useConversation(conversationId: string | null) {
  return useQuery({
    queryKey: conversationId
      ? conversationKeys.detail(conversationId)
      : ["conversations", "none"],
    queryFn: () => fetchConversation(conversationId!),
    enabled: Boolean(conversationId),
  });
}
