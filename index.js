import http from "http";
import dotenv from "dotenv";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

import { verifyAuth0Token } from "./tokenverify.js";
import { transporter } from "./mail_helper.js";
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

/* =========================
   📋 LIST TOOLS
========================= */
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
            to: { type: "string" },
            subject: { type: "string" },
            body: { type: "string" },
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
            token: { type: "string" },
            maxEmails: { type: "number", default: 50 },
          },
          required: ["token"],
        },
      },
    ],
  };
});

/* =========================
   🎯 TOOL EXECUTION
========================= */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  console.error("🎯 Tool call received:", request.params.name);
  console.error(
    "📦 Arguments:",
    JSON.stringify(request.params.arguments, null, 2)
  );

  const { name, arguments: args } = request.params;

  try {
    if (name === "sendMail") {
      const { to, subject, body } = args;

      await transporter.sendMail({
        from: process.env.MAIL_USER,
        to,
        subject,
        text: body,
      });

      return {
        content: [
          {
            type: "text",
            text: `✅ Email sent successfully!\nTo: ${to}\nSubject: ${subject}`,
          },
        ],
      };
    }

    if (name === "readInbox") {
      const { token, maxEmails = 50 } = args;

      const decoded = await verifyAuth0Token(token);

      const emails = await readGmailInbox(maxEmails);
      const inboxData = formatInboxResponse(emails, decoded.sub);

      return {
        content: [{ type: "text", text: inboxData }],
      };
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (error) {
    console.error("❌ Tool error:", error.message);
    return {
      content: [{ type: "text", text: `❌ Error: ${error.message}` }],
      isError: true,
    };
  }
});

console.error("✅ Request handlers configured");

/* =========================
   🌐 HTTP SERVER (RENDER)
========================= */
const httpServer = http.createServer(async (req, res) => {
  // ✅ MCP endpoint
  if (req.url === "/mcp") {
    console.error("🔌 MCP connection request received");
    try {
      const transport = new StreamableHTTPServerTransport(req, res);
      await server.connect(transport);
      console.error("✅ MCP connection established");
    } catch (error) {
      console.error("❌ MCP connection error:", error.message);
    }
    return;
  }

  // ✅ Health check for Render
  if (req.url === "/" || req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      status: "ok",
      service: "MCP Mail Server",
      version: "1.0.0",
      endpoints: {
        mcp: "/mcp",
        health: "/health"
      }
    }));
    return;
  }

  // ✅ 404 for unknown routes
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

const PORT = process.env.PORT || 3333;

httpServer.listen(PORT, () => {
  console.error(`🚀 MCP HTTP Server running on port ${PORT}`);
  console.error(`📡 MCP endpoint: http://localhost:${PORT}/mcp`);
  console.error(`💚 Health check: http://localhost:${PORT}/health`);
});