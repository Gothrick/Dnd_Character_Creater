<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ability;
use App\Models\Background;
use App\Models\CharacterClass;
use App\Models\DraconicAncestry;
use App\Models\Feature;
use App\Models\FightingStyle;
use App\Models\Language;
use App\Models\Race;
use App\Models\Skill;
use App\Models\Spell;
use App\Models\Subclass;
use App\Models\Subrace;
use App\Models\Tool;
use App\Models\Weapon;
use Illuminate\Http\JsonResponse;

class ReferenceController extends Controller
{
    public function races(): JsonResponse
    {
        return response()->json(Race::query()
            ->with(['features', 'abilityBonuses', 'subraces.abilityBonuses', 'subraces.features', 'subraces.weapons', 'languages', 'weapons'])
            ->orderBy('name')
            ->get()
        );
    }

    public function subraces(): JsonResponse
    {
        return response()->json(Subrace::query()->with(['abilityBonuses', 'features', 'weapons'])->orderBy('name')->get());
    }

    public function classes(): JsonResponse
    {
        return response()->json(CharacterClass::query()
            ->with(['subclasses', 'features', 'savingThrows', 'skills', 'spellcastingAbility', 'primaryAbility', 'weapons'])
            ->orderBy('name')
            ->get()
        );
    }

    public function subclasses(): JsonResponse
    {
        return response()->json(Subclass::query()->with('characterClass')->orderBy('name')->get());
    }

    public function backgrounds(): JsonResponse
    {
        return response()->json(Background::query()->with(['skills', 'tools'])->orderBy('name')->get());
    }

    public function abilities(): JsonResponse
    {
        return response()->json(Ability::query()->with('skills')->orderBy('name')->get());
    }

    public function skills(): JsonResponse
    {
        return response()->json(Skill::query()->with('ability')->orderBy('name')->get());
    }

    public function features(): JsonResponse
    {
        return response()->json(Feature::query()->with(['classes', 'races'])->orderBy('name')->get());
    }

    public function languages(): JsonResponse
    {
        return response()->json(Language::query()->orderBy('name')->get());
    }

    public function tools(): JsonResponse
    {
        return response()->json(Tool::query()->orderBy('name')->get());
    }

    public function draconicAncestries(): JsonResponse
    {
        return response()->json(DraconicAncestry::query()->with('saveAbility')->orderBy('name')->get());
    }

    public function fightingStyles(): JsonResponse
    {
        return response()->json(FightingStyle::query()->orderBy('name')->get());
    }

    public function spells(): JsonResponse
    {
        return response()->json(Spell::query()->with('classes')->orderBy('name')->get());
    }

    public function weapons(): JsonResponse
    {
        return response()->json(Weapon::query()->orderBy('name')->get());
    }
}
