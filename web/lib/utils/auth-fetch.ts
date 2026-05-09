/**
 * Wrapper around fetch that retries on 401 (Unauthorized) responses.
 *
 * When Clerk's short-lived session token expires while the user is still on
 * the page (e.g. spending time customising themes), the first request will
 * fail with 401. This helper refreshes the Clerk session token and retries
 * the request automatically (up to 2 attempts).
 */
export async function authFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const res = await fetch(input, init);

  if (res.status === 401) {
    // Attempt to trigger Clerk's client-side token refresh
    try {
      const clerk = (window as unknown as { Clerk?: { session?: { getToken: (opts?: { skipCache?: boolean }) => Promise<string | null> } } }).Clerk;
      if (clerk?.session) {
        await clerk.session.getToken({ skipCache: true });
        // Wait briefly for cookie to propagate
        await new Promise((r) => setTimeout(r, 300));
      } else {
        await new Promise((r) => setTimeout(r, 1000));
      }
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }

    // First retry
    const retry1 = await fetch(input, init);
    if (retry1.status !== 401) return retry1;

    // Second retry with longer wait
    await new Promise((r) => setTimeout(r, 1500));
    return fetch(input, init);
  }

  return res;
}
