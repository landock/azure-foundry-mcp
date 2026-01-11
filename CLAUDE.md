# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an MCP (Model Context Protocol) server that wraps Azure AI Foundry agents, making them callable from Claude Code and other LLM tools. The server exposes Azure Foundry agents as MCP tools with multi-turn conversation support.

## Commands

```bash
bun run start      # Run the MCP server
bun run dev        # Run with watch mode (auto-restart on changes)
bunx @modelcontextprotocol/inspector bun run src/index.ts
```

## Architecture

Single-file TypeScript application (`src/index.ts`) that:
- Connects to Azure AI Foundry using `@azure/ai-agents` and `@azure/identity`
- Exposes the Foundry agent via MCP's stdio transport
- Maintains in-memory conversation state for multi-turn interactions

**Key MCP Tools Exposed:**
- `ask_foundry_agent` - Send messages to the Azure Foundry agent (supports conversation continuity via `conversation_id`)
- `list_conversations` - List active conversations
- `get_conversation_history` - Get full message history
- `clear_conversation` - Clear conversation state

## Configuration

Environment variables (can be set in `.env` or via MCP server config):
- `AZURE_FOUNDRY_ENDPOINT` - Azure AI Foundry project endpoint URL
- `AZURE_FOUNDRY_AGENT_NAME` - Name of the agent to invoke

Authentication uses `DefaultAzureCredential` (supports `az login`, managed identity, or service principal via `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `AZURE_TENANT_ID`).

## MCP Integration

To use with Claude Code, add to `~/.claude.json` or project `.mcp.json`:

```json
{
  "mcpServers": {
    "azure-foundry": {
      "command": "bun",
      "args": ["run", "<path-to-repo>/src/index.ts"],
      "env": {
        "AZURE_FOUNDRY_ENDPOINT": "https://...",
        "AZURE_FOUNDRY_AGENT_NAME": "your-agent"
      }
    }
  }
}
```
