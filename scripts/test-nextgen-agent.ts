import { AgentsClient } from "@azure/ai-agents";
import { DefaultAzureCredential } from "@azure/identity";

const AZURE_FOUNDRY_ENDPOINT =
  process.env.AZURE_FOUNDRY_ENDPOINT ??
  "https://mikeeasley-1469-resource.services.ai.azure.com/api/projects/mikeeasley-1469";

async function testNextgenAgent() {
  const credential = new DefaultAzureCredential();
  const agentsClient = new AgentsClient(AZURE_FOUNDRY_ENDPOINT, credential);

  console.log(`Testing nextgen agent in project: ${AZURE_FOUNDRY_ENDPOINT}\n`);

  try {
    // Find the agent
    console.log("1. Looking up agent 'assistant'...");
    let agentId: string | null = null;
    for await (const agent of agentsClient.listAgents()) {
      if (agent.name === "assistant") {
        agentId = agent.id;
        console.log(`   ✓ Found agent: ${agent.id}\n`);
        break;
      }
    }

    if (!agentId) {
      console.error("   ✗ Agent 'assistant' not found!");
      process.exit(1);
    }

    // Create a thread
    console.log("2. Creating conversation thread...");
    const thread = await agentsClient.threads.create();
    console.log(`   ✓ Thread created: ${thread.id}\n`);

    // Send a message
    console.log("3. Sending test message...");
    const testMessage = "Hello! Can you tell me what 2+2 equals?";
    await agentsClient.messages.create(thread.id, "user", testMessage);
    console.log(`   ✓ Message sent\n`);

    // Run the agent
    console.log("4. Running agent...");
    const run = await agentsClient.runs.createAndPoll(thread.id, agentId, {
      pollingOptions: { intervalInMs: 1000 },
    });
    console.log(`   ✓ Run completed with status: ${run.status}\n`);

    if (run.status !== "completed") {
      console.error(`   ✗ Run failed with status: ${run.status}`);
      if (run.lastError) {
        console.error(`   Error: ${JSON.stringify(run.lastError, null, 2)}`);
      }
      process.exit(1);
    }

    // Get the response
    console.log("5. Fetching agent response...");
    for await (const msg of agentsClient.messages.list(thread.id, {
      order: "desc",
      limit: 10,
    })) {
      if (msg.role === "assistant") {
        const textPart = msg.content.find((c) => c.type === "text");
        if (textPart && "text" in textPart) {
          const reply = textPart.text.value as string;
          console.log(`   ✓ Agent replied:\n`);
          console.log(`   "${reply}"\n`);
          console.log("✅ SUCCESS! NextGen agent is working correctly!");
          return;
        }
      }
    }

    console.error("   ✗ No assistant message found");
    process.exit(1);
  } catch (error) {
    console.error("\n❌ ERROR:", error instanceof Error ? error.message : String(error));
    if (error instanceof Error && error.stack) {
      console.error("\nStack trace:");
      console.error(error.stack);
    }
    process.exit(1);
  }
}

testNextgenAgent();
