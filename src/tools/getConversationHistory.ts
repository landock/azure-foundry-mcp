import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { conversationStore } from '../store/conversationStore.js';
import { logger } from '../utils/logger.js';

export function registerGetConversationHistory(server: McpServer): void {
  server.tool(
    'get_conversation_history',
    'Get the full message history of a conversation',
    {
      conversation_id: z.string().uuid().describe('The conversation ID to get history for'),
    },
    async ({ conversation_id }) => {
      logger.info({ conversationId: conversation_id }, 'get_conversation_history called');

      const conversation = conversationStore.get(conversation_id);

      if (!conversation) {
        return {
          content: [
            {
              type: 'text' as const,
              text: `Conversation ${conversation_id} not found.`,
            },
          ],
          isError: true,
        };
      }

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              {
                conversation_id,
                thread_id: conversation.threadId,
                agent_id: conversation.agentId,
                messages: conversation.messages,
                created_at: conversation.createdAt.toISOString(),
                last_accessed_at: conversation.lastAccessedAt.toISOString(),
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
