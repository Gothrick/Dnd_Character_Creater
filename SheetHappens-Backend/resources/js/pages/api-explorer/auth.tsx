import { Head } from '@inertiajs/react';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    apiRequest,
    clearApiToken,
    getApiToken,
    setApiToken,
} from '@/lib/api-client';

type ApiResult = {
    loading: boolean;
    data: unknown;
    error: string | null;
    status: number | null;
    method: string;
    path: string;
};

function JsonViewer({ data }: { data: unknown }) {
    return (
        <pre className="max-h-[500px] overflow-auto rounded-lg bg-neutral-950 p-4 text-sm text-green-400">
            <code>{JSON.stringify(data, null, 2)}</code>
        </pre>
    );
}

function StatusBadge({ status }: { status: number }) {
    const isSuccess = status >= 200 && status < 300;
    return (
        <span
            className={`rounded px-2 py-0.5 text-xs font-medium ${
                isSuccess
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            }`}
        >
            {status}
        </span>
    );
}

export default function Auth() {
    const [results, setResults] = useState<ApiResult[]>([]);
    const [name, setName] = useState('Test User');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('password123');
    const [tokenPresent, setTokenPresent] = useState(() =>
        Boolean(getApiToken()),
    );

    const apiCall = useCallback(
        async (method: string, path: string, body?: object) => {
            const entry: ApiResult = {
                loading: true,
                data: null,
                error: null,
                status: null,
                method,
                path,
            };
            setResults((prev) => [...prev, entry]);

            try {
                const { response, data } = await apiRequest(path, {
                    method,
                    body: body ? JSON.stringify(body) : undefined,
                });

                if (
                    path === '/api/auth/login' &&
                    response.ok &&
                    typeof data === 'object' &&
                    data !== null &&
                    'token' in data
                ) {
                    setApiToken(String(data.token));
                    setTokenPresent(true);
                }

                if (path === '/api/auth/logout' && response.ok) {
                    clearApiToken();
                    setTokenPresent(false);
                }

                setResults((prev) =>
                    prev.map((r) =>
                        r.method === method && r.path === path && r.loading
                            ? {
                                  ...r,
                                  loading: false,
                                  data,
                                  status: response.status,
                              }
                            : r,
                    ),
                );
            } catch (e) {
                setResults((prev) =>
                    prev.map((r) =>
                        r.method === method && r.path === path && r.loading
                            ? { ...r, loading: false, error: String(e) }
                            : r,
                    ),
                );
            }
        },
        [],
    );

    return (
        <>
            <Head title="API Explorer - Auth" />
            <div className="mx-auto max-w-5xl space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-bold">Auth & Users API</h1>
                    <p className="text-muted-foreground text-sm">
                        Authentication and user management endpoints under{' '}
                        <code className="rounded bg-neutral-100 px-1.5 py-0.5 dark:bg-neutral-800">
                            /api/auth/*
                        </code>{' '}
                        and{' '}
                        <code className="rounded bg-neutral-100 px-1.5 py-0.5 dark:bg-neutral-800">
                            /api/users/*
                        </code>
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            Auth Endpoints
                        </CardTitle>
                        <CardDescription>
                            Login stores the Sanctum token in this browser so
                            protected endpoint calls remain authenticated.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div>
                                <h3 className="mb-2 text-sm font-medium">
                                    Public
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    <input
                                        className="h-9 rounded-md border bg-transparent px-3 text-sm"
                                        value={name}
                                        onChange={(event) =>
                                            setName(event.target.value)
                                        }
                                        placeholder="Name"
                                    />
                                    <input
                                        className="h-9 rounded-md border bg-transparent px-3 text-sm"
                                        value={email}
                                        onChange={(event) =>
                                            setEmail(event.target.value)
                                        }
                                        placeholder="Email"
                                        type="email"
                                    />
                                    <input
                                        className="h-9 rounded-md border bg-transparent px-3 text-sm"
                                        value={password}
                                        onChange={(event) =>
                                            setPassword(event.target.value)
                                        }
                                        placeholder="Password"
                                        type="password"
                                    />
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            apiCall(
                                                'POST',
                                                '/api/auth/register',
                                                {
                                                    name,
                                                    email,
                                                    password,
                                                    password_confirmation:
                                                        password,
                                                },
                                            )
                                        }
                                    >
                                        POST /api/auth/register
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            apiCall('POST', '/api/auth/login', {
                                                email,
                                                password,
                                            })
                                        }
                                    >
                                        POST /api/auth/login
                                    </Button>
                                </div>
                            </div>
                            <div>
                                <h3 className="mb-2 text-sm font-medium">
                                    Authenticated (uses stored API token)
                                </h3>
                                <p className="text-muted-foreground mb-2 text-xs">
                                    API token:{' '}
                                    {tokenPresent
                                        ? 'stored in this browser'
                                        : 'not set — log in first'}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            apiCall('GET', '/api/auth/me')
                                        }
                                    >
                                        GET /api/auth/me
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            apiCall('POST', '/api/auth/logout')
                                        }
                                    >
                                        POST /api/auth/logout
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Responses</h2>
                    {results.length > 0 && (
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setResults([])}
                        >
                            Clear
                        </Button>
                    )}
                </div>

                {results.length === 0 && (
                    <p className="text-muted-foreground text-sm">
                        No API calls yet. Click a button above to get started.
                    </p>
                )}

                {[...results].reverse().map((result, i) => (
                    <Card key={results.length - 1 - i}>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <span
                                    className={`rounded px-1.5 py-0.5 font-mono text-xs font-bold ${
                                        result.method === 'GET'
                                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                                    }`}
                                >
                                    {result.method}
                                </span>
                                <code className="text-sm">{result.path}</code>
                                {result.loading && (
                                    <span className="text-muted-foreground text-xs">
                                        Loading...
                                    </span>
                                )}
                                {result.status !== null && (
                                    <StatusBadge status={result.status} />
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {result.error ? (
                                <pre className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                                    {result.error}
                                </pre>
                            ) : result.data ? (
                                <JsonViewer data={result.data} />
                            ) : null}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </>
    );
}

Auth.layout = {
    breadcrumbs: [
        { title: 'API Explorer', href: '/api-explorer/references' },
        { title: 'Auth & Users', href: '/api-explorer/auth' },
    ],
};
