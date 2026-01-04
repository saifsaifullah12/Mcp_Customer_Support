import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";
import dotenv from "dotenv";

dotenv.config();

const client = jwksClient({
  jwksUri: `https://${process.env.AUTH0_DOMAIN}/.well-known/jwks.json`,
  timeout: 10000,
  cache: true,
  cacheMaxAge: 600000,
});

function getKey(header, callback) {
  console.error(`🔑 Fetching signing key for kid: ${header.kid}`);
  client.getSigningKey(header.kid, function (err, key) {
    if (err) {
      console.error("❌ Failed to get signing key:", err.message);
      return callback(err);
    }
    console.error("✅ Signing key retrieved");
    callback(null, key.getPublicKey());
  });
}

export function verifyAuth0Token(token) {
  console.error("🔍 Starting JWT verification...");
  
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Token verification timed out after 20 seconds"));
    }, 20000);

    jwt.verify(
      token,
      getKey,
      {
        audience: process.env.AUTH0_AUDIENCE,
        issuer: `https://${process.env.AUTH0_DOMAIN}/`,
        algorithms: ["RS256"],
      },
      (err, decoded) => {
        clearTimeout(timeout);
        if (err) {
          console.error("❌ JWT verification failed:", err.message);
          reject(err);
        } else {
          console.error("✅ JWT verified successfully");
          resolve(decoded);
        }
      }
    );
  });
}