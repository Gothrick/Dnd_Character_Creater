<?php

namespace App\Models;

use Database\Factories\FeatureFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $description
 * @property array<int, string>|null $affected_stats
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'description', 'affected_stats'])]
class Feature extends Model
{
    /** @use HasFactory<FeatureFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'affected_stats' => 'array',
        ];
    }

    /**
     * @return BelongsToMany<CharacterClass, $this>
     */
    public function classes(): BelongsToMany
    {
        return $this->belongsToMany(CharacterClass::class, 'class_feature', 'feature_id', 'class_id')
            ->withPivot('level_required');
    }

    /**
     * @return BelongsToMany<Race, $this>
     */
    public function races(): BelongsToMany
    {
        return $this->belongsToMany(Race::class, 'race_feature');
    }
}
