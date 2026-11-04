# REST API

All routes below are prefixed with `/api`. Protected routes require a
Sanctum token in the `Authorization: Bearer <token>` header.

## User account

A user can only act on their own account: targeting another id returns
`403`.

| Method | Route | Role |
| --- | --- | --- |
| `PATCH` | `/users/{user}` | Update the profile (settings page) |
| `DELETE` | `/users/{user}` | Delete the account and its characters |

`PATCH` requires `name` and `email` (unique); `home_table` (usual game
table, 255 chars max) is optional and can be cleared with `null`. An
optional `password` must come with `password_confirmation` and the current
`current_password` (otherwise `422`). The response is `{ "user": { ... } }`.

`DELETE` requires `current_password` (otherwise `422`), revokes the
account's tokens, and responds `204`.

### Preferences

| Method | Route | Role |
| --- | --- | --- |
| `PATCH` | `/users/{user}/preferences` | Creates or updates interface preferences |

A dedicated row (`user_preferences`, 1-1 relation), separate from the
profile, created on first call. `theme` and `language` are both optional
(`sometimes`): only the fields sent are changed, others keep their current
value; sending `null` clears a field. Accepted values: `theme` among
`parchment-day`, `ink-crimson`, `moonlit-grove`, `arcane-night` (see
`UserPreference::THEMES`); `language` among `en`, `fr` (see
`UserPreference::LANGUAGES`). A value outside the list returns `422`. The
response is `{ "preferences": { ... } }`.

Preferences are also returned with the profile (`user.preferences` key,
`null` if none has been saved yet) by `POST /auth/register`,
`POST /auth/login`, `GET /auth/me` and `PATCH /users/{user}`, so they stay
available without an extra call, including after a profile update.

Adding a future preference (e.g. `date_format`): a migration adding a
nullable column to `user_preferences`, the matching entry in
`UserPreference::THEMES`/a new accepted-values constant, and the
validation rule in `UpdateUserPreferencesRequest` — the `users` table is
untouched.

## Characters

Characters are always filtered by the authenticated user. A character
belonging to another user is therefore presented as non-existent (`404`).

Character creation follows the 2014 Player's Handbook, levels 1-5 only,
for 5 classes (Barbarian, Cleric, Fighter, Wizard, Rogue) and 9 races
(Dwarf, Elf, Halfling, Human, Dragonborn, Gnome, Half-Elf, Half-Orc,
Tiefling) with their subraces. Only the **player's choices** are stored;
everything derivable (ability modifiers, AC, saving throw/skill bonuses,
spell DC/attack, passive perception, a race's fixed languages, a
background's fixed tool grants, a Life Domain cleric's always-prepared
spells) is computed by `App\Support\CharacterCalculator` and
`CharacterResource` from the reference data, never stored on the
character. Starting equipment/gold, inventory, weapon attack rows,
multiclassing, and level-up are out of scope for creation (level-up
already exists separately, see below). Hit points aren't chosen at
creation either: a new character starts at its maximum (see "Hit points"
below).

| Method | Route | Role |
| --- | --- | --- |
| `GET` | `/characters` | Paginated list of the user's characters |
| `POST` | `/characters` | Create a character |
| `POST` | `/characters/validate` | Dry-run validation (no persistence) |
| `GET` | `/characters/{character}` | Show a character |
| `PATCH`/`PUT` | `/characters/{character}` | Update a character |
| `DELETE` | `/characters/{character}` | Delete a character |
| `POST` | `/characters/{character}/level-up` | Level up a character |
| `GET` | `/characters/{character}/level-preview` | Preview the next level's choices |

### `POST /characters` payload

```jsonc
{
  "name": "Arannis",                    // required
  "race_id": 1,                          // required
  "subrace_id": 3,                       // required only if the race has subraces
  "class_id": 2,                         // required
  "subclass_id": 5,                      // required only when the class picks a subclass at level 1 (only Cleric today, Life Domain only)
  "background_id": 4,                    // required
  "alignment": "Lawful Good",            // optional
  "appearance": "...",                   // optional free text
  "personality_traits": "...",           // optional
  "ideals": "...", "bonds": "...", "flaws": "...", // optional

  "ability_score_method": "point_buy",   // required: standard_array | point_buy | roll | manual
  "abilities": [{ "id": 1, "base_score": 15 }, /* all 6, pre-racial-bonus */],

  "draconic_ancestry_id": 7,             // required only for Dragonborn
  "high_elf_cantrip_id": 42,             // required only for a High Elf subrace
  "half_elf_ability_bonus_ability_ids": [2, 5], // required only for Half-Elf (the 2 abilities getting +1, excluding the fixed CHA+2)
  "fighting_style_id": 3,                // required only for Fighter

  "skills": [
    { "id": 10, "is_proficient": true, "source": "race", "expertise": false },
    { "id": 11, "is_proficient": true, "source": "class", "expertise": false },
    { "id": 12, "is_proficient": true, "source": "background", "expertise": false }
  ],
  "expertise_tool_id": 1,                // Rogue only, alternative to a 2nd expertise skill

  "languages": [3],                      // extra languages only (Human/Half-Elf/High Elf/background choices)
  "tools": [8],                          // background "one of category" tool choices only
  "cantrips": [20, 21, 22],              // Cleric/Wizard
  "spellbook_spells": [30, 31, 32, 33, 34, 35], // Wizard only

  "weapons": [{ "id": 1, "quantity": 2, "equipped": true }] // optional; non-proficient weapons are allowed (warning only)
}
```

