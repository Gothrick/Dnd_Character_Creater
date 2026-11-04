import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiFetch, ApiError, getStoredToken, setStoredToken } from './client';

function jsonResponse(status, body) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: () => Promise.resolve(body),
  };
}

describe('token storage', () => {
  it('returns null when nothing is stored', () => {
    expect(getStoredToken()).toBeNull();
  });

  it('stores and retrieves a token', () => {
    setStoredToken('abc123');
    expect(getStoredToken()).toBe('abc123');
  });

  it('removes the token when set with a falsy value', () => {
    setStoredToken('abc123');
    setStoredToken(null);
    expect(getStoredToken()).toBeNull();
  });
});

describe('apiFetch', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('resolves with the parsed JSON body on a 2xx response', async () => {
    fetch.mockResolvedValueOnce(jsonResponse(200, { user: { id: 1 } }));

    const data = await apiFetch('/auth/me');

    expect(data).toEqual({ user: { id: 1 } });
  });

  it('sends the bearer token when one is stored and auth is not disabled', async () => {
    setStoredToken('my-token');
    fetch.mockResolvedValueOnce(jsonResponse(200, {}));

    await apiFetch('/auth/me');

    const [, requestInit] = fetch.mock.calls[0];
    expect(requestInit.headers.Authorization).toBe('Bearer my-token');
  });

  it('does not send an Authorization header when auth is disabled', async () => {
    setStoredToken('my-token');
    fetch.mockResolvedValueOnce(jsonResponse(200, {}));

    await apiFetch('/auth/login', { auth: false });

    const [, requestInit] = fetch.mock.calls[0];
    expect(requestInit.headers.Authorization).toBeUndefined();
  });

  it('sends a JSON body and Content-Type header when a body is given', async () => {
    fetch.mockResolvedValueOnce(jsonResponse(200, {}));

    await apiFetch('/auth/login', { method: 'POST', body: { email: 'a@b.com' } });

    const [, requestInit] = fetch.mock.calls[0];
    expect(requestInit.headers['Content-Type']).toBe('application/json');
    expect(requestInit.body).toBe(JSON.stringify({ email: 'a@b.com' }));
  });

  it('returns null for a 204 No Content response without reading a body', async () => {
    const response = jsonResponse(204, null);
    response.json = vi.fn();
    fetch.mockResolvedValueOnce(response);

    const data = await apiFetch('/auth/logout', { method: 'POST' });

    expect(data).toBeNull();
    expect(response.json).not.toHaveBeenCalled();
  });

  it('throws an ApiError carrying the status and validation errors on 4xx', async () => {
    fetch.mockResolvedValueOnce(
      jsonResponse(422, { message: 'The email field is required.', errors: { email: ['The email field is required.'] } }),
    );

    await expect(apiFetch('/auth/register', { method: 'POST', body: {} })).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      errors: { email: ['The email field is required.'] },
    });
  });

  it('replaces a 5xx body with a generic message instead of leaking a stack trace', async () => {
    fetch.mockResolvedValueOnce(jsonResponse(500, { message: 'Stack trace: ...' }));

    await expect(apiFetch('/auth/me')).rejects.toMatchObject({
      status: 500,
      message: 'The server ran into a problem. Please try again in a moment.',
    });
  });

  it('wraps a network failure (fetch rejecting) in an ApiError with status 0', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(apiFetch('/auth/me')).rejects.toBeInstanceOf(ApiError);
    await expect(apiFetch('/auth/me')).rejects.toMatchObject({ status: 0 });
  });
});
