const TOKEN_KEY = 'sheethappens.api.token';

export function getApiToken(): string | null {
    if (typeof window === 'undefined') {
        return null;
    }

    return window.localStorage.getItem(TOKEN_KEY);
}

export function setApiToken(token: string): void {
    window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearApiToken(): void {
    window.localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(
    path: string,
    options: RequestInit = {},
): Promise<{ response: Response; data: unknown }> {
    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');

    const token = getApiToken();
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(path, {
        ...options,
        headers,
        credentials: 'same-origin',
    });
    const data = await response.json().catch(() => null);

    return { response, data };
}
