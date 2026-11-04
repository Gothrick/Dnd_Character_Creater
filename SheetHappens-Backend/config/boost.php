<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Agent Skills Location
    |--------------------------------------------------------------------------
    |
    | Skills are shared by the whole monorepo (backend and frontend), so they
    | live in the repository root instead of the default ".claude/skills"
    | inside this Laravel app. The path is resolved from base_path().
    |
    | Every other option keeps the value shipped with Laravel Boost, which
    | merges this file over its own defaults.
    |
    */

    'agents' => [
        'claude_code' => [
            'skills_path' => '../.claude/skills',
        ],
    ],

];
