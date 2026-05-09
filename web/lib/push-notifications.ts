import http2 from "http2";
import crypto from "crypto";
import { db } from "@/lib/db";
import { deviceTokens, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// APNs configuration from environment
const APNS_KEY_ID = process.env.APNS_KEY_ID;
const APNS_TEAM_ID = process.env.APNS_TEAM_ID;
const APNS_KEY = process.env.APNS_KEY; // .p8 key content (base64 encoded)
const APNS_BUNDLE_ID = process.env.APNS_BUNDLE_ID || "com.tikla.app";
const APNS_ENVIRONMENT = process.env.APNS_ENVIRONMENT || "production";

const APNS_HOST =
  APNS_ENVIRONMENT === "production"
    ? "api.push.apple.com"
    : "api.sandbox.push.apple.com";

function isConfigured(): boolean {
  return !!(APNS_KEY_ID && APNS_TEAM_ID && APNS_KEY);
}

// JWT token cache (valid for ~50 minutes, APNs allows up to 1 hour)
let cachedToken: { token: string; expiresAt: number } | null = null;

function generateJWT(): string {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const key = Buffer.from(APNS_KEY!, "base64").toString("utf8");
  const now = Math.floor(Date.now() / 1000);

  const header = Buffer.from(
    JSON.stringify({ alg: "ES256", kid: APNS_KEY_ID, typ: "JWT" })
  )
    .toString("base64url");

  const payload = Buffer.from(
    JSON.stringify({ iss: APNS_TEAM_ID, iat: now })
  )
    .toString("base64url");

  const signingInput = `${header}.${payload}`;
  const sign = crypto.createSign("SHA256");
  sign.update(signingInput);
  const derSignature = sign.sign(key);

  // Convert DER signature to raw r||s format (64 bytes) for ES256
  const rawSig = derToRaw(derSignature);
  const signature = rawSig.toString("base64url");

  const token = `${signingInput}.${signature}`;
  cachedToken = { token, expiresAt: Date.now() + 50 * 60 * 1000 };
  return token;
}

function derToRaw(der: Buffer): Buffer {
  // DER: 0x30 [total-len] 0x02 [r-len] [r] 0x02 [s-len] [s]
  let offset = 2; // skip 0x30 + total length
  if (der[1]! > 0x80) offset += der[1]! - 0x80;

  // r
  offset++; // skip 0x02
  const rLen = der[offset]!;
  offset++;
  let r = der.subarray(offset, offset + rLen);
  offset += rLen;

  // s
  offset++; // skip 0x02
  const sLen = der[offset]!;
  offset++;
  let s = der.subarray(offset, offset + sLen);

  // Pad or trim to 32 bytes each
  if (r.length > 32) r = r.subarray(r.length - 32);
  if (s.length > 32) s = s.subarray(s.length - 32);

  const raw = Buffer.alloc(64);
  r.copy(raw, 32 - r.length);
  s.copy(raw, 64 - s.length);
  return raw;
}

interface PushPayload {
  title: string;
  body: string;
  url?: string;
  badge?: number;
}

async function sendToDevice(
  token: string,
  payload: PushPayload
): Promise<boolean> {
  const jwt = generateJWT();

  const apnsPayload = JSON.stringify({
    aps: {
      alert: { title: payload.title, body: payload.body },
      sound: "default",
      ...(payload.badge !== undefined && { badge: payload.badge }),
    },
    ...(payload.url && { url: payload.url }),
  });

  return new Promise((resolve) => {
    const client = http2.connect(`https://${APNS_HOST}`);
    client.on("error", () => {
      client.close();
      resolve(false);
    });

    const req = client.request({
      ":method": "POST",
      ":path": `/3/device/${token}`,
      authorization: `bearer ${jwt}`,
      "apns-topic": APNS_BUNDLE_ID,
      "apns-push-type": "alert",
      "apns-priority": "10",
      "content-type": "application/json",
    });

    let status = 0;
    req.on("response", (headers) => {
      status = Number(headers[":status"]);
    });

    req.on("end", () => {
      client.close();
      resolve(status === 200);
    });

    req.on("error", () => {
      client.close();
      resolve(false);
    });

    req.end(apnsPayload);
  });
}

/**
 * Send a push notification to all devices of a user.
 * Silently skips if APNs is not configured.
 */
export async function sendPushToUser(
  userId: string,
  payload: PushPayload
): Promise<void> {
  if (!isConfigured()) return;

  try {
    const tokens = await db
      .select({ token: deviceTokens.token })
      .from(deviceTokens)
      .where(eq(deviceTokens.userId, userId));

    if (tokens.length === 0) return;

    await Promise.allSettled(
      tokens.map((t) => sendToDevice(t.token, payload))
    );
  } catch (error) {
    console.error("[push] Failed to send to user:", userId, error);
  }
}

/**
 * Send a push notification to a user looked up by their internal user ID.
 * Convenience wrapper for event handlers that already have the userId.
 */
export async function sendPush(
  userId: string,
  title: string,
  body: string,
  url?: string
): Promise<void> {
  await sendPushToUser(userId, { title, body, url });
}
