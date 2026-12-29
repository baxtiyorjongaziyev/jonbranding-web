// Usage is optional and read-only. Never log tokens, configuration or the raw response.
export async function reportUsage(token?: string) {
  if (!token) return;
  const endpoint = 'https://api.sanity.io/v2026-09-01/usage/project/h6ymmj0v/snapshot?period=month';
  try {
    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15000), redirect: 'error',
    });
    if (!response.ok) {
      console.info('Sanity usage endpoint returned', response.status);
      return;
    }
    const { usage, timestamps } = await response.json();
    const metrics = Object.entries(usage ?? {}).filter(([name, value]) =>
      /asset|document|bandwidth|request|transfer|storage|user/.test(name) && typeof value === 'number');
    for (const [name, value] of metrics) {
      if (/^[a-z0-9_-]+$/.test(name)) console.info('Sanity usage', name, value, timestamps?.[name]?.slice(0, 10));
    }
  } catch {
    console.warn('Sanity usage unavailable');
  }
}
