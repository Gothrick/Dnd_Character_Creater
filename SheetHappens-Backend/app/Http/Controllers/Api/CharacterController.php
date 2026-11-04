<?php

namespace App\Http\Controllers\Api;

use App\Actions\LevelUpCharacterAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\LevelUpCharacterRequest;
use App\Http\Requests\StoreCharacterRequest;
use App\Http\Requests\UpdateCharacterRequest;
use App\Http\Resources\CharacterResource;
use App\Models\Character;
use App\Models\User;
use App\Support\CharacterRuleValidator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class CharacterController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $character = $this->ownedCharacters($request)
            ->with($this->relations())
            ->paginate($request->integer('per_page', 15));

        return CharacterResource::collection($character);
    }

    public function store(StoreCharacterRequest $request): JsonResponse
    {
        $data = $request->validated();
        /** @var User $user */
        $user = $request->user();
        $character = DB::transaction(function () use ($user, $data): Character {
            $character = $user->characters()->create($this->attributes($data));
            $this->syncRelations($character, $data);

            return $character;
        });

        return (new CharacterResource($character->fresh()->load($this->relations())))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Request $request, int $character): CharacterResource
    {
        return new CharacterResource(
            $this->ownedCharacters($request)->with($this->relations())->findOrFail($character),
        );
    }

    public function update(UpdateCharacterRequest $request, int $character): CharacterResource
    {
        $data = $request->validated();
        $model = $this->ownedCharacters($request)->findOrFail($character);
        DB::transaction(function () use ($model, $data): void {
            $model->update($this->attributes($data));
            $this->syncRelations($model, $data);
        });

        return new CharacterResource($model->fresh()->load($this->relations()));
    }

    public function destroy(Request $request, int $character): JsonResponse
    {
        $this->ownedCharacters($request)->findOrFail($character)->delete();

        return response()->json(null, 204);
    }

    /**
     * Dry-run creation validation: runs the exact same CharacterRuleValidator
     * as `store()`, but always responds 200 with both errors and warnings
     * instead of throwing, so the wizard's Review step can render both
     * together without first triggering a hard failure.
     */
    public function validateDraft(Request $request, CharacterRuleValidator $validator): JsonResponse
    {
        /** @var User|null $user */
        $user = $request->user();

        return response()->json($validator->evaluate($request->all(), $user));
    }

    public function levelUp(LevelUpCharacterRequest $request, LevelUpCharacterAction $action, int $character): CharacterResource
    {
        $model = $this->ownedCharacters($request)->findOrFail($character);

        // Full relations, like show(): the sheet replaces its data with this
        // response, so anything missing here would vanish until a reload.
        return new CharacterResource($action->execute($model, $request->validated())->load($this->relations()));
    }

    public function levelPreview(Request $request, LevelUpCharacterAction $action, int $character): JsonResponse
    {
        $model = $this->ownedCharacters($request)->findOrFail($character);

        return response()->json($action->preview($model));
    }

    /**
     * @return Builder<Character>
     */
    private function ownedCharacters(Request $request): Builder
    {
        /** @var User $user */
        $user = $request->user();

        return $user->ownedCharacters();
    }

    /**
     * @return array<int, string>
     */
    private function relations(): array
    {
        return [
            'race.abilityBonuses', 'race.features', 'race.languages', 'race.weapons',
            'subrace.abilityBonuses', 'subrace.features', 'subrace.weapons',
            'characterClass.savingThrows', 'characterClass.features', 'characterClass.spellcastingAbility', 'characterClass.weapons',
            'subclass', 'background.skills', 'background.tools',
            'draconicAncestry.saveAbility', 'highElfCantrip', 'fightingStyle',
            'abilities', 'abilityBonusChoices', 'skills.ability', 'weapons',
            'languages', 'tools', 'spells',
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data): array
    {
        return collect($data)->except($this->relationInputKeys())->all();
    }

    /**
     * @return array<int, string>
     */
    private function relationInputKeys(): array
    {
        return [
            'abilities', 'skills', 'weapons', 'languages', 'tools',
            'cantrips', 'spellbook_spells', 'half_elf_ability_bonus_ability_ids',
        ];
    }

    /**
     * `$data` is StoreCharacterRequest/UpdateCharacterRequest-validated
     * input, so every relation key present is a list of the shape below.
     *
     * @param  array{
     *     abilities?: array<int, array{id: int, base_score: int}>,
     *     half_elf_ability_bonus_ability_ids?: array<int, int>,
     *     skills?: array<int, array{id: int, is_proficient: bool, source?: string, expertise?: bool}>,
     *     weapons?: array<int, array{id: int, quantity?: int, equipped?: bool}>,
     *     languages?: array<int, int>,
     *     tools?: array<int, int>,
     *     cantrips?: array<int, int>,
     *     spellbook_spells?: array<int, int>,
     * }  $data
     */
    private function syncRelations(Character $character, array $data): void
    {
        if (array_key_exists('abilities', $data)) {
            $character->abilities()->sync(
                collect($data['abilities'])->mapWithKeys(
                    fn (array $ability): array => [$ability['id'] => ['base_score' => $ability['base_score']]],
                )->all(),
            );
        }

        if (array_key_exists('half_elf_ability_bonus_ability_ids', $data)) {
            $character->abilityBonusChoices()->sync($data['half_elf_ability_bonus_ability_ids']);
        }

        if (array_key_exists('skills', $data)) {
            $character->skills()->sync(
                collect($data['skills'])->mapWithKeys(
                    fn (array $skill): array => [$skill['id'] => [
                        'is_proficient' => $skill['is_proficient'],
                        'source' => $skill['source'] ?? null,
                        'expertise' => $skill['expertise'] ?? false,
                    ]],
                )->all(),
            );
        }

        if (array_key_exists('weapons', $data)) {
            $character->weapons()->sync(
                collect($data['weapons'])->mapWithKeys(
                    fn (array $weapon): array => [$weapon['id'] => [
                        'quantity' => $weapon['quantity'] ?? 1,
                        'equipped' => $weapon['equipped'] ?? false,
                    ]],
                )->all(),
            );
        }

        if (array_key_exists('languages', $data)) {
            $character->languages()->sync($data['languages']);
        }

        if (array_key_exists('tools', $data)) {
            $character->tools()->sync($data['tools']);
        }

        if (array_key_exists('cantrips', $data) || array_key_exists('spellbook_spells', $data)) {
            $spellIds = collect($data['cantrips'] ?? [])->merge($data['spellbook_spells'] ?? [])->unique()->values();
            $character->spells()->sync($spellIds);
        }
    }
}
