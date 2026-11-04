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

type EndpointResult = {
    loading: boolean;
    data: unknown;
    error: string | null;
    status: number | null;
};

const ENDPOINTS = [
    { key: 'races', label: 'Races', path: '/api/references/races' },
    { key: 'classes', label: 'Classes', path: '/api/references/classes' },
    {
        key: 'subclasses',
        label: 'Subclasses',
        path: '/api/references/subclasses',
    },
    { key: 'abilities', label: 'Abilities', path: '/api/references/abilities' },
    { key: 'skills', label: 'Skills', path: '/api/references/skills' },
    { key: 'features', label: 'Features', path: '/api/references/features' },
] as const;

function JsonViewer({ data }: { data: unknown }) {
    return (
        <pre className="max-h-[500px] overflow-auto rounded-lg bg-neutral-950 p-4 text-sm text-green-400">
            <code>{JSON.stringify(data, null, 2)}</code>
        </pre>
    );
}

export default function References() {
    const [results, setResults] = useState<Record<string, EndpointResult>>({});

    const fetchEndpoint = useCallback(async (key: string, path: string) => {
        setResults((prev) => ({
            ...prev,
            [key]: { loading: true, data: null, error: null, status: null },
        }));

        try {
            const { response, data } = await apiRequest(path);
            setResults((prev) => ({
                ...prev,
                [key]: {
                    loading: false,
                    data,
                    error: null,
                    status: response.status,
                },
            }));
        } catch (e) {
            setResults((prev) => ({
                ...prev,
                [key]: {
                    loading: false,
                    data: null,
                    error: String(e),
                    status: null,
                },
            }));
        }
    }, []);

    const fetchAll = useCallback(() => {
        for (const ep of ENDPOINTS) {
            fetchEndpoint(ep.key, ep.path);
        }
    }, [fetchEndpoint]);

    return (
        <>
            <Head title="API Explorer - References" />
            <div className="mx-auto max-w-5xl space-y-6 p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">References API</h1>
                        <p className="text-muted-foreground text-sm">
                            GET endpoints under{' '}
                            <code className="rounded bg-neutral-100 px-1.5 py-0.5 dark:bg-neutral-800">
                                /api/references/*
                            </code>{' '}
                            (auth required)
                        </p>
                    </div>
                    <Button onClick={fetchAll}>Fetch All</Button>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {ENDPOINTS.map((ep) => {
                        const result = results[ep.key];
                        return (
                            <Card key={ep.key}>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">
                                        {ep.label}
                                    </CardTitle>
                                    <CardDescription className="font-mono text-xs">
                                        GET {ep.path}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                fetchEndpoint(ep.key, ep.path)
                                            }
                                            disabled={result?.loading}
                                        >
                                            {result?.loading
                                                ? 'Loading...'
                                                : 'Fetch'}
                                        </Button>
                                        {result?.status !== null &&
                                            result?.status !== undefined && (
                                                <span
                                                    className={`rounded px-2 py-0.5 text-xs font-medium ${
                                                        result.status >= 200 &&
                                                        result.status < 300
                                                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                                    }`}
                                                >
                                                    {result.status}
                                                </span>
                                            )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {Object.entries(results).map(([key, result]) => {
                    if (!result.data && !result.error) return null;
                    const ep = ENDPOINTS.find((e) => e.key === key);
                    return (
                        <Card key={key}>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    {ep?.label} — Response
                                    {result.status !== null && (
                                        <span
                                            className={`ml-2 rounded px-2 py-0.5 text-xs font-medium ${
                                                result.status >= 200 &&
                                                result.status < 300
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                            }`}
                                        >
                                            {result.status}
                                        </span>
                                    )}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {result.error ? (
                                    <pre className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                                        {result.error}
                                    </pre>
                                ) : (
                                    <JsonViewer data={result.data} />
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </>
    );
}

References.layout = {
    breadcrumbs: [
        { title: 'API Explorer', href: '/api-explorer/references' },
        { title: 'References', href: '/api-explorer/references' },
    ],
};
