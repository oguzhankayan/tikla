interface ClickEvent {
  timestamp: string;
  link_id: string;
  user_id: string;
  ip: string;
  country: string;
  city: string;
  device_type: string;
  os: string;
  browser: string;
  referrer: string;
  in_app_browser: boolean;
  app_name: string;
}

interface PageViewEvent {
  timestamp: string;
  username: string;
  user_id: string;
  ip: string;
  country: string;
  city: string;
  device_type: string;
  os: string;
  browser: string;
  referrer: string;
}

export function isTinybirdConfigured(): boolean {
  return !!(process.env.TINYBIRD_API_URL && process.env.TINYBIRD_TRACKER_TOKEN);
}

async function sendEvent(
  datasource: string,
  event: ClickEvent | PageViewEvent
): Promise<void> {
  const apiUrl = process.env.TINYBIRD_API_URL;
  const token = process.env.TINYBIRD_TRACKER_TOKEN;

  if (!apiUrl || !token) return;

  try {
    await fetch(`${apiUrl}/v0/events?name=${datasource}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(event),
    });
  } catch {
    // Fire-and-forget — don't block the request
  }
}

export async function trackClick(event: ClickEvent): Promise<void> {
  return sendEvent("click_events", event);
}

export async function trackPageView(event: PageViewEvent): Promise<void> {
  return sendEvent("page_view_events", event);
}

export async function querySQL(
  sql: string
): Promise<{ data: Record<string, unknown>[] } | null> {
  const apiUrl = process.env.TINYBIRD_API_URL;
  const token = process.env.TINYBIRD_ADMIN_TOKEN;

  if (!apiUrl || !token) return null;

  try {
    const res = await fetch(
      `${apiUrl}/v0/sql?q=${encodeURIComponent(sql + " FORMAT JSON")}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: 60 },
      }
    );

    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function queryAnalytics(
  pipe: string,
  params: Record<string, string>
): Promise<unknown> {
  const apiUrl = process.env.TINYBIRD_API_URL;
  const token = process.env.TINYBIRD_ADMIN_TOKEN;

  if (!apiUrl || !token) return null;

  const searchParams = new URLSearchParams(params);
  const res = await fetch(`${apiUrl}/v0/pipes/${pipe}.json?${searchParams}`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 60 }, // Cache for 1 minute
  });

  if (!res.ok) return null;
  return res.json();
}
