import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import crypto from "crypto";

const ADMIN_CLERK_IDS = new Set(
  (process.env.ADMIN_CLERK_IDS || "").split(",").filter(Boolean)
);

/* eslint-disable @typescript-eslint/no-explicit-any */

function generateAuth(apiKey: string, secretKey: string, uriPath: string, body: string): Record<string, string> {
  const randomKey = Date.now().toString() + crypto.randomBytes(4).toString("hex");
  const payload = randomKey + uriPath + body;
  const signature = crypto.createHmac("sha256", secretKey).update(payload).digest("hex");
  const authString = `apiKey:${apiKey}&randomKey:${randomKey}&signature:${signature}`;
  const base64Encoded = Buffer.from(authString).toString("base64");
  return {
    Authorization: `IYZWSv2 ${base64Encoded}`,
    "x-iyzi-rnd": randomKey,
    "Content-Type": "application/json",
  };
}

async function iyzicoPost(baseUrl: string, apiKey: string, secretKey: string, path: string, body: Record<string, any>) {
  const bodyStr = JSON.stringify(body);
  const res = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: generateAuth(apiKey, secretKey, path, bodyStr),
    body: bodyStr,
  });
  const text = await res.text();
  try {
    return { status: res.status, data: JSON.parse(text) };
  } catch {
    return { status: res.status, data: null, rawText: text };
  }
}

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId || !ADMIN_CLERK_IDS.has(userId)) {
      return NextResponse.json(
        { error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene.", userId: userId ? "present" : "missing", adminCount: ADMIN_CLERK_IDS.size },
        { status: 401 }
      );
    }

    const apiKey = process.env.IYZICO_API_KEY || "";
    const secretKey = process.env.IYZICO_SECRET_KEY || "";
    const baseUrl = process.env.IYZICO_BASE_URL || "https://api.iyzipay.com";

    if (!apiKey || !secretKey) {
      console.error("[setup-plans] Missing iyzico API keys", {
        IYZICO_API_KEY: apiKey ? "set" : "MISSING",
        IYZICO_SECRET_KEY: secretKey ? "set" : "MISSING",
      });
      return NextResponse.json({
        error: "iyzico API anahtarları yapılandırılmamış.",
      }, { status: 500 });
    }

    // Step 1: Create product — raw call
    const productRaw = await iyzicoPost(baseUrl, apiKey, secretKey, "/v2/subscription/products", {
      name: "Lynk Premium",
      description: "Lynk Pro ve Business abonelik planlari",
      locale: "tr",
      conversationId: "lynk-setup",
    });

    // Find referenceCode anywhere in the response
    const productRef =
      productRaw.data?.data?.referenceCode ??
      productRaw.data?.referenceCode ??
      null;

    if (!productRef) {
      return NextResponse.json({
        error: "Product: referenceCode not found",
        iyzicoResponse: productRaw,
      }, { status: 500 });
    }

    // Step 2: Create 4 pricing plans
    const plans = [
      { key: "IYZICO_PRO_MONTHLY_PLAN_REF", name: "Pro Aylik", price: 79.0, interval: "MONTHLY", trialPeriodDays: 14 },
      { key: "IYZICO_PRO_YEARLY_PLAN_REF", name: "Pro Yillik", price: 756.0, interval: "YEARLY", trialPeriodDays: 14 },
      { key: "IYZICO_BUSINESS_MONTHLY_PLAN_REF", name: "Business Aylik", price: 199.0, interval: "MONTHLY" },
      { key: "IYZICO_BUSINESS_YEARLY_PLAN_REF", name: "Business Yillik", price: 1908.0, interval: "YEARLY" },
    ];

    const envLines: string[] = [];
    const results: Record<string, any> = { baseUrl, productReferenceCode: productRef };

    for (const plan of plans) {
      const planBody: Record<string, any> = {
        name: plan.name,
        price: plan.price,
        currencyCode: "TRY",
        paymentInterval: plan.interval,
        paymentIntervalCount: 1,
        planPaymentType: "RECURRING",
        locale: "tr",
        conversationId: `lynk-${plan.key}`,
      };
      if ("trialPeriodDays" in plan && plan.trialPeriodDays) {
        planBody.trialPeriodDays = plan.trialPeriodDays;
      }
      const planRaw = await iyzicoPost(baseUrl, apiKey, secretKey, `/v2/subscription/products/${productRef}/pricing-plans`, planBody);

      const planRef =
        planRaw.data?.data?.referenceCode ??
        planRaw.data?.referenceCode ??
        null;

      if (!planRef) {
        results[plan.key] = { error: "No referenceCode", iyzicoResponse: planRaw };
        continue;
      }

      results[plan.key] = planRef;
      envLines.push(`${plan.key}=${planRef}`);
    }

    return NextResponse.json({
      success: envLines.length === 4,
      results,
      envVars: envLines.join("\n"),
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        error: "Plan oluşturulurken bir sorun oluştu.",
        detail: err?.message || String(err),
        cause: err?.cause?.message || err?.cause?.code || null,
      },
      { status: 500 }
    );
  }
}
