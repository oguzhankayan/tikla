import { importX509, jwtVerify, decodeProtectedHeader } from "jose";
import { X509Certificate } from "node:crypto";

const APPLE_ROOT_CA_G3_URL =
  "https://www.apple.com/certificateauthority/AppleRootCA-G3.cer";

let cachedRootCert: X509Certificate | null = null;

async function getAppleRootCert(): Promise<X509Certificate> {
  if (cachedRootCert) return cachedRootCert;

  const res = await fetch(APPLE_ROOT_CA_G3_URL);
  if (!res.ok) throw new Error("Failed to fetch Apple Root CA");

  const der = Buffer.from(await res.arrayBuffer());
  const pem =
    "-----BEGIN CERTIFICATE-----\n" +
    der.toString("base64").match(/.{1,64}/g)!.join("\n") +
    "\n-----END CERTIFICATE-----";

  cachedRootCert = new X509Certificate(pem);
  return cachedRootCert;
}

function derToPem(der: string): string {
  return (
    "-----BEGIN CERTIFICATE-----\n" +
    der.match(/.{1,64}/g)!.join("\n") +
    "\n-----END CERTIFICATE-----"
  );
}

interface VerifiedNotification {
  notificationType: string;
  subtype?: string;
  data: {
    signedTransactionInfo: string;
    signedRenewalInfo?: string;
    environment: string;
    appAppleId?: number;
  };
  version: string;
  signedDate: number;
}

interface VerifiedTransactionInfo {
  originalTransactionId: string;
  transactionId: string;
  productId: string;
  purchaseDate: number;
  expiresDate?: number;
  environment: string;
  type: string;
  revocationDate?: number;
}

interface RenewalInfo {
  originalTransactionId: string;
  productId: string;
  autoRenewProductId: string;
  autoRenewStatus: number;
  isInBillingRetryPeriod?: boolean;
  gracePeriodExpiresDate?: number;
  expirationIntent?: number;
}

async function verifyAndDecodeJWS<T>(jws: string): Promise<T> {
  const header = decodeProtectedHeader(jws);
  const x5c = header.x5c;

  if (!x5c || x5c.length < 3) {
    throw new Error("Missing or incomplete x5c certificate chain");
  }

  const rootCa = await getAppleRootCert();

  const certs = x5c.map((c) => new X509Certificate(derToPem(c)));

  // Verify chain: leaf → intermediate → root
  for (let i = 0; i < certs.length - 1; i++) {
    if (!certs[i].verify(certs[i + 1].publicKey)) {
      throw new Error(`Certificate chain verification failed at index ${i}`);
    }
  }

  // Verify the last cert in chain is signed by Apple Root CA
  const lastCert = certs[certs.length - 1];
  if (!lastCert.verify(rootCa.publicKey)) {
    throw new Error("Certificate chain does not root to Apple Root CA G3");
  }

  const leafPem = derToPem(x5c[0]);
  const publicKey = await importX509(leafPem, header.alg as string);
  const { payload } = await jwtVerify(jws, publicKey);

  return payload as T;
}

export async function verifyAppleNotification(signedPayload: string): Promise<{
  notification: VerifiedNotification;
  transactionInfo: VerifiedTransactionInfo;
  renewalInfo: RenewalInfo | null;
}> {
  const notification =
    await verifyAndDecodeJWS<VerifiedNotification>(signedPayload);

  const transactionInfo = await verifyAndDecodeJWS<VerifiedTransactionInfo>(
    notification.data.signedTransactionInfo
  );

  let renewalInfo: RenewalInfo | null = null;
  if (notification.data.signedRenewalInfo) {
    renewalInfo = await verifyAndDecodeJWS<RenewalInfo>(
      notification.data.signedRenewalInfo
    );
  }

  return { notification, transactionInfo, renewalInfo };
}

export type { VerifiedNotification, VerifiedTransactionInfo, RenewalInfo };
