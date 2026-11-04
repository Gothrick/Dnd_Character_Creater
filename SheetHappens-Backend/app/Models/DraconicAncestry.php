<?php

namespace App\Models;

use Database\Factories\DraconicAncestryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $damage_type
 * @property string $breath_shape
 * @property int $save_ability_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'damage_type', 'breath_shape', 'save_ability_id'])]
class DraconicAncestry extends Model
{
    /** @use HasFactory<DraconicAncestryFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Ability, $this>
     */
    public function saveAbility(): BelongsTo
    {
        return $this->belongsTo(Ability::class, 'save_ability_id');
    }
}
