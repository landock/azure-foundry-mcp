import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { conversationStore } from '../store/conversationStore.js';
import { getAgentsClient } from '../services/azureFoundry.js';
import { logger } from '../utils/logger.js';

export function registerClearConversation(server: McpServer): void {
  server.tool(
    'clear_conversation',
    "Clear a specific conversation's history",
    {
      conversation_id: z.string().uuid().describe('The conversation ID to clear'),
    },
    async ({ conversation_id }) => {
      logger.info({ conversationId: conversation_id }, 'clear_conversation called');

      const conversation = conversationStore.get(conversation_id);

      if (conversation) {
        try {
          await getAgentsClient().threads.delete(conversation.threadId);
          logger.debug(
            { conversationId: conversation_id, threadId: conversation.threadId },
            'Deleted thread',
          );
        } catch (err) {
          logger.warn(
            {
              conversationId: conversation_id,
              threadId: conversation.threadId,
              error: err instanceof Error ? err.message : String(err),
            },
            'Failed to delete thread',
          );
        }
      }

      const existed = conversationStore.delete(conversation_id);
      logger.info({ conversationId: conversation_id, existed }, 'Cleared conversation');

      return {
        content: [
          {
            type: 'text' as const,
            text: existed
              ? `Conversation ${conversation_id} has been cleared.`
              : `Conversation ${conversation_id} was not found.`,
          },
        ],
      };
    },
  );
}
