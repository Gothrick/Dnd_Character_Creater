import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import * as charactersApi from '../api/characters';
import * as referencesApi from '../api/references';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import CreateCharacterPage from './CreateCharacterPage';

vi.mock('../api/references');
vi.mock('../api/characters');

const diceRollMock = vi.fn();
vi.mock('@3d-dice/dice-box', () => ({
  default: class DiceBoxMock {
    constructor() {
      this.init = vi.fn().mockResolvedValue(undefined);
      this.roll = diceRollMock;
      this.clear = vi.fn();
    }
  },
}));

const ABILITIES = [
  { id: 1, name: 'Strength' },
  { id: 2, name: 'Dexterity' },
  { id: 3, name: 'Constitution' },
  { id: 4, name: 'Intelligence' },
  { id: 5, name: 'Wisdom' },
  { id: 6, name: 'Charisma' },
];

const RACES = [
  {
    id: 10,
    name: 'Human',
    speed: 30,
    size: 'Medium',
    darkvision_range: null,
    extra_skill_choice_count: 0,
    extra_language_choice_count: 1,
    extra_ability_choice_count: 0,
    extra_ability_choice_amount: 0,
    has_draconic_ancestry_choice: false,
    features: [],
    ability_bonuses: ABILITIES.map((ability) => ({ id: ability.id, name: ability.name, pivot: { bonus_value: 1 } })),
    subraces: [],
    languages: [{ id: 1, name: 'Common' }],
  },
  {
    id: 11,
    name: 'Dwarf',
    speed: 25,
    size: 'Medium',
    darkvision_range: 60,
    extra_skill_choice_count: 0,
    extra_language_choice_count: 0,
    extra_ability_choice_count: 0,
    extra_ability_choice_amount: 0,
    has_draconic_ancestry_choice: false,
    features: [{ id: 101, name: 'Darkvision', description: 'See in the dark.' }],
    ability_bonuses: [{ id: 3, name: 'Constitution', pivot: { bonus_value: 2 } }],
    subraces: [],
    languages: [{ id: 1, name: 'Common' }, { id: 2, name: 'Dwarvish' }],
  },
];

const CLASSES = [
  {
    id: 20,
    name: 'Fighter',
    hit_die: 'd10',
    subclass_level: 3,
    armor_proficiencies: 'All armor, shields',
    weapon_proficiencies: 'Simple, martial',
    skill_choice_count: 2,
    spellcasting_ability_id: null,
    cantrips_known_at_creation: 0,
    spellbook_spells_at_creation: 0,
    spell_slots_level_1: 0,
    has_fighting_style_choice: true,
    has_expertise_choice: false,
    expertise_choice_count: 0,
    saving_throws: [{ id: 1, name: 'Strength' }, { id: 3, name: 'Constitution' }],
    skills: [
      { id: 200, name: 'Athletics', ability_id: 1 },
      { id: 201, name: 'Perception', ability_id: 5 },
      { id: 202, name: 'Intimidation', ability_id: 6 },
    ],
    features: [{ id: 300, name: 'Second Wind', description: 'Regain hit points.', pivot: { level_required: 1, grants_asi: false } }],
    subclasses: [{ id: 400, name: 'Champion', class_id: 20, available_at_creation: true }],
    weapons: [{ id: 500, name: 'Longsword' }],
  },
  {
    id: 21,
    name: 'Cleric',
    hit_die: 'd8',
    subclass_level: 1,
    armor_proficiencies: 'Light, medium, shields',
    weapon_proficiencies: 'Simple',
    skill_choice_count: 2,
    spellcasting_ability_id: 5,
    cantrips_known_at_creation: 3,
    spellbook_spells_at_creation: 0,
    spell_slots_level_1: 2,
    has_fighting_style_choice: false,
    has_expertise_choice: false,
    expertise_choice_count: 0,
    saving_throws: [{ id: 5, name: 'Wisdom' }, { id: 6, name: 'Charisma' }],
    skills: [
      { id: 203, name: 'Religion', ability_id: 4 },
      { id: 204, name: 'Medicine', ability_id: 5 },
    ],
    features: [{ id: 301, name: 'Spellcasting', description: 'Cast divine spells.', pivot: { level_required: 1, grants_asi: false } }],
    subclasses: [
      { id: 401, name: 'Life Domain', class_id: 21, available_at_creation: true },
      { id: 402, name: 'Light Domain', class_id: 21, available_at_creation: false },
    ],
  },
];

