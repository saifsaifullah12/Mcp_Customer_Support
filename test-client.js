import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import dotenv from "dotenv";

dotenv.config();

async function testSendMail() {
  console.log("🚀 Starting sendMail test...\n");

  const transport = new StdioClientTransport({
    command: "node",
    args: ["index.js"],
  });

  const client = new Client(
    {
      name: "mail-test-client",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  try {
    console.log("📡 Connecting to MCP server...");
    await client.connect(transport);
    console.log("✅ Connected!\n");

    // List available tools
    console.log("📋 Fetching available tools...");
    const toolsList = await client.listTools();
    console.log("Available tools:");
    toolsList.tools.forEach((tool) => {
      console.log(`  - ${tool.name}: ${tool.description}`);
    });
    console.log();

    // Test sendMail
    console.log("📧 Calling sendMail tool...");
    const result = await client.callTool({
      name: "sendMail",
      arguments: {
        to: "saifsaifullah1283@gmail.com",
        subject: "🎉 MCP Server Test - Success!",
        body: "Hello! This email was sent from the working MCP server.\n\nThe integration is now functioning correctly!\n\nBest regards,\nMCP Mail Server",
      },
    });

    console.log("\n✅ SUCCESS! sendMail Result:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    result.content.forEach((item) => {
      console.log(item.text);
    });
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    await client.close();
    console.log("🎉 Test completed successfully!");
    console.log("📬 Check your email at saifsaifullah1283@gmail.com\n");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Test failed:", error.message);
    console.error("Stack:", error.stack);
    process.exit(1);
  }
}

async function testReadInbox() {
  console.log("🚀 Starting readInbox test...\n");

  const transport = new StdioClientTransport({
    command: "node",
    args: ["index.js"],
  });

  const client = new Client(
    {
      name: "mail-test-client",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  try {
    console.log("📡 Connecting to MCP server...");
    await client.connect(transport);
    console.log("✅ Connected!\n");

    // Get token from environment
    const token = process.env.Access_Token?.replace(/^["']|["']$/g, "").trim();

    if (!token) {
      throw new Error("❌ Access_Token not found in .env file");
    }

    console.log("🔐 Using Auth0 token...");
    console.log(`Token preview: ${token.substring(0, 30)}...\n`);

    // Test readInbox
    console.log("📬 Calling readInbox tool...");
    const result = await client.callTool({
      name: "readInbox",
      arguments: {
        token: token,
      },
    });

    console.log("\n✅ SUCCESS! readInbox Result:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    result.content.forEach((item) => {
      console.log(item.text);
    });
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    await client.close();
    console.log("🎉 Test completed successfully!\n");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Test failed:", error.message);
    if (error.message.includes("jwt")) {
      console.error("\n💡 Token issue detected. Common solutions:");
      console.error("  1. Ensure token has no quotes in .env");
      console.error("  2. Get a fresh token from Auth0");
      console.error("  3. Verify AUTH0_DOMAIN and AUTH0_AUDIENCE are correct\n");
    }
    console.error("Stack:", error.stack);
    process.exit(1);
  }
}

async function testBoth() {
  console.log("🚀 Running comprehensive tests...\n");
  console.log("=" .repeat(50));
  console.log("TEST 1: Send Email");
  console.log("=" .repeat(50) + "\n");

  try {
    await testSendMail();
  } catch (error) {
    console.error("Test 1 failed:", error.message);
  }

  // Give a moment between tests
  await new Promise((resolve) => setTimeout(resolve, 2000));

  console.log("\n" + "=".repeat(50));
  console.log("TEST 2: Read Inbox (with Auth)");
  console.log("=".repeat(50) + "\n");

  try {
    await testReadInbox();
  } catch (error) {
    console.error("Test 2 failed:", error.message);
  }
}

// Command line argument handling
const command = process.argv[2];

console.log("╔════════════════════════════════════════════════╗");
console.log("║        MCP Mail Server - Test Suite          ║");
console.log("╚════════════════════════════════════════════════╝\n");

switch (command) {
  case "sendMail":
  case "send":
    testSendMail();
    break;
  case "readInbox":
  case "read":
    testReadInbox();
    break;
  case "both":
  case "all":
    testBoth();
    break;
  default:
    console.log("Usage:");
    console.log("  node test-client.js sendMail   - Test sending email");
    console.log("  node test-client.js readInbox  - Test reading inbox (requires Auth0 token)");
    console.log("  node test-client.js both       - Run both tests\n");
    console.log("Running default test: sendMail\n");
    testSendMail();
}