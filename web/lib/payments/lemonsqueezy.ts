// LemonSqueezy integration disabled - using iyzico only

export async function createCheckout(_params: {
  variantId: string;
  userEmail: string;
  userId: string;
  customData?: Record<string, string>;
}): Promise<string | null> {
  return null;
}

export async function getSubscription(_subscriptionId: string) {
  return null;
}

export async function cancelSubscription(_subscriptionId: string) {
  return false;
}
