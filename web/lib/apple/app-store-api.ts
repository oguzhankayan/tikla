import { SignJWT, importPKCS8 } from "jose";

const APPLE_API_BASE = {
  production: "https://api.storekit.itunes.apple.com",
  sandbox: "https://api.storekit-sandbox.itunes.apple.com",
} as const;

type Environment = "Production" | "Sandbox";

function getConfig() {
  const keyId = process.env.APPLE_KEY_ID;
  const issuerId = process.env.APPLE_ISSUER_ID;
  const privateKey = process.env.APPLE_PRIVATE_KEY;
  const bundleId = process.env.APPLE_BUNDLE_ID;

  if (!keyId || !issuerId || !privateKey || !bundleId) return null;
  return { keyId, issuerId, privateKey, bundleId };
}

async function generateToken(config: NonNullable<ReturnType<typeof getConfig>>): Promise<string> {
  const key = await importPKCS8(config.privateKey, "ES256");

  return new SignJWT({
    iss: config.issuerId,
    aud: "appstoreconnect-v1",
    bid: config.bundleId,
  })
    .setProtectedHeader({ alg: "ES256", kid: config.keyId, typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("20m")
    .sign(key);
}

interface TransactionHistoryResponse {
  signedTransactions: string[];
  hasMore: boolean;
  revision?: string;
}

export async function verifyTransaction(
  originalTransactionId: string,
  environment: string
): Promise<{ valid: boolean; productId?: string; expiresDate?: number }> {
  const config = getConfig();
  if (!config) {
    console.warn(
      "[Apple API] APPLE_KEY_ID, APPLE_ISSUER_ID, APPLE_PRIVATE_KEY, or APPLE_BUNDLE_ID not set. Skipping server-side validation."
    );
    return { valid: true };
  }

  const env: Environment = environment === "Production" ? "Production" : "Sandbox";
  const baseUrl = APPLE_API_BASE[env === "Production" ? "production" : "sandbox"];
  const token = await generateToken(config);

  const res = await fetch(
    `${baseUrl}/inApps/v1/history/${originalTransactionId}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (res.status === 404) return { valid: false };

  if (!res.ok) {
    console.error(`[Apple API] HTTP ${res.status}: ${await res.text()}`);
    return { valid: true };
  }

  const data = (await res.json()) as TransactionHistoryResponse;

  if (!data.signedTransactions || data.signedTransactions.length === 0) {
    return { valid: false };
  }

  // Decode the most recent transaction (last in array)
  const latestJws = data.signedTransactions[data.signedTransactions.length - 1];
  const parts = latestJws.split(".");
  if (parts.length !== 3) return { valid: true };

  const payload = JSON.parse(
    Buffer.from(parts[1], "base64url").toString("utf-8")
  );

  return {
    valid: true,
    productId: payload.productId,
    expiresDate: payload.expiresDate,
  };
}
