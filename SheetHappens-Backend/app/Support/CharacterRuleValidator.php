<?php

namespace App\Support;

use App\Models\Background;
use App\Models\CharacterClass;
use App\Models\Race;
use App\Models\Spell;
use App\Models\Subclass;
use App\Models\Subrace;
use App\Models\Tool;
use App\Models\User;
use App\Models\Weapon;
use Illuminate\Support\Collection;

/**
 * The single source of truth for every PHB creation rule in the spec's
 * Validation section (point buy, standard array, class/background skill
 * counts, expertise, spell counts, required racial/class sub-choices, the
 * 5-character cap), plus warnings (low key ability, manual scores,
 * non-proficient weapons). Both `StoreCharacterRequest` (which turns `errors` into
 * a 422) and the `POST /characters/validate` endpoint (which returns
 * `errors`/`warnings` as plain JSON) call `evaluate()`.
 *
 * @phpstan-type ErrorBag array<string, array<int, string>>
 */
final class CharacterRuleValidator
{
    private const MAX_CHARACTERS_PER_USER = 5;

    private const POINT_BUY_POOL = 27;

    private const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

    /**
     * @param  array<string, mixed>  $data
     * @return array{errors: ErrorBag, warnings: ErrorBag}
     */
    public function evaluate(array $data, ?User $user = null): array
    {
        $errors = [];
        $warnings = [];

        $raceId = $this->intOrNull($data['race_id'] ?? null);
        $subraceId = $this->intOrNull($data['subrace_id'] ?? null);
        $classId = $this->intOrNull($data['class_id'] ?? null);
        $backgroundId = $this->intOrNull($data['background_id'] ?? null);

        $race = $raceId === null ? null : Race::query()->with(['abilityBonuses', 'subraces', 'languages'])->find($raceId);
        $subrace = $subraceId === null ? null : Subrace::query()->with(['abilityBonuses', 'features'])->find($subraceId);
        $class = $classId === null ? null : CharacterClass::query()
            ->with(['skills', 'spells', 'spellcastingAbility', 'primaryAbility'])
            ->find($classId);
        $background = $backgroundId === null ? null : Background::query()->with(['skills', 'tools'])->find($backgroundId);

        if ($race === null || $class === null || $background === null) {
            // Basic existence is already covered by StoreCharacterRequest's
            // exists: rules; nothing further can be checked meaningfully.
            return ['errors' => $errors, 'warnings' => $warnings];
        }

        $this->validateName($data, $errors);
        $this->validateSubrace($data, $race, $errors);
        $this->validateDraconicAncestry($data, $race, $errors);
        $this->validateHighElfCantrip($data, $subrace, $errors);
        $this->validateHalfElfAbilityChoice($data, $race, $errors);
        $this->validateFightingStyle($data, $class, $errors);
        $this->validateSubclass($data, $class, $errors);

        $finalScores = $this->validateAbilityScores($data, $race, $subrace, $errors, $warnings);
        $this->validateKeyAbilityWarning($data, $class, $finalScores, $warnings);

        [$raceSkillIds, $classSkillIds, $backgroundSkillIds] = $this->validateSkills($data, $race, $class, $background, $errors);
        $this->validateExpertise($data, $class, $raceSkillIds, $classSkillIds, $backgroundSkillIds, $errors);
        $this->validateLanguages($data, $race, $subrace, $background, $errors);
        $this->validateTools($data, $background, $errors);
        $this->validateSpells($data, $class, $errors);
        $this->validateWeaponProficiencyWarning($data, $class, $race, $subrace, $warnings);

        if ($user !== null && $user->ownedCharacters()->count() >= self::MAX_CHARACTERS_PER_USER) {
            $this->addError($errors, 'name', __('character_rules.character_limit_reached', ['limit' => self::MAX_CHARACTERS_PER_USER]));
        }

        return ['errors' => $errors, 'warnings' => $warnings];
    }

    private function intOrNull(mixed $value): ?int
    {
        return is_numeric($value) ? (int) $value : null;
    }

    /**
     * A list field of the (unvalidated) payload: the validate endpoint gets
     * raw request data, so anything that isn't an array — missing, or a
     * malformed string — reads as an empty list instead of being wrapped.
     *
     * @param  array<string, mixed>  $data
     * @return array<mixed>
     */
    private function listInput(array $data, string $key): array
    {
        $value = $data[$key] ?? [];

        return is_array($value) ? $value : [];
    }

