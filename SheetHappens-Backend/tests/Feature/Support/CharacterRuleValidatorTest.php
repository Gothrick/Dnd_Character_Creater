<?php

use App\Models\Ability;
use App\Models\Background;
use App\Models\CharacterClass;
use App\Models\DraconicAncestry;
use App\Models\FightingStyle;
use App\Models\Language;
use App\Models\Race;
use App\Models\Skill;
use App\Models\Spell;
use App\Models\Subclass;
use App\Models\Subrace;
use App\Models\Tool;
use App\Support\CharacterRuleValidator;

beforeEach(function () {
    $this->seed();
    $this->validator = app(CharacterRuleValidator::class);
});

/**
 * A minimal valid Human Fighter/Acolyte payload (see CharacterApiTest's
 * validCharacterPayload) to mutate per test.
 *
 * @return array<string, mixed>
 */
function basePayload(): array
{
    $race = Race::query()->where('name', 'Human')->firstOrFail();
    $class = CharacterClass::query()->where('name', 'Fighter')->with('skills')->firstOrFail();
    $background = Background::query()->where('name', 'Acolyte')->with('skills')->firstOrFail();
    $fightingStyle = FightingStyle::query()->where('name', 'Dueling')->firstOrFail();
    $abilities = Ability::query()->orderBy('id')->get();
    $standardArray = [15, 14, 13, 12, 10, 8];

    $backgroundSkillIds = $background->skills->pluck('id');
    $classSkillChoices = $class->skills->whereNotIn('id', $backgroundSkillIds)->take(2);

    return [
        'name' => 'Arannis',
        'race_id' => $race->id,
        'class_id' => $class->id,
        'background_id' => $background->id,
        'fighting_style_id' => $fightingStyle->id,
        'ability_score_method' => 'standard_array',
        'abilities' => $abilities->values()->map(fn (Ability $ability, int $index) => [
            'id' => $ability->id,
            'base_score' => $standardArray[$index],
        ])->all(),
        'skills' => $classSkillChoices->map(fn ($skill) => [
            'id' => $skill->id, 'is_proficient' => true, 'source' => 'class',
        ])->values()->concat($backgroundSkillIds->map(fn ($id) => [
            'id' => $id, 'is_proficient' => true, 'source' => 'background',
        ]))->all(),
        'languages' => Language::query()->where('name', '!=', 'Common')->take(3)->pluck('id')->all(),
    ];
}

test('a fully valid payload has no errors', function () {
    $result = $this->validator->evaluate(basePayload());

    expect($result['errors'])->toBe([]);
});

test('dragonborn requires a draconic ancestry', function () {
    $payload = basePayload();
    $payload['race_id'] = Race::query()->where('name', 'Dragonborn')->firstOrFail()->id;

    $result = $this->validator->evaluate($payload);

    expect($result['errors'])->toHaveKey('draconic_ancestry_id');
});

test('dragonborn with a valid ancestry passes', function () {
    $payload = basePayload();
    $payload['race_id'] = Race::query()->where('name', 'Dragonborn')->firstOrFail()->id;
    $payload['draconic_ancestry_id'] = DraconicAncestry::query()->where('name', 'Red')->firstOrFail()->id;

    $result = $this->validator->evaluate($payload);

    expect($result['errors'])->not->toHaveKey('draconic_ancestry_id');
});

test('half-elf requires exactly 2 distinct ability bonus choices excluding charisma', function () {
    $race = Race::query()->where('name', 'Half-Elf')->with('abilityBonuses')->firstOrFail();
    $charismaId = $race->abilityBonuses->first()->id;
    $payload = basePayload();
    $payload['race_id'] = $race->id;

    $missing = $this->validator->evaluate($payload);
    expect($missing['errors'])->toHaveKey('half_elf_ability_bonus_ability_ids');

    $payload['half_elf_ability_bonus_ability_ids'] = [$charismaId, Ability::query()->where('id', '!=', $charismaId)->firstOrFail()->id];
    $usesCharisma = $this->validator->evaluate($payload);
    expect($usesCharisma['errors'])->toHaveKey('half_elf_ability_bonus_ability_ids');

    $others = Ability::query()->where('id', '!=', $charismaId)->take(2)->pluck('id')->all();
    $payload['half_elf_ability_bonus_ability_ids'] = $others;
    $payload['skills'][] = ['id' => Ability::query()->find($others[0])->skills()->first()?->id, 'is_proficient' => true, 'source' => 'race'];
    $valid = $this->validator->evaluate($payload);
    expect($valid['errors'])->not->toHaveKey('half_elf_ability_bonus_ability_ids');
});

