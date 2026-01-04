import { verifyAuth0Token } from "./tokenverify.js";
import dotenv from "dotenv";

dotenv.config();

async function testToken() {
  try {
    console.log("🧪 Testing Auth0 token verification...");
    
    // Get token and remove any quotes
    const rawToken = process.env.Access_Token;
    const token = rawToken?.replace(/^["']|["']$/g, '').trim();
    
    if (!token) {
      throw new Error("Access_Token not found in .env file");
    }
    
    console.log("📝 Token info:");
    console.log(`  - First 30 chars: ${token.substring(0, 30)}...`);
    console.log(`  - Length: ${token.length} characters`);
    console.log(`  - Has quotes: ${rawToken !== token ? "Yes (removed)" : "No"}`);
    
    console.log("\n🔐 Verifying token...");
    const decoded = await verifyAuth0Token(token);
    
    console.log("\n✅ Token is valid!");
    console.log("📋 Decoded payload:");
    console.log(JSON.stringify(decoded, null, 2));
    
    console.log("\n👤 User info:");
    console.log(`  - Subject: ${decoded.sub}`);
    console.log(`  - Audience: ${decoded.aud}`);
    console.log(`  - Issuer: ${decoded.iss}`);
    console.log(`  - Issued at: ${new Date(decoded.iat * 1000).toLocaleString()}`);
    console.log(`  - Expires at: ${new Date(decoded.exp * 1000).toLocaleString()}`);
    
  } catch (error) {
    console.error("\n❌ Token verification failed:", error.message);
    
    if (error.message.includes("invalid token")) {
      console.error("\n💡 Common causes:");
      console.error("  1. Token has quotes around it in .env file");
      console.error("  2. Token is expired");
      console.error("  3. Token is malformed or incomplete");
      console.error("  4. Wrong AUTH0_DOMAIN or AUTH0_AUDIENCE");
      console.error("\n🔧 Check your .env file:");
      console.error("  - Remove quotes: Access_Token=eyJ... (not \"eyJ...\")");
      console.error("  - Get fresh token from Auth0 dashboard");
    }
    
    console.error("\nFull error:", error);
  }
}

testToken();