`level` defaults to 1 and accepts 1-5 on update. `current_hp` is accepted
on update only (see "Hit points" below). A subclass must belong to
the selected class and, for classes that pick one at level 1, must be
`available_at_creation` (only Life Domain among the Cleric domains today).
`skills` must cover exactly the race's free skill choices (0 except
Half-Elf's 2), the class's `skill_choice_count` (2, or 4 for Rogue), and
the background's 2 fixed skills — substituted for a different skill when a
background skill duplicates one already granted by race/class. Every rule
in this list, plus the 5-characters-per-account cap, is enforced by
`App\Support\CharacterRuleValidator`, shared between `POST /characters`
(which turns violations into a `422`) and `POST /characters/validate`.

### `POST /characters/validate`

Same payload shape as `POST /characters`, but never persists and always
responds `200` with:

```json
{ "errors": { "field": ["message"] }, "warnings": { "field": ["message"] } }
```

Errors block saving (used by the wizard's Review step to gate the final
submit); warnings (a low key ability score, manually-entered scores, non-proficient weapons) don't.

Message text is rendered in the authenticated user's `UserPreference::language`
(`en`/`fr`, falling back to `config('app.locale')` when unset), applied by the
`SetLocaleFromUser` middleware on every route behind `auth:sanctum`. The
translated strings live in `lang/{en,fr}/character_rules.php`.

### Character response shape

