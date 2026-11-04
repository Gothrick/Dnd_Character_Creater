<?php

namespace App\Http\Middleware;

use App\Models\UserPreference;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Applies the authenticated user's UserPreference::language (set via the
 * frontend's language switcher) to backend-generated text — currently just
 * CharacterRuleValidator's rule-violation messages — so it matches the
 * frontend's own translated UI instead of always rendering in French.
 * Must run after auth:sanctum so the user is resolved.
 */
class SetLocaleFromUser
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $language = $request->user()?->preferences?->language;

        if (in_array($language, UserPreference::LANGUAGES, true)) {
            app()->setLocale($language);
        }

        return $next($request);
    }
}