const SKILLS = [
  { id: 200, name: 'Athletics', ability_id: 1, ability: { id: 1, name: 'Strength' } },
  { id: 201, name: 'Perception', ability_id: 5, ability: { id: 5, name: 'Wisdom' } },
  { id: 202, name: 'Intimidation', ability_id: 6, ability: { id: 6, name: 'Charisma' } },
  { id: 203, name: 'Religion', ability_id: 4, ability: { id: 4, name: 'Intelligence' } },
  { id: 204, name: 'Medicine', ability_id: 5, ability: { id: 5, name: 'Wisdom' } },
  { id: 205, name: 'Arcana', ability_id: 4, ability: { id: 4, name: 'Intelligence' } },
  { id: 206, name: 'History', ability_id: 4, ability: { id: 4, name: 'Intelligence' } },
];

// This fixture's Fighter (below) lists only the longsword as proficient, so
// the blowgun stands in for any weapon outside a class's proficiencies.
const WEAPONS = [
  { id: 500, name: 'Longsword', category: 'martial_melee', damage_dice: '1d8', damage_type: 'slashing' },
  { id: 501, name: 'Blowgun', category: 'martial_ranged', damage_dice: '1d1', damage_type: 'piercing' },
];

const BACKGROUNDS = [
  {
    id: 30,
    name: 'Hermit',
    feature_name: 'Discovery',
    feature_description: 'You made a discovery.',
    extra_language_choice_count: 0,
    tool_choice_category: null,
    skills: [{ id: 205, name: 'Arcana' }, { id: 206, name: 'History' }],
    tools: [],
  },
];

const LANGUAGES = [{ id: 1, name: 'Common' }, { id: 2, name: 'Dwarvish' }, { id: 3, name: 'Elvish' }];
const TOOLS = [];
const DRACONIC_ANCESTRIES = [];
const FIGHTING_STYLES = [{ id: 1, name: 'Dueling', description: 'Bonus to damage with one-handed weapons.' }];
const SPELLS = [];

function mockReferenceData() {
  referencesApi.getRaces.mockResolvedValue(RACES);
  referencesApi.getClasses.mockResolvedValue(CLASSES);
  referencesApi.getAbilities.mockResolvedValue(ABILITIES);
  referencesApi.getSkills.mockResolvedValue(SKILLS);
  referencesApi.getWeapons.mockResolvedValue(WEAPONS);
  referencesApi.getBackgrounds.mockResolvedValue(BACKGROUNDS);
  referencesApi.getSubraces.mockResolvedValue([]);
  referencesApi.getLanguages.mockResolvedValue(LANGUAGES);
  referencesApi.getTools.mockResolvedValue(TOOLS);
  referencesApi.getDraconicAncestries.mockResolvedValue(DRACONIC_ANCESTRIES);
  referencesApi.getFightingStyles.mockResolvedValue(FIGHTING_STYLES);
  referencesApi.getSpells.mockResolvedValue(SPELLS);
  charactersApi.validateCharacter.mockResolvedValue({ errors: {}, warnings: {} });
}

// CreateCharacterPage (and its wizard steps) read translated copy via
// useLanguage(), which needs a <LanguageProvider> ancestor; LanguageProvider
// itself reads the current user through the real (unmocked) useAuth(), so it
// needs a real <AuthProvider> too. With no stored token, AuthProvider settles
// to a logged-out guest immediately, and LanguageProvider falls back to English.
function renderPage() {
  return render(
    <AuthProvider>
      <LanguageProvider>
        <MemoryRouter initialEntries={['/create']}>
          <Routes>
            <Route path="/create" element={<CreateCharacterPage />} />
            <Route path="/characters/:id" element={<div>Character sheet page</div>} />
          </Routes>
        </MemoryRouter>
      </LanguageProvider>
    </AuthProvider>,
  );
}

