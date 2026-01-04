import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { verifyAuth0Token } from "./tokenverify.js";
import { transporter } from "./mail_helper.js";
import dotenv from "dotenv";
import { readGmailInbox, formatInboxResponse } from "./imap_helper.js";
dotenv.config();

console.error("🔧 Creating MCP Server instance...");

const server = new Server(
  {
    name: "mail-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

console.error("📝 Setting up request handlers...");

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error("📋 Client requested tool list");
  return {
    tools: [
      {
        name: "sendMail",
        description: "Send an email via Gmail SMTP",
        inputSchema: {
          type: "object",
          properties: {
            to: {
              type: "string",
              description: "Recipient email address",
            },
            subject: {
              type: "string",
              description: "Email subject line",
            },
            body: {
              type: "string",
              description: "Email body text",
            },
          },
          required: ["to", "subject", "body"],
        },
      },
      {
        name: "readInbox",
        description: "Read inbox emails (requires Auth0 JWT token)",
        inputSchema: {
          type: "object",
          properties: {
            token: {
              type: "string",
              description: "Auth0 JWT access token for authentication",
            },
            maxEmails: {
              type: "number",
              description: "Maximum number of emails to fetch (default: 50)",
              default: 50,
            },
          },
          required: ["token"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  console.error("🎯 Tool call received:", request.params.name);
  console.error("📦 Arguments:", JSON.stringify(request.params.arguments, null, 2));

  const { name, arguments: args } = request.params;

  try {
    if (name === "sendMail") {
      const { to, subject, body } = args;

      console.error(`📧 Sending email to: ${to}`);
      console.error(`📝 Subject: ${subject}`);

      await transporter.sendMail({
        from: process.env.MAIL_USER,
        to,
        subject,
        text: body,
      });

      console.error("✅ Email sent successfully!");

      return {
        content: [
          {
            type: "text",
            text: `✅ Email sent successfully!\n\nTo: ${to}\nSubject: ${subject}\n\nThe email has been delivered.`,
          },
        ],
      };
    }

    if (name === "readInbox") {
      const { token, maxEmails = 50 } = args; // Default to 50 emails

      console.error("🔐 Verifying Auth0 token...");
      const decoded = await verifyAuth0Token(token);
      console.error("✅ Token verified successfully");
      console.error("👤 User:", decoded.sub);

      // Read actual Gmail inbox with specified limit
      console.error(`📬 Fetching last ${maxEmails} emails...`);
      const emails = await readGmailInbox(maxEmails);
      const inboxData = formatInboxResponse(emails, decoded.sub);

      return {
        content: [
          {
            type: "text",
            text: inboxData,
          },
        ],
      };
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (error) {
    console.error("❌ Error executing tool:", error.message);
    return {
      content: [
        {
          type: "text",
          text: `❌ Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

console.error("✅ Request handlers configured");

async function main() {
  console.error("🚀 Starting MCP server...");
  const transport = new StdioServerTransport();
  console.error("📡 Connecting server to transport...");
  await server.connect(transport);
  console.error("✅ Mail MCP Server is running and ready to accept requests!");
}

main().catch((error) => {
  console.error("❌ Server failed to start:", error);
  console.error(error.stack);
  process.exit(1);
});