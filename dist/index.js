import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { verifyAuth0Token } from "./tokenverify";
import { transporter } from "./mail_helper";
const server = new McpServer({
    name: "mail-mcp-server",
    version: "1.0.0",
});
server.registerTool("sendMail", {
    description: "Send email using Auth0 secured MCP",
    inputSchema: {
        token: z.string().describe("Auth0 access token"),
        to: z.string().email(),
        subject: z.string(),
        body: z.string(),
    },
}, async ({ token, to, subject, body }) => {
    // 🔐 Auth0 verification
    await verifyAuth0Token(token);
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
                text: `✅ Mail sent successfully to ${to}`,
            },
        ],
    };
});
server.registerTool("readInbox", {
    description: "Read inbox mails (Auth0 protected)",
    inputSchema: {
        token: z.string().describe("Auth0 access token"),
    },
}, async ({ token }) => {
    await verifyAuth0Token(token);
    // 👉 Real project-la Gmail API / IMAP integrate pannalam
    return {
        content: [
            {
                type: "text",
                text: `
📩 Inbox:
1. From: user1@gmail.com | Subject: Payment Issue
2. From: user2@gmail.com | Subject: Invoice Request
          `,
            },
        ],
    };
});
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Mail MCP Server running via HTTP 🚀");
}
main().catch((err) => {
    console.error("Fatal error:", err);
    process.exit(1);
});
