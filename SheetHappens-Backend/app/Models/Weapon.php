<?php

namespace App\Models;

use Database\Factories\WeaponFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $category
 * @property string $damage_dice
 * @property string $damage_type
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'category', 'damage_dice', 'damage_type'])]
class Weapon extends Model
{
    /** @use HasFactory<WeaponFactory> */
    use HasFactory;
}
