<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * Pivot row of `character_skill`: A skill proficiency a character chose, where it came from, and whether it has expertise. Booleans are stored as 0/1.
 * Typed so `->pivot` reads through the relation are checked.
 *
 * @property int $character_id
 * @property int $skill_id
 * @property int $is_proficient
 * @property string|null $source
 * @property int $expertise
 */
class CharacterSkill extends Pivot
{
    //
}
