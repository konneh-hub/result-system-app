export async function fetcher<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.message ?? response.statusText);
  }
  return response.json();
}
