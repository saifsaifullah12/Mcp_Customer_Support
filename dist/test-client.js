import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
async function test() {
    const transport = new StdioClientTransport({
        command: "node",
        args: ["index.js"],
    });
    const client = new Client({
        name: "mail-test-client",
        version: "1.0.0",
    });
    await client.connect(transport);
    // 🔐 Auth0 token (temporary test)
    const TOKEN = process.env.Access_Token;
    // 📤 Test sendMail
    const result = await client.callTool("sendMail", {
        token: TOKEN,
        token_type: "Bearer",
        to: "saifsaifullah1283@gmail.com",
        subject: "MCP Test Mail",
        body: "Hello from MCP STDIO server",
    });
    console.log(result);
}
test();