    /**
     * @param  ErrorBag  $errors
     */
    private function addError(array &$errors, string $field, string $message): void
    {
        $errors[$field][] = $message;
    }

    /**
     * @param  ErrorBag  $warnings
     */
    private function addWarning(array &$warnings, string $field, string $message): void
    {
        $warnings[$field][] = $message;
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     */
    private function validateName(array $data, array &$errors): void
    {
        if (trim((string) ($data['name'] ?? '')) === '') {
            $this->addError($errors, 'name', __('character_rules.name_required'));
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     */
    private function validateSubrace(array $data, Race $race, array &$errors): void
    {
        if ($race->subraces->isEmpty()) {
            return;
        }

        $subraceId = $data['subrace_id'] ?? null;

        if ($subraceId === null) {
            $this->addError($errors, 'subrace_id', __('character_rules.subrace_required'));

            return;
        }

        if (! $race->subraces->contains('id', $subraceId)) {
            $this->addError($errors, 'subrace_id', __('character_rules.subrace_mismatch'));
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     */
    private function validateDraconicAncestry(array $data, Race $race, array &$errors): void
    {
        if (! $race->has_draconic_ancestry_choice) {
            return;
        }

        if (empty($data['draconic_ancestry_id'])) {
            $this->addError($errors, 'draconic_ancestry_id', __('character_rules.draconic_ancestry_required'));
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     */
    private function validateHighElfCantrip(array $data, ?Subrace $subrace, array &$errors): void
    {
        if ($subrace === null || ! $subrace->grants_wizard_cantrip) {
            return;
        }

        $cantripId = $data['high_elf_cantrip_id'] ?? null;

        if ($cantripId === null) {
            $this->addError($errors, 'high_elf_cantrip_id', __('character_rules.high_elf_cantrip_required'));

            return;
        }

        $spell = Spell::query()->with('classes')->find($this->intOrNull($cantripId));
        $isWizardCantrip = $spell !== null && $spell->level === 0 && $spell->classes->contains('name', 'Wizard');

        if (! $isWizardCantrip) {
            $this->addError($errors, 'high_elf_cantrip_id', __('character_rules.high_elf_cantrip_invalid'));
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     */
    private function validateHalfElfAbilityChoice(array $data, Race $race, array &$errors): void
    {
        if ($race->extra_ability_choice_count <= 0) {
            return;
        }

        $chosen = collect($this->listInput($data, 'half_elf_ability_bonus_ability_ids'));
        $fixedBonusAbilityIds = $race->abilityBonuses->pluck('id');

        if ($chosen->count() !== $race->extra_ability_choice_count || $chosen->unique()->count() !== $chosen->count()) {
            $this->addError($errors, 'half_elf_ability_bonus_ability_ids', __('character_rules.half_elf_ability_choice_count', ['count' => $race->extra_ability_choice_count]));

            return;
        }

        if ($chosen->intersect($fixedBonusAbilityIds)->isNotEmpty()) {
            $this->addError($errors, 'half_elf_ability_bonus_ability_ids', __('character_rules.half_elf_ability_choice_conflict'));
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     */
    private function validateFightingStyle(array $data, CharacterClass $class, array &$errors): void
    {
        if (! $class->has_fighting_style_choice) {
            return;
        }

        if (empty($data['fighting_style_id'])) {
            $this->addError($errors, 'fighting_style_id', __('character_rules.fighting_style_required'));
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     */
    private function validateSubclass(array $data, CharacterClass $class, array &$errors): void
    {
        $subclassId = $data['subclass_id'] ?? null;

        if ($subclassId === null) {
            if ($class->subclass_level === 1) {
                $this->addError($errors, 'subclass_id', __('character_rules.subclass_required_at_level_one'));
            }

            return;
        }

        $subclass = Subclass::query()->find($this->intOrNull($subclassId));

        if ($subclass === null || $subclass->class_id !== $class->id || ! $subclass->available_at_creation) {
            $this->addError($errors, 'subclass_id', __('character_rules.subclass_not_available_at_creation'));

            return;
        }

        if ($class->subclass_level !== 1) {
            $this->addError($errors, 'subclass_id', __('character_rules.subclass_not_at_level_one'));
        }
    }

    /**
     * Validates the ability score method and base scores, and returns the
     * final (base + racial bonuses) score per ability id for downstream
     * warning checks.
     *
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     * @param  ErrorBag  $warnings
     * @return array<int, int> ability_id => final score
     */
    private function validateAbilityScores(array $data, Race $race, ?Subrace $subrace, array &$errors, array &$warnings): array
    {
        $abilities = collect($this->listInput($data, 'abilities'));
        $method = $data['ability_score_method'] ?? null;

        if (! in_array($method, ['standard_array', 'point_buy', 'roll', 'manual'], true)) {
            $this->addError($errors, 'ability_score_method', __('character_rules.ability_score_method_invalid'));
        }

        if ($abilities->count() !== 6 || $abilities->pluck('id')->unique()->count() !== 6) {
            $this->addError($errors, 'abilities', __('character_rules.abilities_count_invalid'));

            return [];
        }

        $baseScores = $abilities->pluck('base_score', 'id');

        if ($method === 'standard_array') {
            $sorted = $baseScores->values()->sortDesc()->values()->all();
            if ($sorted !== self::STANDARD_ARRAY) {
                $this->addError($errors, 'abilities', __('character_rules.standard_array_mismatch'));
            }
        } elseif ($method === 'point_buy') {
            $costTable = CharacterCalculator::pointBuyCostTable();
            $total = 0;
            foreach ($baseScores as $score) {
                if ($score < 8 || $score > 15) {
                    $this->addError($errors, 'abilities', __('character_rules.point_buy_score_out_of_range'));

                    continue;
                }
                $total += $costTable[$score];
            }
            if ($total > self::POINT_BUY_POOL) {
                $this->addError($errors, 'abilities', __('character_rules.point_buy_pool_exceeded', ['pool' => self::POINT_BUY_POOL]));
            }
        } elseif ($method === 'manual') {
            $this->addWarning($warnings, 'ability_score_method', __('character_rules.manual_scores_unverifiable'));
        }

        $bonusByAbility = $race->abilityBonuses->pluck('bonus_value', 'id');
        $subraceBonusByAbility = $subrace?->abilityBonuses->pluck('bonus_value', 'id') ?? collect();
        $halfElfChoiceIds = collect($this->listInput($data, 'half_elf_ability_bonus_ability_ids'));

        $final = [];
        foreach ($baseScores as $abilityId => $score) {
            $bonus = ($bonusByAbility[$abilityId] ?? 0) + ($subraceBonusByAbility[$abilityId] ?? 0);
            if ($halfElfChoiceIds->contains($abilityId)) {
                $bonus += $race->extra_ability_choice_amount;
            }
            $final[$abilityId] = (int) $score + $bonus;
        }

        return $final;
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  array<int, int>  $finalScores
     * @param  ErrorBag  $warnings
     */
    private function validateKeyAbilityWarning(array $data, CharacterClass $class, array $finalScores, array &$warnings): void
    {
        $keyAbilityId = $class->spellcasting_ability_id ?? $class->primary_ability_id;

        if ($keyAbilityId === null || count($finalScores) !== 6) {
            return;
        }

        $sorted = collect($finalScores)->sort()->values();
        $lowestTwo = $sorted->take(2)->all();
        $keyScore = $finalScores[$keyAbilityId] ?? null;

        if ($keyScore !== null && in_array($keyScore, $lowestTwo, true)) {
            $this->addWarning($warnings, 'abilities', __('character_rules.key_ability_score_low'));
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     * @return array{0: Collection<int, int>, 1: Collection<int, int>, 2: Collection<int, int>}
     */
    private function validateSkills(array $data, Race $race, CharacterClass $class, Background $background, array &$errors): array
    {
        $skills = collect($this->listInput($data, 'skills'));
        $bySource = fn (string $source) => $skills->where('source', $source)->pluck('id')->map(fn ($id) => (int) $id);

        $raceSkillIds = $bySource('race');
        $classSkillIds = $bySource('class');
        $backgroundSkillIds = $bySource('background');

        if ($raceSkillIds->count() !== $race->extra_skill_choice_count || $raceSkillIds->unique()->count() !== $raceSkillIds->count()) {
            if ($race->extra_skill_choice_count > 0) {
                $this->addError($errors, 'skills', __('character_rules.race_skill_choice_count', ['count' => $race->extra_skill_choice_count]));
            } elseif ($raceSkillIds->isNotEmpty()) {
                $this->addError($errors, 'skills', __('character_rules.race_skill_choice_not_allowed'));
            }
        }

        $classSkillPool = $class->skills->pluck('id');
        if ($classSkillIds->count() !== $class->skill_choice_count || $classSkillIds->unique()->count() !== $classSkillIds->count()) {
            $this->addError($errors, 'skills', __('character_rules.class_skill_choice_count', ['count' => $class->skill_choice_count]));
        } elseif ($classSkillIds->diff($classSkillPool)->isNotEmpty()) {
            $this->addError($errors, 'skills', __('character_rules.class_skill_not_in_list'));
        }

        $alreadyGranted = $raceSkillIds->merge($classSkillIds);
        $fixedBackgroundIds = $background->skills->pluck('id');
        $mustKeep = $fixedBackgroundIds->diff($alreadyGranted);
        $duplicateCount = $fixedBackgroundIds->count() - $mustKeep->count();

        if ($backgroundSkillIds->count() !== 2 || $backgroundSkillIds->unique()->count() !== 2) {
            $this->addError($errors, 'skills', __('character_rules.background_skill_count'));
        } else {
            $missingKept = $mustKeep->diff($backgroundSkillIds);
            if ($missingKept->isNotEmpty()) {
                $this->addError($errors, 'skills', __('character_rules.background_skill_must_keep'));
            }

            $substitutes = $backgroundSkillIds->diff($mustKeep);
            if ($substitutes->count() !== $duplicateCount) {
                $this->addError($errors, 'skills', __('character_rules.background_skill_replace_duplicate'));
            } elseif ($substitutes->intersect($alreadyGranted)->isNotEmpty() || $substitutes->intersect($fixedBackgroundIds)->isNotEmpty()) {
                $this->addError($errors, 'skills', __('character_rules.background_skill_replacement_conflict'));
            }
        }

        if ($raceSkillIds->merge($classSkillIds)->merge($backgroundSkillIds)->duplicates()->isNotEmpty()) {
            $this->addError($errors, 'skills', __('character_rules.skill_duplicate'));
        }

        return [$raceSkillIds, $classSkillIds, $backgroundSkillIds];
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  Collection<int, int>  $raceSkillIds
     * @param  Collection<int, int>  $classSkillIds
     * @param  Collection<int, int>  $backgroundSkillIds
     * @param  ErrorBag  $errors
     */
    private function validateExpertise(
        array $data,
        CharacterClass $class,
        Collection $raceSkillIds,
        Collection $classSkillIds,
        Collection $backgroundSkillIds,
        array &$errors,
    ): void {
        $skills = collect($this->listInput($data, 'skills'));
        $expertiseSkillIds = $skills->where('expertise', true)->pluck('id')->map(fn ($id) => (int) $id);
        $expertiseToolId = $data['expertise_tool_id'] ?? null;

        if (! $class->has_expertise_choice) {
            if ($expertiseSkillIds->isNotEmpty() || $expertiseToolId !== null) {
                $this->addError($errors, 'skills', __('character_rules.expertise_not_allowed'));
            }

            return;
        }

        $proficientSkillIds = $raceSkillIds->merge($classSkillIds)->merge($backgroundSkillIds);

        if ($expertiseSkillIds->diff($proficientSkillIds)->isNotEmpty()) {
            $this->addError($errors, 'skills', __('character_rules.expertise_requires_proficiency'));
        }

        $total = $expertiseSkillIds->count() + ($expertiseToolId !== null ? 1 : 0);

        if ($total !== $class->expertise_choice_count) {
            $this->addError($errors, 'skills', __('character_rules.expertise_choice_count', ['count' => $class->expertise_choice_count]));
        }

        if ($expertiseToolId !== null) {
            $tool = Tool::query()->find($this->intOrNull($expertiseToolId));
            if ($tool === null || $tool->name !== "Thieves' Tools") {
                $this->addError($errors, 'expertise_tool_id', __('character_rules.expertise_tool_invalid'));
            }
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     */
    private function validateLanguages(array $data, Race $race, ?Subrace $subrace, Background $background, array &$errors): void
    {
        $expected = $race->extra_language_choice_count
            + ($subrace->extra_language_choice_count ?? 0)
            + $background->extra_language_choice_count;

        $languages = collect($this->listInput($data, 'languages'));

        if ($languages->count() !== $expected || $languages->unique()->count() !== $languages->count()) {
            if ($expected > 0 || $languages->isNotEmpty()) {
                $this->addError($errors, 'languages', __('character_rules.language_choice_count', ['count' => $expected]));
            }

            return;
        }

        $fixedLanguageIds = $race->languages->pluck('id');
        if ($languages->intersect($fixedLanguageIds)->isNotEmpty()) {
            $this->addError($errors, 'languages', __('character_rules.language_choice_conflict'));
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     */
    private function validateTools(array $data, Background $background, array &$errors): void
    {
        $neededCategory = $background->tool_choice_category;
        $tools = collect($this->listInput($data, 'tools'));
        $expectedCount = $neededCategory !== null ? 1 : 0;

        if ($tools->count() !== $expectedCount) {
            if ($expectedCount > 0 || $tools->isNotEmpty()) {
                $this->addError($errors, 'tools', __('character_rules.tool_choice_count', ['count' => $expectedCount]));
            }

            return;
        }

        if ($neededCategory === null) {
            return;
        }

        $tool = Tool::query()->find($this->intOrNull($tools->first()));

        if ($tool === null || $tool->category !== $neededCategory) {
            $this->addError($errors, 'tools', __('character_rules.tool_category_mismatch'));
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $errors
     */
    private function validateSpells(array $data, CharacterClass $class, array &$errors): void
    {
        $cantrips = collect($this->listInput($data, 'cantrips'));
        $spellbook = collect($this->listInput($data, 'spellbook_spells'));

        if ($cantrips->count() !== $class->cantrips_known_at_creation || $cantrips->unique()->count() !== $cantrips->count()) {
            $this->addError($errors, 'cantrips', __('character_rules.cantrip_choice_count', ['count' => $class->cantrips_known_at_creation]));
        }

        if ($spellbook->count() !== $class->spellbook_spells_at_creation || $spellbook->unique()->count() !== $spellbook->count()) {
            $this->addError($errors, 'spellbook_spells', __('character_rules.spellbook_choice_count', ['count' => $class->spellbook_spells_at_creation]));
        }

        if ($cantrips->isEmpty() && $spellbook->isEmpty()) {
            return;
        }

        $classSpellIds = $class->spells->pluck('id');

        $invalidCantrips = Spell::query()->whereKey($cantrips->all())->where('level', '!=', 0)->exists()
            || $cantrips->diff($classSpellIds)->isNotEmpty();
        if ($invalidCantrips) {
            $this->addError($errors, 'cantrips', __('character_rules.cantrip_invalid'));
        }

        $invalidSpellbook = Spell::query()->whereKey($spellbook->all())->where('level', '!=', 1)->exists()
            || $spellbook->diff($classSpellIds)->isNotEmpty();
        if ($invalidSpellbook) {
            $this->addError($errors, 'spellbook_spells', __('character_rules.spellbook_spell_invalid'));
        }
    }

    /**
     * Warns (never blocks) about carried weapons the character isn't
     * proficient with: the PHB allows using any weapon, only without the
     * proficiency bonus on attack rolls, and the wizard shows these in red.
     *
     * @param  array<string, mixed>  $data
     * @param  ErrorBag  $warnings
     */
    private function validateWeaponProficiencyWarning(array $data, CharacterClass $class, Race $race, ?Subrace $subrace, array &$warnings): void
    {
        $weaponIds = collect(is_array($data['weapons'] ?? null) ? $data['weapons'] : [])
            ->map(fn (mixed $weapon): ?int => is_array($weapon) ? $this->intOrNull($weapon['id'] ?? null) : null)
            ->filter()
            ->values();

        if ($weaponIds->isEmpty()) {
            return;
        }

        $proficientIds = $class->weapons()->pluck('weapons.id')
            ->merge($race->weapons()->pluck('weapons.id'))
            ->merge($subrace?->weapons()->pluck('weapons.id') ?? []);

        $nonProficientNames = Weapon::query()
            ->whereIn('id', $weaponIds->diff($proficientIds))
            ->orderBy('name')
            ->pluck('name');

        if ($nonProficientNames->isNotEmpty()) {
            $this->addWarning(
                $warnings,
                'weapons',
                __('character_rules.weapon_not_proficient', ['weapons' => $nonProficientNames->implode(', ')]),
            );
        }
    }
}
