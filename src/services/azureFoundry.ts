import { AgentsClient } from '@azure/ai-agents';
import { DefaultAzureCredential } from '@azure/identity';
import { ENV } from '../config/env.js';
import { logger } from '../utils/logger.js';

const credential = new DefaultAzureCredential();
const agentsClient = new AgentsClient(ENV.AZURE_FOUNDRY_ENDPOINT, credential);

let cachedAgentIdPromise: Promise<string> | null = null;

export const getAgentId = async (): Promise<string> => {
  if (cachedAgentIdPromise) {
    return cachedAgentIdPromise;
  }

  cachedAgentIdPromise = (async () => {
    logger.info(
      { agentName: ENV.AZURE_FOUNDRY_AGENT_NAME },
      'Looking up Azure Foundry agent by name',
    );

    try {
      for await (const agent of agentsClient.listAgents()) {
        if (agent.name === ENV.AZURE_FOUNDRY_AGENT_NAME) {
          logger.info({ agentId: agent.id }, 'Found Azure Foundry agent');
          return agent.id;
        }
      }

      throw new Error(`Agent "${ENV.AZURE_FOUNDRY_AGENT_NAME}" not found`);
    } catch (err) {
      logger.error(
        { error: err instanceof Error ? err.message : String(err) },
        'Failed to lookup agent',
      );
      throw err;
    }
  })();

  return cachedAgentIdPromise;
};

const POLLING_TIMEOUT_MS = 60 * 1000;
const POLLING_INTERVAL_MS = 1000;

export const sendMessageAndGetReply = async (
  threadId: string,
  agentId: string,
  userMsg: string,
): Promise<{ reply: string }> => {
  await agentsClient.messages.create(threadId, 'user', userMsg);
  logger.debug({ threadId, messageLength: userMsg.length }, 'User message sent');

  const runPromise = agentsClient.runs.createAndPoll(threadId, agentId, {
    pollingOptions: { intervalInMs: POLLING_INTERVAL_MS },
  });

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('Agent run timed out after 60 seconds')), POLLING_TIMEOUT_MS);
  });

  const run = await Promise.race([runPromise, timeoutPromise]);

  if (run.status !== 'completed') {
    logger.error(
      { threadId, status: run.status, lastError: run.lastError },
      'Run did not complete successfully',
    );
    throw new Error(`Agent run failed with status: ${run.status}`);
  }

  for await (const msg of agentsClient.messages.list(threadId, { order: 'desc', limit: 10 })) {
    if (msg.role === 'assistant') {
      const textPart = msg.content.find((c) => c.type === 'text');
      if (textPart && 'text' in textPart) {
        const reply = textPart.text.value as string;
        logger.debug({ threadId, replyLength: reply.length }, 'Assistant reply received');
        return { reply };
      }
    }
  }

  logger.warn({ threadId }, 'Assistant message not found after successful run');
  return { reply: 'No response received from agent' };
};

export const getAgentsClient = (): AgentsClient => agentsClient;
