import { prisma, type MessageRole } from "@llm-obs/database";
import { NotFoundError } from "../errors/app-error.js";

export async function createConversation(title?: string) {
  return prisma.conversation.create({
    data: { title: title ?? "New conversation" },
  });
}

export async function listConversations() {
  return prisma.conversation.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
        take: 1,
      },
      _count: { select: { messages: true } },
    },
  });
}

export async function getConversationById(conversationId: string) {
  return prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function requireConversation(conversationId: string) {
  const conversation = await getConversationById(conversationId);
  if (!conversation) {
    throw new NotFoundError("Conversation not found");
  }
  return conversation;
}

export async function addMessage(params: {
  conversationId: string;
  role: MessageRole;
  content: string;
}) {
  const [message] = await prisma.$transaction([
    prisma.message.create({
      data: {
        conversationId: params.conversationId,
        role: params.role,
        content: params.content,
      },
    }),
    prisma.conversation.update({
      where: { id: params.conversationId },
      data: { updatedAt: new Date() },
    }),
  ]);

  return message;
}

export async function updateConversationTitle(
  conversationId: string,
  title: string,
) {
  return prisma.conversation.update({
    where: { id: conversationId },
    data: { title },
  });
}

export async function resolveConversationId(
  conversationId?: string,
): Promise<string> {
  if (conversationId) {
    await requireConversation(conversationId);
    return conversationId;
  }

  const conversation = await createConversation();
  return conversation.id;
}
