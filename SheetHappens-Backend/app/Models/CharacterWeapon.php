<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * Pivot row of `character_weapon`: A weapon a character carries: how many, and whether it's equipped (0/1).
 * Typed so `->pivot` reads through the relation are checked.
 *
 * @property int $character_id
 * @property int $weapon_id
 * @property int $quantity
 * @property int $equipped
 */
class CharacterWeapon extends Pivot
{
    //
}
