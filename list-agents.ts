import { AgentsClient } from "@azure/ai-agents";
import { DefaultAzureCredential } from "@azure/identity";

const AZURE_FOUNDRY_ENDPOINT =
  process.env.AZURE_FOUNDRY_ENDPOINT ??
  "https://mikeeasley-1469-resource.services.ai.azure.com/api/projects/mikeeasley-1469";

async function listAgents() {
  const credential = new DefaultAzureCredential();
  const agentsClient = new AgentsClient(AZURE_FOUNDRY_ENDPOINT, credential);

  console.log(`Listing agents in project: ${AZURE_FOUNDRY_ENDPOINT}\n`);

  const agents = agentsClient.listAgents();
  let count = 0;

  for await (const agent of agents) {
    count++;
    console.log(`Agent ${count}:`);
    console.log(`  Name: ${agent.name}`);
    console.log(`  ID: ${agent.id}`);
    console.log(`  Model: ${agent.model}`);
    console.log(`  Description: ${agent.instructions?.substring(0, 100)}...`);
    console.log("");
  }

  if (count === 0) {
    console.log("No agents found in this project.");
  } else {
    console.log(`Total agents found: ${count}`);
  }
}

listAgents().catch((error) => {
  console.error("Error listing agents:", error.message);
  process.exit(1);
});