Responses use a `data` envelope and include: `race`/`subrace`,
`class`/`subclass`, `background` (with its feature and the `skills` and
fixed `tools` it grants, by name), `fighting_style`; `abilities` (each with
`base_score`, `final_score`, `modifier`); `saving_throws` (all six abilities, each with `is_proficient`;
the proficiency bonus is only added to proficient ones); `armor_class`
(`{ "value": 15, "label": "Unarmored" }`, computed as 10+DEX, or
10+DEX+CON for Barbarian's Unarmored Defense); `initiative`;
`passive_perception`; `skills` (all skills, not only proficient ones, each
with `is_proficient`, `source` and `expertise`);
`proficiencies` (`{ armor, weapons, tools, languages }`, merged from race,
class and background; `weapons` is the class summary followed by any
racial weapon training, e.g. a Dwarf's "Battleaxe"); `weapons` (the carried
weapons, each with `quantity`, `equipped` and `is_proficient`, see
"Weapon proficiencies" below);
`spellcasting` (`null` for non-casters; otherwise ability, save DC, attack
bonus, `cantrips_known` and `cantrips_known_count`, `spell_slots` as
`[{ "level": 1, "slots": 4 }, …]`, `max_spell_level`,
`prepared_spell_count`, `prepared_spells` (Life Domain spells, marked
`always_prepared`), and the Wizard's `spellbook`; every spell listed there,
and a High Elf's `racial_traits.high_elf_cantrip`, is
`{ id, name, level, school, description }`; see "Spellcasting
progression" below); `features` (level-gated class features); `racial_traits`
(race/subrace features, plus a Dragonborn's structured
`draconic_ancestry` with its computed breath weapon save DC).

Every class feature and racial trait also has `affected_stats`: the sheet
statistics it changes, used by the frontend to highlight them while the
feature is hovered (e.g. Unarmored Defense →
`["armor_class", "ability:Dexterity", "ability:Constitution"]`, Danger
Sense → `["saving_throw:Dexterity"]`). It's `[]` for a feature with no
effect on a displayed statistic. Keys: `ability:<Ability>`,
`saving_throw:<Ability>`, `skill:<Skill>`, `abilities`, `saving_throws`,
`skills:expertise`, `skills:race`, `armor_class`, `initiative`,
`passive_perception`, `speed`, `darkvision`, `hit_points`,
`spellcasting`, `proficiencies`. The mapping is seeded from the PHB by
`FeatureAffectedStatsSeeder`; the reference endpoints expose the same
`affected_stats` on each feature.

### Level-up

| Method | Route | Role |
| --- | --- | --- |
| `POST` | `/characters/{character}/level-up` | Applies the next level |
| `GET` | `/characters/{character}/level-preview` | Previews what the next level unlocks |

`POST` accepts `subclass_id` (required only the level a class first picks
one), `ability_increases` (`[{ "ability_id", "amount" }]`, required only
on an Ability Score Improvement level, must total 2 split as +2/one or
+1/two, and no ability may exceed 20), `spellbook_spells` (Wizard only:
exactly 2 spell ids) and `cantrip_id` (only when a new cantrip is learned);
see "Spellcasting progression" below. Level is capped at 5. It responds
with the full character, like `GET /characters/{character}`.
`GET` returns `{ target_level, unlocked_features, requires_subclass_choice,
eligible_subclasses, new_spellbook_spells, max_spell_level, new_cantrips,
requires_ability_score_improvement }`, or
`{ current_level, max_level_reached: true }` at the cap.

### Spellcasting progression

Clerics and Wizards follow the PHB full-caster tables
(`CharacterCalculator`):

| Level | Slots (1st / 2nd / 3rd) | Cantrips known |
| --- | --- | --- |
| 1 | 2 / – / – | 3 |
| 2 | 3 / – / – | 3 |
| 3 | 4 / 2 / – | 3 |
| 4 | 4 / 3 / – | 4 |
| 5 | 4 / 3 / 2 | 4 |

- Prepared spell count: spellcasting ability modifier + level, minimum 1.
- Life Domain spells (`DomainSpells`, always prepared): Bless and Cure
  Wounds at level 1, Lesser Restoration and Spiritual Weapon at 3, Beacon
  of Hope and Revivify at 5.
- At each level-up a Wizard adds exactly 2 spells to the spellbook: wizard
  spells of level 1 to the new `max_spell_level`, not already known.
- At level 4 a Cleric or Wizard learns exactly 1 new cantrip from the class
  list (`cantrip_id`), not already known.
- A choice sent when it isn't due (spellbook spells for a Cleric, a cantrip
  at another level) is a `422`, like a missing one.
- The spell list is seeded up to 3rd level by `SpellSeeder`.

Level-up raises the maximum hit points (see below).

### Hit points

Every character response includes `hit_points: { "current": 12, "max": 12 }`.

- `max` is never stored: `Character::maxHitPoints()` computes it with the
  PHB's fixed value per level (`CharacterCalculator::maxHitPoints`): the
  full hit die at level 1, then `die / 2 + 1` for every later level, each
  level adding the final Constitution modifier and +1 for a Hill Dwarf
  (Dwarven Toughness). A level never grants less than 1 hit point.
- `current` is the stored `current_hp`, or `max` while it is `null`
  (full health, the default for a new character), never above `max`.
- `current_hp` only changes through `PATCH /characters/{character}`
  (the frontend's edit character page): an integer from 0 to the
  character's current `max` (otherwise `422`), or `null` to reset to full.
- Level-up adds the gained maximum to a stored `current_hp`, so a wounded
  character keeps its damage. A Constitution ASI raises the maximum for
  every level. A character at full health (`null`) stays at full.

## Reference data

These read-only resources feed the creation wizard and are available to
authenticated users:

`GET /references/races`, `/subraces`, `/classes`, `/subclasses`,
`/backgrounds`, `/abilities`, `/skills`, `/features`, `/languages`,
`/tools`, `/draconic-ancestries`, `/fighting-styles`, `/spells`,
`/weapons`.

Useful relations are eager-loaded in the response (e.g. a race's
subraces/ability bonuses/languages, a class's spellcasting ability and
spell list, a background's fixed skills/tools, a spell's classes). Classes,
races and subraces also include `weapons`: the weapons they grant
proficiency with.

## Weapon proficiencies

A character is proficient with a weapon when its class, race or subrace
grants it (`class_weapon`, `race_weapon`, `subrace_weapon`, seeded by
`WeaponProficiencySeeder` from the PHB):

- Classes: Barbarian and Fighter all simple and martial weapons; Cleric
  simple weapons; Rogue simple weapons plus hand crossbow, longsword,
  rapier, shortsword; Wizard dagger, dart, sling, quarterstaff, light
  crossbow.
- Races: Dwarf (Dwarven Combat Training) battleaxe, handaxe, light hammer,
  warhammer. Subraces: High Elf and Wood Elf (Elf Weapon Training)
  longsword, shortsword, shortbow, longbow; Drow rapier, shortsword, hand
  crossbow.

Carrying a weapon without proficiency is allowed, as in the PHB (the
attack roll just doesn't add the proficiency bonus): the character
response marks it `is_proficient: false`, and `POST /characters/validate`
returns a `weapons` warning (never an error) listing those weapons. The
frontend shows them in red.
