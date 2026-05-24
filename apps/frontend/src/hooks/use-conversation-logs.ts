import { useQuery } from "@tanstack/react-query";
import { fetchConversationLogs } from "../api/conversations";

export const conversationLogKeys = {
  list: (conversationId: string | null) =>
    ["conversation-logs", conversationId] as const,
};

export function useConversationLogs(conversationId: string | null) {
  return useQuery({
    queryKey: conversationLogKeys.list(conversationId),
    queryFn: () => fetchConversationLogs(conversationId!),
    enabled: Boolean(conversationId),
    staleTime: 5_000,
    refetchInterval: 8_000,
  });
}
