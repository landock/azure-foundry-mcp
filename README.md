# Azure AI Foundry MCP Server

An MCP (Model Context Protocol) server that wraps Azure AI Foundry agents, making them callable from Claude Code and other LLM tools.

## Setup

### 1. Install dependencies

```bash
cd azure-foundry-mcp
npm install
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

## Configure Claude Code

Add to your `~/.claude.json` or project `.mcp.json`:

```json
{
  "mcpServers": {
    "azure-foundry": {
      "command": "npx",
      "args": ["tsx", "/Users/michael.easley/Repos/azure-foundry-mcp/src/index.ts"],
      "env": {
        "AZURE_FOUNDRY_ENDPOINT": "https://mikeeasley-1469-resource.services.ai.azure.com/api/projects/mikeeasley-1469",
        "AZURE_FOUNDRY_AGENT_NAME": "oz120"
      }
    }
  }
}
```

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
npm run inspector
```

### Manually

```bash
npm start
```

Then restart Claude Code and check available tools with `/mcp`.

## Multi-turn Conversations

The first call to `ask_foundry_agent` returns a `conversation_id`. Pass this ID in subsequent calls to maintain context:

```
1st call: { "message": "Hello, what can you help with?" }
   Returns: { "response": "...", "conversation_id": "abc-123" }

2nd call: { "message": "Tell me more about that", "conversation_id": "abc-123" }
   Returns: { "response": "...", "conversation_id": "abc-123" }
```
