<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * Pivot row of `class_feature`: The level at which a class gains a feature, and whether that feature is an Ability Score Improvement (0/1).
 * Typed so `->pivot` reads through the relation are checked.
 *
 * @property int $class_id
 * @property int $feature_id
 * @property int $level_required
 * @property int $grants_asi
 */
class ClassFeature extends Pivot
{
    //
}
