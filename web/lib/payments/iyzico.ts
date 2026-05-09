import crypto from "crypto";

const IYZICO_BASE_URL = process.env.IYZICO_BASE_URL || "https://api.iyzipay.com";
const IYZICO_API_KEY = process.env.IYZICO_API_KEY || "";
const IYZICO_SECRET_KEY = process.env.IYZICO_SECRET_KEY || "";

// ─── Auth ───

/**
 * Generates iyzico IYZWSv2 authorization headers.
 * See: https://docs.iyzico.com/en/getting-started/preliminaries/authentication/hmacsha256-auth
 *
 * 1. payload = randomKey + uriPath + requestBody
 * 2. signature = HMAC-SHA256(payload, secretKey) → hex
 * 3. authString = "apiKey:{apiKey}&randomKey:{randomKey}&signature:{signature}"
 * 4. header = "IYZWSv2 " + base64(authString)
 */
function generateAuthHeaders(uriPath: string, requestBody: string): Record<string, string> {
  const randomKey = Date.now().toString() + crypto.randomBytes(4).toString("hex");
  const payload = randomKey + uriPath + requestBody;
  const signature = crypto
    .createHmac("sha256", IYZICO_SECRET_KEY)
    .update(payload)
    .digest("hex");
  const authString = `apiKey:${IYZICO_API_KEY}&randomKey:${randomKey}&signature:${signature}`;
  const base64Encoded = Buffer.from(authString).toString("base64");
  return {
    Authorization: `IYZWSv2 ${base64Encoded}`,
    "x-iyzi-rnd": randomKey,
    "Content-Type": "application/json",
  };
}

/**
 * Verifies iyzico subscription webhook signature (X-IYZ-SIGNATURE-V3).
 * HMAC-SHA256 of: merchantId + secretKey + eventType + subscriptionReferenceCode + orderReferenceCode + customerReferenceCode
 */
export function verifySubscriptionWebhookSignature(
  signature: string | null,
  params: {
    iyziEventType: string;
    subscriptionReferenceCode: string;
    orderReferenceCode: string;
    customerReferenceCode: string;
  }
): boolean {
  if (!signature || !IYZICO_API_KEY || !IYZICO_SECRET_KEY) return false;
  try {
    const payload =
      IYZICO_API_KEY +
      IYZICO_SECRET_KEY +
      params.iyziEventType +
      params.subscriptionReferenceCode +
      params.orderReferenceCode +
      params.customerReferenceCode;
    const hmac = crypto.createHmac("sha256", IYZICO_SECRET_KEY);
    hmac.update(payload);
    const expected = hmac.digest("hex");
    return crypto.timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(signature)
    );
  } catch {
    return false;
  }
}

// ─── Helper ───

async function iyzicoRequest<T>(
  path: string,
  method: "GET" | "POST" | "DELETE" = "POST",
  body?: Record<string, unknown>
): Promise<{ success: boolean; data?: T; error?: string }> {
  if (!IYZICO_API_KEY || !IYZICO_SECRET_KEY) {
    return { success: false, error: "API keys not configured" };
  }

  const bodyStr = body ? JSON.stringify(body) : "";

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const headers = generateAuthHeaders(path, bodyStr);

    const response = await fetch(`${IYZICO_BASE_URL}${path}`, {
      method,
      headers,
      ...(method !== "GET" && bodyStr ? { body: bodyStr } : {}),
      signal: controller.signal,
    });

    clearTimeout(timeout);
    const data = await response.json();

    if (data.status === "failure") {
      console.error(`[iyzico] ${path} error:`, {
        errorCode: data.errorCode,
        errorMessage: data.errorMessage,
      });
      return { success: false, error: data.errorMessage || "iyzico error" };
    }

    // iyzico wraps subscription responses in { status, data: { ... } }
    // Unwrap so callers get the inner data directly
    return { success: true, data: data.data ?? data };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error("[iyzico] Request timeout (15s)");
      return { success: false, error: "Request timeout" };
    }
    console.error("[iyzico] Request failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "Request failed" };
  }
}

// ─── Subscription Product ───

export interface IyzicoProduct {
  referenceCode: string;
  name: string;
  description?: string;
  status: string;
  pricingPlans?: IyzicoPricingPlan[];
}

