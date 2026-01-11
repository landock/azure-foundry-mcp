import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { conversationStore } from '../store/conversationStore.js';
import { logger } from '../utils/logger.js';

interface ListConversationsArgs {
  limit?: number;
  offset?: number;
}

export function registerListConversations(server: McpServer): void {
  server.tool(
    'list_conversations',
    'List all active conversation IDs with metadata',
    {
      limit: z
        .number()
        .min(1)
        .max(100)
        .optional()
        .describe('Maximum number of conversations to return (default: all)'),
      offset: z.number().min(0).optional().describe('Number of conversations to skip (default: 0)'),
    },
    async ({ limit, offset = 0 }: ListConversationsArgs) => {
      logger.info({ limit, offset }, 'list_conversations called');

      const conversations = Array.from(conversationStore.entries());

      for (const [_id, conv] of conversations) {
        conv.lastAccessedAt = new Date();
      }

      let paginatedConversations = conversations.slice(offset);

      if (limit) {
        paginatedConversations = paginatedConversations.slice(0, limit);
      }

      const conversationList = paginatedConversations.map(([id, conv]) => ({
        conversation_id: id,
        thread_id: conv.threadId,
        agent_id: conv.agentId,
        message_count: conv.messages.length,
        created_at: conv.createdAt.toISOString(),
        last_accessed_at: conv.lastAccessedAt.toISOString(),
      }));

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              {
                conversations: conversationList,
                total: conversationStore.size(),
                returned: conversationList.length,
                offset,
              },
              null,
              2,
            ),
          },
        ],
      };
    },
  );
}
