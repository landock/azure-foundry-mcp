import { AIProjectClient } from "@azure/ai-projects";
import { DefaultAzureCredential } from "@azure/identity";

const AZURE_FOUNDRY_ENDPOINT =
  process.env.AZURE_FOUNDRY_ENDPOINT ??
  "https://mikeeasley-1469-resource.services.ai.azure.com/api/projects/mikeeasley-1469";

const AGENT_NAME = process.env.AGENT_NAME ?? "assistant";
const MODEL = process.env.MODEL ?? "gpt-oss-120b";

async function createAgent() {
  const credential = new DefaultAzureCredential();

  // Create AI Project client
  const projectClient = new AIProjectClient(
    AZURE_FOUNDRY_ENDPOINT,
    credential
  );

  const agentsClient = projectClient.agents;

  console.log(`Creating agent in project: ${AZURE_FOUNDRY_ENDPOINT}`);
  console.log(`Agent Name: ${AGENT_NAME}`);
  console.log(`Model: ${MODEL}\n`);

  try {
    const agent = await agentsClient.createAgent(MODEL, {
      name: AGENT_NAME,
      instructions: "You are a helpful assistant that can answer questions and help with various tasks.",
      description: "General purpose assistant agent created via MCP server",
    });

    console.log("✓ Agent created successfully!\n");
    console.log(`Agent Details:`);
    console.log(`  Name: ${agent.name}`);
    console.log(`  ID: ${agent.id}`);
    console.log(`  Model: ${agent.model}`);
    console.log(`  Instructions: ${agent.instructions}`);
    console.log("\nYou can now update your ~/.claude.json with:");
    console.log(`  "AZURE_FOUNDRY_AGENT_NAME": "${agent.name}"`);
  } catch (error: any) {
    console.error("Error creating agent:", error.message);
    if (error.response) {
      console.error("Response details:", JSON.stringify(error.response, null, 2));
    }
    if (error.body) {
      console.error("Error body:", JSON.stringify(error.body, null, 2));
    }
    process.exit(1);
  }
}

createAgent();
