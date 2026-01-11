import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { conversationStore } from '../store/conversationStore.js';
import { getAgentId, sendMessageAndGetReply, getAgentsClient } from '../services/azureFoundry.js';
import { SimpleMessage } from '../types/index.js';
import { logger } from '../utils/logger.js';

export function registerAskFoundryAgent(server: McpServer): void {
  server.tool(
    'ask_foundry_agent',
    'Send a message to Azure AI Foundry agent and get a response. Returns a conversation_id for multi-turn conversations.',
    {
      message: z.string().min(1).max(4000).describe('The message to send to agent'),
      conversation_id: z
        .string()
        .uuid()
        .optional()
        .describe('Optional ID to continue an existing conversation'),
    },
    async ({ message, conversation_id }) => {
      try {
        const convId = conversation_id ?? crypto.randomUUID();

        logger.info(
          { conversationId: convId, messageLength: message.length },
          'ask_foundry_agent called',
        );

        const agentId = await getAgentId();

        let conversation = conversationStore.get(convId);
        if (!conversation) {
          const thread = await getAgentsClient().threads.create();
          logger.info({ conversationId: convId, threadId: thread.id }, 'Creating new thread');

          conversation = {
            threadId: thread.id,
            agentId: agentId,
            messages: [],
            createdAt: new Date(),
            lastAccessedAt: new Date(),
          };
          conversationStore.set(convId, conversation);
        }
        conversation.lastAccessedAt = new Date();

        const { reply } = await sendMessageAndGetReply(
          conversation.threadId,
          conversation.agentId,
          message,
        );

        conversation.messages.push({ role: 'user', content: message } as SimpleMessage);
        conversation.messages.push({ role: 'assistant', content: reply } as SimpleMessage);

        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  response: reply,
                  conversation_id: convId,
                  message_count: conversation.messages.length,
                },
                null,
                2,
              ),
            },
          ],
        };
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        logger.error(
          { error: errorMessage, stack: err instanceof Error ? err.stack : undefined },
          'Tool execution failed',
        );
        return {
          content: [
            {
              type: 'text' as const,
              text: `Error communicating with Azure Foundry agent: ${errorMessage}`,
            },
          ],
          isError: true,
        };
      }
    },
  );
}