export async function createSubscriptionProduct(params: {
  name: string;
  description?: string;
  locale?: string;
  conversationId?: string;
}) {
  return iyzicoRequest<{ data: IyzicoProduct }>(
    "/v2/subscription/products",
    "POST",
    { ...params, locale: params.locale || "tr" }
  );
}

// ─── Pricing Plans ───

export interface IyzicoPricingPlan {
  referenceCode: string;
  name: string;
  price: number;
  currencyCode: string;
  paymentInterval: string;
  paymentIntervalCount: number;
  trialPeriodDays?: number;
  recurrenceCount?: number;
  status: string;
}

export async function createPricingPlan(params: {
  productReferenceCode: string;
  name: string;
  price: string;
  currencyCode: string;
  paymentInterval: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";
  paymentIntervalCount?: number;
  trialPeriodDays?: number;
  recurrenceCount?: number;
  locale?: string;
  conversationId?: string;
}) {
  const { productReferenceCode, ...rest } = params;
  return iyzicoRequest<{ data: IyzicoPricingPlan }>(
    `/v2/subscription/products/${productReferenceCode}/pricing-plans`,
    "POST",
    { ...rest, planPaymentType: "RECURRING", locale: rest.locale || "tr" }
  );
}

// ─── Subscription Checkout Form ───

export interface SubscriptionCheckoutResult {
  token: string;
  checkoutFormContent: string;
  status: string;
}

export async function initializeSubscriptionCheckoutForm(params: {
  pricingPlanReferenceCode: string;
  subscriptionInitialStatus: "ACTIVE" | "PENDING";
  callbackUrl: string;
  conversationId?: string;
  locale?: string;
  customer: {
    name: string;
    surname: string;
    email: string;
    gsmNumber: string;
    identityNumber: string;
    billingAddress: {
      contactName: string;
      city: string;
      country: string;
      address: string;
      zipCode?: string;
    };
    shippingAddress: {
      contactName: string;
      city: string;
      country: string;
      address: string;
      zipCode?: string;
    };
  };
}): Promise<{ checkoutFormContent: string; token: string; error?: string } | null> {
  const result = await iyzicoRequest<SubscriptionCheckoutResult>(
    "/v2/subscription/checkoutform/initialize",
    "POST",
    { ...params, locale: params.locale || "tr" }
  );

  if (!result.success || !result.data) {
    return { checkoutFormContent: "", token: "", error: result.error || "iyzico form oluşturulamadı" };
  }

  return {
    checkoutFormContent: result.data.checkoutFormContent,
    token: result.data.token,
  };
}

export async function retrieveSubscriptionCheckoutResult(token: string) {
  return iyzicoRequest<{
    referenceCode: string;
    parentReferenceCode: string;
    pricingPlanReferenceCode: string;
    customerReferenceCode: string;
    subscriptionStatus: string;
    trialDays: number;
    trialStartDate: number;
    trialEndDate: number;
    startDate: number;
    endDate: number;
    createdDate: string;
    conversationId?: string;
  }>(
    `/v2/subscription/checkoutform/${token}`,
    "GET"
  );
}

// ─── Subscription Management ───

export interface IyzicoSubscriptionDetail {
  referenceCode: string;
  parentReferenceCode: string;
  customerReferenceCode: string;
  pricingPlanReferenceCode: string;
  subscriptionStatus: string;
  trialDays: number;
  trialStartDate: number;
  trialEndDate: number;
  startDate: number;
  endDate: number;
  createdDate: string;
  orders?: Array<{
    orderReferenceCode: string;
    orderStatus: string;
    price: number;
    startDate: number;
    endDate: number;
  }>;
}

export async function getSubscription(subscriptionReferenceCode: string) {
  return iyzicoRequest<IyzicoSubscriptionDetail>(
    `/v2/subscription/subscriptions/${subscriptionReferenceCode}`,
    "GET"
  );
}

export async function cancelSubscription(subscriptionReferenceCode: string) {
  return iyzicoRequest(
    `/v2/subscription/subscriptions/${subscriptionReferenceCode}/cancel`,
    "POST",
    {}
  );
}

export async function activateSubscription(subscriptionReferenceCode: string) {
  return iyzicoRequest(
    `/v2/subscription/subscriptions/${subscriptionReferenceCode}/activate`,
    "POST",
    {}
  );
}

