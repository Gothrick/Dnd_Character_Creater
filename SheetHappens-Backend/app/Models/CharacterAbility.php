<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * Pivot row of `character_ability`: A character's score in one ability, before racial bonuses.
 * Typed so `->pivot` reads through the relation are checked.
 *
 * @property int $character_id
 * @property int $ability_id
 * @property int $base_score
 */
class CharacterAbility extends Pivot
{
    //
}
