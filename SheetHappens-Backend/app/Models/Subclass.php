<?php

namespace App\Models;

use Database\Factories\SubclassFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $class_id
 * @property string $name
 * @property bool $available_at_creation
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['class_id', 'name', 'available_at_creation'])]
class Subclass extends Model
{
    /** @use HasFactory<SubclassFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'available_at_creation' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<CharacterClass, $this>
     */
    public function characterClass(): BelongsTo
    {
        return $this->belongsTo(CharacterClass::class, 'class_id');
    }

    /**
     * @return HasMany<Character, $this>
     */
    public function characters(): HasMany
    {
        return $this->hasMany(Character::class);
    }
}