export async function upgradeSubscription(params: {
  subscriptionReferenceCode: string;
  newPricingPlanReferenceCode: string;
  upgradePeriod: "NOW" | "NEXT_PERIOD";
  useTrial?: boolean;
  resetRecurrenceCount?: boolean;
}) {
  const { subscriptionReferenceCode, ...rest } = params;
  return iyzicoRequest(
    `/v2/subscription/subscriptions/${subscriptionReferenceCode}/upgrade`,
    "POST",
    rest
  );
}

export async function retrySubscriptionPayment(orderReferenceCode: string) {
  return iyzicoRequest(
    "/v2/subscription/operation/retry",
    "POST",
    { referenceCode: orderReferenceCode }
  );
}

// ─── Card Update ───

export async function initializeCardUpdate(params: {
  customerReferenceCode: string;
  callbackUrl: string;
  subscriptionReferenceCode?: string;
  locale?: string;
}) {
  return iyzicoRequest<{ checkoutFormContent: string; token: string }>(
    "/v2/subscription/card-update/checkoutform/initialize",
    "POST",
    { ...params, locale: params.locale || "tr" }
  );
}

// ─── Legacy Checkout (kept for backward compatibility) ───

export interface CheckoutFormParams {
  locale: string;
  conversationId: string;
  price: string;
  paidPrice: string;
  currency: string;
  basketId: string;
  paymentGroup: string;
  callbackUrl: string;
  enabledInstallments: number[];
  buyer: {
    id: string;
    name: string;
    surname: string;
    email: string;
    identityNumber: string;
    registrationAddress: string;
    ip: string;
    city: string;
    country: string;
    gsmNumber?: string;
    zipCode?: string;
  };
  shippingAddress: {
    contactName: string;
    city: string;
    country: string;
    address: string;
    zipCode?: string;
  };
  billingAddress: {
    contactName: string;
    city: string;
    country: string;
    address: string;
    zipCode?: string;
  };
  basketItems: {
    id: string;
    name: string;
    category1: string;
    itemType: string;
    price: string;
  }[];
}

export async function createIyzicoCheckoutForm(
  params: CheckoutFormParams
): Promise<{ checkoutFormContent: string; token: string; status: string; errorMessage?: string } | null> {
  if (!IYZICO_API_KEY || !IYZICO_SECRET_KEY) {
    console.error("[iyzico] API keys not configured");
    return null;
  }

  const body = JSON.stringify(params);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const legacyPath = "/payment/iyzipos/checkoutform/initialize/auth/ecom";
    const response = await fetch(
      `${IYZICO_BASE_URL}${legacyPath}`,
      {
        method: "POST",
        headers: generateAuthHeaders(legacyPath, body),
        body,
        signal: controller.signal,
      }
    );

    clearTimeout(timeout);

    const data = await response.json();

    if (!response.ok || data.status === "failure") {
      console.error("[iyzico] Checkout form error:", {
        status: response.status,
        errorCode: data.errorCode,
        errorMessage: data.errorMessage,
        errorGroup: data.errorGroup,
      });
      return null;
    }

    return data;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error("[iyzico] Request timeout (15s)");
    } else {
      console.error("[iyzico] Request failed:", error instanceof Error ? error.message : error);
    }
    return null;
  }
}

/**
 * Retrieves checkout form result after payment callback.
 */
export async function retrieveCheckoutFormResult(
  token: string
): Promise<{
  status: string;
  paymentId: string;
  conversationId: string;
  price: number;
  paidPrice: number;
  errorMessage?: string;
} | null> {
  if (!IYZICO_API_KEY || !IYZICO_SECRET_KEY) return null;

  const body = JSON.stringify({ locale: "tr", token });

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const retrievePath = "/payment/iyzipos/checkoutform/auth/ecom/detail";
    const response = await fetch(
      `${IYZICO_BASE_URL}${retrievePath}`,
      {
        method: "POST",
        headers: generateAuthHeaders(retrievePath, body),
        body,
        signal: controller.signal,
      }
    );

    clearTimeout(timeout);
    const data = await response.json();

    if (!response.ok || data.status === "failure") {
      console.error("[iyzico] Retrieve result error:", {
        status: response.status,
        errorCode: data.errorCode,
        errorMessage: data.errorMessage,
      });
      return null;
    }

    return data;
  } catch (error) {
    console.error("[iyzico] Retrieve result failed:", error instanceof Error ? error.message : error);
    return null;
  }
}
