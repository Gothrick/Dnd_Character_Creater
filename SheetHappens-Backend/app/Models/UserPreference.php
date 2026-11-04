<?php

namespace App\Models;

use Database\Factories\UserPreferenceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string|null $theme
 * @property string|null $language
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['user_id', 'theme', 'language'])]
class UserPreference extends Model
{
    /** @use HasFactory<UserPreferenceFactory> */
    use HasFactory;

    /**
     * Interface colour palettes the frontend knows how to render
     * (see SheetHappens-Frontend/src/pages/SettingsPage.jsx THEMES).
     *
     * @var array<int, string>
     */
    public const THEMES = ['parchment-day', 'ink-crimson', 'moonlit-grove', 'arcane-night'];

    /**
     * Supported interface languages.
     *
     * @var array<int, string>
     */
    public const LANGUAGES = ['en', 'fr'];

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
