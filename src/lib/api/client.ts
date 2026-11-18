/**
 * Fire-and-forget sync to the server. The local store stays the source of
 * truth for the current browser, so network/database failures never block UI.
 */
export async function apiSync(
  url: string,
  method: 'POST' | 'PATCH' | 'DELETE',
  body?: unknown
): Promise<void> {
  try {
    const response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      console.warn(`[apiSync] ${method} ${url} gagal:`, data?.error || response.status);
    }
  } catch (error) {
    console.warn(`[apiSync] ${method} ${url} offline:`, error);
  }
}
