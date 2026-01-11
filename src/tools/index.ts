import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAskFoundryAgent } from './askFoundryAgent.js';
import { registerListConversations } from './listConversations.js';
import { registerClearConversation } from './clearConversation.js';
import { registerGetConversationHistory } from './getConversationHistory.js';

export function registerAllTools(server: McpServer): void {
  registerAskFoundryAgent(server);
  registerListConversations(server);
  registerClearConversation(server);
  registerGetConversationHistory(server);
}
