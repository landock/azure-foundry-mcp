# Azure AI Foundry MCP Server

An MCP (Model Context Protocol) server that wraps Azure AI Foundry agents, making them callable from Claude Code and other LLM tools.

**✨ Now supports Azure AI Foundry NextGen agents!** This server uses the latest beta SDKs (`@azure/ai-agents@1.2.0-beta.2` and `@azure/ai-projects@2.0.0-beta.3`) to work with both classic and nextgen Azure AI Foundry agents.

## Setup

### 1. Install dependencies

```bash
cd azure-foundry-mcp
bun install
# or: npm install
```

### 2. Azure Authentication

Login to Azure CLI:

```bash
az login
```

Or set environment variables for service principal authentication:
- `AZURE_CLIENT_ID`
- `AZURE_CLIENT_SECRET`
- `AZURE_TENANT_ID`

### 3. Configure environment

Copy `.env.example` to `.env` and update:

```bash
AZURE_FOUNDRY_ENDPOINT=https://your-resource.services.ai.azure.com/api/projects/your-project
AZURE_FOUNDRY_AGENT_NAME=your-agent-name
```

**Finding your endpoint:**
- Go to [Azure AI Foundry](https://ai.azure.com)
- Navigate to your project
- For NextGen agents: The endpoint format is `https://{resource}.services.ai.azure.com/api/projects/{project-name}`
- Your agent name is shown in the Agents section of the portal

## Configure Claude Code

Add to your `~/.claude.json` or project `.mcp.json`:

```json
{
  "mcpServers": {
    "azure-foundry": {
      "command": "bun",
      "args": ["run", "/path/to/azure-foundry-mcp/src/index.ts"],
      "env": {
        "AZURE_FOUNDRY_ENDPOINT": "https://your-resource.services.ai.azure.com/api/projects/your-project",
        "AZURE_FOUNDRY_AGENT_NAME": "your-agent-name"
      }
    }
  }
}
```

> **Note:** You can also use `"command": "npx"` with `"args": ["tsx", "/path/to/src/index.ts"]` if you prefer npm/npx.

## Available Tools

### `ask_foundry_agent`
Send a message to the Azure Foundry agent.

**Parameters:**
- `message` (string, required): The message to send
- `conversation_id` (string, optional): ID to continue an existing conversation

**Returns:** Response text and conversation_id for multi-turn conversations.

### `list_conversations`
List all active conversation IDs with metadata.

### `get_conversation_history`
Get the full message history of a conversation.

**Parameters:**
- `conversation_id` (string, required): The conversation ID

### `clear_conversation`
Clear a specific conversation's history.

**Parameters:**
- `conversation_id` (string, required): The conversation ID to clear

## Testing

### With MCP Inspector

```bash
bun run inspector
# or: npm run inspector
```

### Manually

```bash
bun run start
# or: npm start
```

Then restart Claude Code and check available tools with `/mcp`.

### Test NextGen Agent Connection

```bash
bun run scripts/test-nextgen-agent.ts
```

This will verify that your server can successfully communicate with your Azure AI Foundry agent.

## Multi-turn Conversations

The first call to `ask_foundry_agent` returns a `conversation_id`. Pass this ID in subsequent calls to maintain context:

```
1st call: { "message": "Hello, what can you help with?" }
   Returns: { "response": "...", "conversation_id": "abc-123" }

2nd call: { "message": "Tell me more about that", "conversation_id": "abc-123" }
   Returns: { "response": "...", "conversation_id": "abc-123" }
```