test('elf requires a subrace', function () {
    $payload = basePayload();
    $payload['race_id'] = Race::query()->where('name', 'Elf')->firstOrFail()->id;

    $result = $this->validator->evaluate($payload);

    expect($result['errors'])->toHaveKey('subrace_id');
});

test('high elf requires a wizard cantrip', function () {
    $elf = Race::query()->where('name', 'Elf')->firstOrFail();
    $highElf = Subrace::query()->where('race_id', $elf->id)->where('name', 'High Elf')->firstOrFail();
    $payload = basePayload();
    $payload['race_id'] = $elf->id;
    $payload['subrace_id'] = $highElf->id;

    $missing = $this->validator->evaluate($payload);
    expect($missing['errors'])->toHaveKey('high_elf_cantrip_id');

    $wizard = CharacterClass::query()->where('name', 'Wizard')->with('spells')->firstOrFail();
    $wizardCantrip = $wizard->spells->firstWhere('level', 0);
    $payload['high_elf_cantrip_id'] = $wizardCantrip->id;
    $valid = $this->validator->evaluate($payload);
    expect($valid['errors'])->not->toHaveKey('high_elf_cantrip_id');
});

test('rogue expertise must total the class expertise choice count', function () {
    $rogue = CharacterClass::query()->where('name', 'Rogue')->with('skills')->firstOrFail();
    $background = Background::query()->where('name', 'Criminal')->with('skills')->firstOrFail();
    $payload = basePayload();
    $payload['class_id'] = $rogue->id;
    $payload['background_id'] = $background->id;
    $payload['fighting_style_id'] = null;

    $rogueSkillIds = $rogue->skills->pluck('id')->diff($background->skills->pluck('id'))->take(4)->values();
    $payload['skills'] = $rogueSkillIds->map(fn ($id) => ['id' => $id, 'is_proficient' => true, 'source' => 'class'])
        ->concat($background->skills->pluck('id')->map(fn ($id) => ['id' => $id, 'is_proficient' => true, 'source' => 'background']))
        ->all();

    $noExpertise = $this->validator->evaluate($payload);
    expect($noExpertise['errors'])->toHaveKey('skills');

    $payload['skills'][0]['expertise'] = true;
    $payload['skills'][1]['expertise'] = true;
    $twoSkills = $this->validator->evaluate($payload);
    expect($twoSkills['errors'])->not->toHaveKey('skills');

    $payload['skills'][1]['expertise'] = false;
    $payload['expertise_tool_id'] = Tool::query()->where('name', "Thieves' Tools")->firstOrFail()->id;
    $skillPlusTool = $this->validator->evaluate($payload);
    expect($skillPlusTool['errors'])->not->toHaveKey('skills')
        ->and($skillPlusTool['errors'])->not->toHaveKey('expertise_tool_id');
});

test('cleric must choose exactly its cantrip count and life domain is offered at creation', function () {
    $cleric = CharacterClass::query()->where('name', 'Cleric')->with(['skills', 'spells'])->firstOrFail();
    $lifeDomain = Subclass::query()->where('class_id', $cleric->id)->where('name', 'Life Domain')->firstOrFail();
    $background = Background::query()->where('name', 'Acolyte')->with('skills')->firstOrFail();
    $payload = basePayload();
    $payload['class_id'] = $cleric->id;
    $payload['background_id'] = $background->id;
    $payload['subclass_id'] = $lifeDomain->id;
    $payload['fighting_style_id'] = null;
    $payload['skills'] = $cleric->skills->diff($background->skills)->take(2)->map(fn ($skill) => [
        'id' => $skill->id, 'is_proficient' => true, 'source' => 'class',
    ])->concat($background->skills->map(fn ($skill) => [
        'id' => $skill->id, 'is_proficient' => true, 'source' => 'background',
    ]))->all();

    $noCantrips = $this->validator->evaluate($payload);
    expect($noCantrips['errors'])->toHaveKey('cantrips');

    $payload['cantrips'] = $cleric->spells->where('level', 0)->take(3)->pluck('id')->all();
    $valid = $this->validator->evaluate($payload);
    expect($valid['errors'])->not->toHaveKey('cantrips')
        ->and($valid['errors'])->not->toHaveKey('subclass_id');
});

