export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (method !== 'GET') headers['X-Projects-Request'] = '1';
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch('/api' + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the Projects server. Try again.', 0);
  }

  if (response.status === 204) return;
  const isJson = response.headers.get('content-type')?.includes('json');
  const data = isJson ? await response.json().catch(() => null) : null;
  if (!response.ok) {
    const fallback =
      response.status >= 500
        ? 'The Projects server is unavailable. Try again.'
        : 'The request could not be completed.';
    throw new ApiError(data?.message || data?.detail || fallback, response.status);
  }
  if (data === null)
    throw new ApiError('The Projects server returned an unreadable response.', response.status);
  return data;
}