async function goToStep3AsFighter(user) {
  await user.click(await screen.findByText('Human'));
  await user.click(screen.getByText('Elvish'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await user.click(await screen.findByText('Fighter'));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await screen.findByText('Assign ability scores');
}

async function goToSkillsStepAsFighter(user) {
  await goToStep3AsFighter(user);
  await user.click(screen.getByRole('button', { name: 'Continue' })); // ability scores -> background
  await screen.findByText('Choose a background');
  await user.click(screen.getByText('Hermit'));
  await user.click(screen.getByRole('button', { name: 'Continue' })); // background -> skills
  await screen.findByText('Skills & proficiencies');
}

describe('CreateCharacterPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('walks through all eight steps with point buy and creates the character', async () => {
    mockReferenceData();
    charactersApi.createCharacter.mockResolvedValue({ data: { id: 999 } });
    const user = userEvent.setup();
    renderPage();

    // Step 1: race. Human needs one extra language of choice.
    await user.click(await screen.findByText('Human'));
    await user.click(await screen.findByText('Elvish'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 2: class (Fighter — no subclass required at level 1).
    await screen.findByText('Choose a class');
    await user.click(screen.getByText('Fighter'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 3: ability scores (point buy default, every ability at 8).
    await screen.findByText('Assign ability scores');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 4: background.
    await screen.findByText('Choose a background');
    await user.click(screen.getByText('Hermit'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 5: skills — Fighter picks 2 of its 3 eligible skills; Hermit's
    // Arcana/History don't overlap, so no duplicate substitution is needed.
    await screen.findByText('Skills & proficiencies');
    await user.click(screen.getByText('Athletics'));
    await user.click(screen.getByText('Perception'));
    expect(screen.getByText('Intimidation').closest('button')).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 6: class options — Fighter must pick a fighting style.
    await screen.findByRole('heading', { name: 'Class options' });
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    await user.click(screen.getByText('Dueling'));
    // Optional starting weapons: the non-proficient one is flagged, not blocked.
    const blowgunRow = screen.getByText('Blowgun').closest('.weapon-row');
    expect(within(blowgunRow).getByText('Not proficient')).toBeInTheDocument();
    const longswordRow = screen.getByText('Longsword').closest('.weapon-row');
    expect(within(longswordRow).queryByText('Not proficient')).not.toBeInTheDocument();
    await user.click(within(longswordRow).getByRole('button', { pressed: false }));
    await user.click(within(blowgunRow).getByRole('button', { pressed: false }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 7: details.
    await screen.findByText('Character details');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    await user.type(screen.getByLabelText('Name'), 'Rook Ironhide');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 8: review — the live validate call must resolve with no errors
    // before the submit button enables.
    await screen.findByText('Review your hero');
    // The preview sheet lists both weapons and flags only the blowgun.
    expect(screen.getByText('Blowgun').closest('.sheet-weapon')).toHaveClass('not-proficient');
    expect(screen.getByText('Longsword').closest('.sheet-weapon')).not.toHaveClass('not-proficient');
    // Fighter d10 at level 1 with CON 8 + 1 (Human) = 9 → -1: 10 - 1 = 9, at full health.
    expect(screen.getByRole('meter', { name: 'Hit points' })).toHaveAttribute('aria-valuenow', '9');
    expect(screen.getByText('9 / 9')).toBeInTheDocument();
    await waitFor(() => expect(charactersApi.validateCharacter).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Create character' })).toBeEnabled());
    await user.click(screen.getByRole('button', { name: 'Create character' }));

    await waitFor(() => expect(charactersApi.createCharacter).toHaveBeenCalledTimes(1));
    const payload = charactersApi.createCharacter.mock.calls[0][0];
    expect(payload).toMatchObject({
      name: 'Rook Ironhide',
      race_id: 10,
      class_id: 20,
      subclass_id: null,
      background_id: 30,
      fighting_style_id: 1,
      ability_score_method: 'point_buy',
    });
    // Human's +1-to-everything on an 8 (point buy floor) is 9.
    expect(payload.abilities).toEqual(expect.arrayContaining(ABILITIES.map((ability) => ({ id: ability.id, base_score: 8 }))));
    expect(payload.skills).toEqual(
      expect.arrayContaining([
        { id: 200, is_proficient: true, source: 'class', expertise: false },
        { id: 201, is_proficient: true, source: 'class', expertise: false },
        { id: 205, is_proficient: true, source: 'background', expertise: false },
        { id: 206, is_proficient: true, source: 'background', expertise: false },
      ]),
    );
    expect(payload.languages).toEqual([3]); // Elvish, Human's extra language choice
    expect(payload.weapons).toEqual([
      { id: 500, quantity: 1, equipped: false },
      { id: 501, quantity: 1, equipped: false },
    ]);

    await waitFor(() => expect(screen.getByText('Character sheet page')).toBeInTheDocument());
  }, 20000);

  it('keeps Continue disabled on step 1 until a race is chosen, and step 2 until a class is chosen', async () => {
    mockReferenceData();
    const user = userEvent.setup();
    renderPage();

    await screen.findByText('Human');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();

    await user.click(screen.getByText('Dwarf'));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByText('Choose a class');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });

  it('requires an extra language choice for Human before continuing past race', async () => {
    mockReferenceData();
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByText('Human'));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();

    await user.click(screen.getByText('Elvish'));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  it("requires a subclass choice for a class whose subclass_level is 1 (Cleric) before continuing", async () => {
    mockReferenceData();
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByText('Human'));
    await user.click(screen.getByText('Elvish'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await user.click(await screen.findByText('Cleric'));
    expect(await screen.findByText("Choose Cleric's specialty")).toBeInTheDocument();
    // Only Life Domain is available_at_creation — Light Domain must not
    // even be offered as an option.
    expect(screen.queryByText('Light Domain')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();

    await user.click(screen.getByText('Life Domain'));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  it('point buy: increasing a score spends points from the pool and updates its modifier', async () => {
    mockReferenceData();
    const user = userEvent.setup();
    renderPage();
    await goToStep3AsFighter(user);

    expect(screen.getByText('27')).toBeInTheDocument(); // full pool, everything at 8

    const strengthRow = screen.getByText('Strength').closest('.ability-row');
    await user.click(within(strengthRow).getByRole('button', { name: 'Increase Strength' }));

    expect(within(strengthRow).getByText('9')).toBeInTheDocument();
    expect(within(strengthRow).getByText('-1')).toBeInTheDocument(); // modifier of a 9
    expect(screen.getByText('26')).toBeInTheDocument(); // 9 costs 1 point
  });

  it('standard array: requires all six abilities assigned before continuing', async () => {
    mockReferenceData();
    const user = userEvent.setup();
    renderPage();
    await goToStep3AsFighter(user);

    await user.click(screen.getByRole('tab', { name: 'Standard array' }));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();

    const selects = screen.getAllByRole('combobox');
    await selects.reduce(
      (previous, select) => previous.then(() => user.selectOptions(select, select.querySelectorAll('option')[1])),
      Promise.resolve(),
    );

    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  it('clears previously chosen class skills when the class is changed', async () => {
    mockReferenceData();
    const user = userEvent.setup();
    renderPage();

    await goToStep3AsFighter(user);
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await screen.findByText('Choose a background');
    await user.click(screen.getByText('Hermit'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await screen.findByText('Skills & proficiencies');
    await user.click(screen.getByText('Athletics'));
    await user.click(screen.getByText('Perception'));

    // Back to class step, switch to Cleric (a different eligible-skill list).
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await screen.findByText('Choose a class');
    await user.click(screen.getByText('Cleric'));
    await user.click(screen.getByText('Life Domain'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByText('Assign ability scores');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    // Background choice (Hermit) persisted across the back-navigation.
    await screen.findByText('Choose a background');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByText('Skills & proficiencies');
    expect(screen.getByText('Religion').closest('button')).not.toHaveClass('checked');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });

  it('the Back button returns to the previous step', async () => {
    mockReferenceData();
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByText('Human'));
    await user.click(screen.getByText('Elvish'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await screen.findByText('Choose a class');

    await user.click(screen.getByRole('button', { name: 'Back' }));

    expect(await screen.findByText('Choose a race')).toBeInTheDocument();
  });

  it('keeps Continue disabled on the details step until a name is entered', async () => {
    mockReferenceData();
    const user = userEvent.setup();
    renderPage();
    await goToSkillsStepAsFighter(user);

    await user.click(screen.getByText('Athletics'));
    await user.click(screen.getByText('Perception'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByRole('heading', { name: 'Class options' });
    await user.click(screen.getByText('Dueling'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByText('Character details');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    expect(charactersApi.createCharacter).not.toHaveBeenCalled();
  });

  it('shows a load error instead of the wizard when reference data fails to fetch', async () => {
    mockReferenceData();
    referencesApi.getRaces.mockRejectedValue(new ApiError('The server ran into a problem.', 500));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('The server ran into a problem.');
    expect(screen.queryByText('Choose a race')).not.toBeInTheDocument();
  });

  it('dice roll: requires a roll and a full assignment before continuing', async () => {
    mockReferenceData();
    diceRollMock.mockResolvedValue(
      [18, 12, 9, 15, 6, 10].flatMap((total, groupId) => [
        { groupId, value: 1 },
        { groupId, value: total - 2 },
        { groupId, value: 1 },
        { groupId, value: 1 },
      ]),
    );
    const user = userEvent.setup();
    renderPage();
    await goToStep3AsFighter(user);

    await user.click(screen.getByRole('tab', { name: 'Dice roll' }));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Roll for scores' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Roll for scores' })).toBeDisabled());
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();

    const selects = screen.getAllByRole('combobox');
    await selects.reduce(
      (previous, select) => previous.then(() => user.selectOptions(select, select.querySelectorAll('option')[1])),
      Promise.resolve(),
    );

    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  it('shows the API error message when character creation fails, without navigating away', async () => {
    mockReferenceData();
    charactersApi.createCharacter.mockRejectedValue(new ApiError('The name field is required.', 422));
    const user = userEvent.setup();
    renderPage();
    await goToSkillsStepAsFighter(user);

    await user.click(screen.getByText('Athletics'));
    await user.click(screen.getByText('Perception'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByRole('heading', { name: 'Class options' });
    await user.click(screen.getByText('Dueling'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByText('Character details');
    await user.type(screen.getByLabelText('Name'), 'Doomed Hero');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByText('Review your hero');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Create character' })).toBeEnabled());
    await user.click(screen.getByRole('button', { name: 'Create character' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('The name field is required.');
    expect(screen.queryByText('Character sheet page')).not.toBeInTheDocument();
  });
});
