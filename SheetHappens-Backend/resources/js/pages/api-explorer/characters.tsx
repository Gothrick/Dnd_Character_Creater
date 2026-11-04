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
import { apiRequest } from '@/lib/api-client';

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

export default function Characters() {
    const [results, setResults] = useState<ApiResult[]>([]);

    const apiCall = useCallback(
        async (method: string, path: string, body?: object) => {
            const index = results.length;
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

                setResults((prev) =>
                    prev.map((r, i) =>
                        i === index + (prev.length - results.length - 1) ||
                        (r.method === method && r.path === path && r.loading)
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
        [results.length],
    );

    return (
        <>
            <Head title="API Explorer - Characters" />
            <div className="mx-auto max-w-5xl space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-bold">Characters API</h1>
                    <p className="text-muted-foreground text-sm">
                        CRUD endpoints under{' '}
                        <code className="rounded bg-neutral-100 px-1.5 py-0.5 dark:bg-neutral-800">
                            /api/characters
                        </code>{' '}
                        (auth required)
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Endpoints</CardTitle>
                        <CardDescription>
                            Click a button to call the endpoint. Results appear
                            below.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                    apiCall('GET', '/api/characters')
                                }
                            >
                                GET /api/characters
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                    apiCall('GET', '/api/characters?per_page=5')
                                }
                            >
                                GET /api/characters?per_page=5
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                    apiCall('GET', '/api/characters/1')
                                }
                            >
                                GET /api/characters/1
                            </Button>
                            <Button
                                size="sm"
                                variant="default"
                                onClick={() =>
                                    apiCall('POST', '/api/characters', {
                                        name: 'Test Character',
                                        level: 1,
                                        current_hp: 10,
                                        max_hp: 10,
                                        armor_class: 15,
                                        race_id: 1,
                                        class_id: 1,
                                    })
                                }
                            >
                                POST /api/characters (sample)
                            </Button>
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
                                            : result.method === 'POST'
                                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                                              : result.method === 'PATCH'
                                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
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

Characters.layout = {
    breadcrumbs: [
        { title: 'API Explorer', href: '/api-explorer/references' },
        { title: 'Characters', href: '/api-explorer/characters' },
    ],
};