test('wizard must choose cantrips and spellbook spells from its own list', function () {
    $wizard = CharacterClass::query()->where('name', 'Wizard')->with(['skills', 'spells'])->firstOrFail();
    $background = Background::query()->where('name', 'Sage')->with('skills')->firstOrFail();
    $payload = basePayload();
    $payload['class_id'] = $wizard->id;
    $payload['background_id'] = $background->id;
    $payload['fighting_style_id'] = null;
    $payload['skills'] = $wizard->skills->diff($background->skills)->take(2)->map(fn ($skill) => [
        'id' => $skill->id, 'is_proficient' => true, 'source' => 'class',
    ])->concat($background->skills->map(fn ($skill) => [
        'id' => $skill->id, 'is_proficient' => true, 'source' => 'background',
    ]))->all();

    $clericOnlySpell = Spell::query()->whereDoesntHave('classes', fn ($q) => $q->where('name', 'Wizard'))->first();
    $payload['cantrips'] = $wizard->spells->where('level', 0)->take(3)->pluck('id')->all();
    $payload['spellbook_spells'] = $wizard->spells->where('level', 1)->take(5)->pluck('id')
        ->push($clericOnlySpell?->id ?? 999999)->all();

    $invalid = $this->validator->evaluate($payload);
    expect($invalid['errors'])->toHaveKey('spellbook_spells');

    $payload['spellbook_spells'] = $wizard->spells->where('level', 1)->take(6)->pluck('id')->all();
    $valid = $this->validator->evaluate($payload);
    expect($valid['errors'])->not->toHaveKey('spellbook_spells')
        ->and($valid['errors'])->not->toHaveKey('cantrips');
});

test('a duplicate background skill must be substituted, not resubmitted', function () {
    $class = CharacterClass::query()->where('name', 'Fighter')->with('skills')->firstOrFail();
    $background = Background::query()->where('name', 'Acolyte')->with('skills')->firstOrFail();
    $duplicated = $background->skills->first();
    $classSkills = $class->skills->where('id', '!=', $duplicated->id)->take(1)->push($duplicated)->values();

    $payload = basePayload();
    $payload['skills'] = $classSkills->map(fn ($skill) => ['id' => $skill->id, 'is_proficient' => true, 'source' => 'class'])
        ->concat($background->skills->map(fn ($skill) => ['id' => $skill->id, 'is_proficient' => true, 'source' => 'background']))
        ->all();

    $resubmitted = $this->validator->evaluate($payload);
    expect($resubmitted['errors'])->toHaveKey('skills');

    $replacement = Skill::query()
        ->whereNotIn('id', $class->skills->pluck('id')->merge($background->skills->pluck('id')))
        ->firstOrFail();
    $skills = $classSkills->pluck('id')->map(fn ($id) => ['id' => $id, 'is_proficient' => true, 'source' => 'class'])->all();
    $skills[] = ['id' => $background->skills->last()->id, 'is_proficient' => true, 'source' => 'background'];
    $skills[] = ['id' => $replacement->id, 'is_proficient' => true, 'source' => 'background'];
    $payload['skills'] = $skills;

    $substituted = $this->validator->evaluate($payload);
    expect($substituted['errors'])->not->toHaveKey('skills');
});

test('manual ability scores produce a warning, not an error', function () {
    $payload = basePayload();
    $payload['ability_score_method'] = 'manual';

    $result = $this->validator->evaluate($payload);

    expect($result['errors'])->toBe([])
        ->and($result['warnings'])->toHaveKey('ability_score_method');
});

test('a low key ability score produces a warning', function () {
    $fighter = CharacterClass::query()->where('name', 'Fighter')->firstOrFail();
    $strength = Ability::query()->where('name', 'Strength')->firstOrFail();

    $fighter->primary_ability_id = $strength->id;
    $fighter->save();

    $payload = basePayload();
    $abilities = collect($payload['abilities'])->sortBy('base_score')->values();
    $lowestId = $abilities->first()['id'];
    $payload['abilities'] = collect($payload['abilities'])->map(fn ($a) => $a['id'] === $strength->id
        ? ['id' => $a['id'], 'base_score' => $abilities->first()['base_score']]
        : ($a['id'] === $lowestId ? ['id' => $a['id'], 'base_score' => 15] : $a))->all();

    $result = $this->validator->evaluate($payload);

    expect($result['warnings'])->toHaveKey('abilities');
});
