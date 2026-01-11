import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { logger } from './utils/logger.js';
import { registerAllTools } from './tools/index.js';
import { ENV } from './config/env.js';

export const server = new McpServer({
  name: 'azure-foundry-agent',
  version: '1.0.0',
});

let transport: StdioServerTransport | null = null;

export async function start(): Promise<void> {
  try {
    registerAllTools(server);
  } catch (regErr) {
    logger.fatal(
      { error: regErr instanceof Error ? regErr.message : String(regErr) },
      'Failed to register tools – aborting startup',
    );
    throw regErr;
  }

  transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info(
    {
      agentName: ENV.AZURE_FOUNDRY_AGENT_NAME,
      endpoint: ENV.AZURE_FOUNDRY_ENDPOINT,
      ttlHours: ENV.CONVERSATION_TTL_HOURS,
    },
    'Azure Foundry MCP Server is up and listening',
  );
}

export async function stop(): Promise<void> {
  try {
    logger.info('MCP server shutting down');

    if (transport) {
      await transport.close?.();
      transport = null;
    }
  } catch (err) {
    logger.error(
      { error: err instanceof Error ? err.message : String(err) },
      'Error while shutting down MCP server',
    );
  }
}

process.once('SIGINT', async () => {
  logger.info('Received SIGINT – shutting down');
  await stop();
  process.exit(0);
});

process.once('SIGTERM', async () => {
  logger.info('Received SIGTERM – shutting down');
  await stop();
  process.exit(0);
});
