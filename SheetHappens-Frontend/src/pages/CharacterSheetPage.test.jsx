import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as charactersApi from '../api/characters';
import * as referencesApi from '../api/references';
import { ApiError } from '../api/client';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import { raceImageOf } from '../data/raceImages';
import CharacterSheetPage from './CharacterSheetPage';

vi.mock('../api/characters');
vi.mock('../api/references');

// Shaped like CharacterResource::toArray() (see
// SheetHappens-Backend/app/Http/Resources/CharacterResource.php).
const CHARACTER = {
  id: 7,
  name: 'Kaelith Duskwhisper',
  level: 3,
  alignment: 'Chaotic Neutral',
  proficiency_bonus: 2,
  hit_points: { current: 17, max: 24 },
  race: { id: 1, name: 'Elf', speed: 30, size: 'Medium', darkvision_range: 60 },
  subrace: { id: 1, name: 'Wood Elf' },
  class: { id: 1, name: 'Rogue', hit_die: 'd8', armor_proficiencies: 'Light armor', weapon_proficiencies: 'Simple weapons, hand crossbows' },
  subclass: { id: 1, name: 'Thief' },
  background: { id: 1, name: 'Criminal', feature_name: 'Criminal Contact', feature_description: 'You have a reliable contact.' },
  fighting_style: null,
  abilities: [
    { id: 1, name: 'Strength', base_score: 10, final_score: 10, modifier: 0 },
    { id: 2, name: 'Dexterity', base_score: 15, final_score: 17, modifier: 3 },
    { id: 3, name: 'Constitution', base_score: 13, final_score: 13, modifier: 1 },
    { id: 4, name: 'Intelligence', base_score: 12, final_score: 12, modifier: 1 },
    { id: 5, name: 'Wisdom', base_score: 11, final_score: 11, modifier: 0 },
    { id: 6, name: 'Charisma', base_score: 15, final_score: 15, modifier: 2 },
  ],
  saving_throws: [
    { ability_id: 2, ability_name: 'Dexterity', is_proficient: true, modifier: 5 },
    { ability_id: 4, ability_name: 'Intelligence', is_proficient: true, modifier: 3 },
  ],
  armor_class: { value: 13, label: 'Unarmored' },
  initiative: 3,
  passive_perception: 12,
  skills: [
    { id: 1, name: 'Stealth', ability_id: 2, is_proficient: true, source: 'class', expertise: true, modifier: 7 },
    { id: 2, name: 'Acrobatics', ability_id: 2, is_proficient: false, source: null, expertise: false, modifier: 3 },
    { id: 3, name: 'Perception', ability_id: 5, is_proficient: true, source: 'background', expertise: false, modifier: 2 },
  ],
  proficiencies: {
    armor: ['Light armor'],
    weapons: ['Simple weapons', 'hand crossbows'],
    tools: ["Thieves' Tools"],
    languages: ['Common', 'Elvish'],
  },
  spellcasting: null,
  features: [
    { id: 1, name: 'Expertise', description: 'Double proficiency on two skills.', level_required: 1 },
    { id: 2, name: 'Cunning Action', description: 'Dash, Disengage or Hide as a bonus action.', level_required: 2 },
    { id: 3, name: 'Steady Aim', description: 'Not yet unlocked.', level_required: 5 },
  ],
  racial_traits: {
    features: [{ id: 10, name: 'Fey Ancestry', description: 'Advantage against being charmed.' }],
    draconic_ancestry: null,
    high_elf_cantrip: null,
  },
};

// A ledger title or group label whose own text (before its InfoTip) is
// `text` — a plain text query would also match the tooltip's own title.
function sectionTitle(text) {
  return [...document.querySelectorAll('.ledger-title, .skill-group-label')].find(
    (element) => element.firstChild?.textContent?.trim() === text,
  );
}

function renderSheetPage(id = '7') {
  return render(
    <MemoryRouter initialEntries={[`/characters/${id}`]}>
      <AuthProvider>
        <LanguageProvider>
          <Routes>
            <Route path="/characters/:id" element={<CharacterSheetPage />} />
            <Route path="/dashboard" element={<div>Dashboard page</div>} />
            <Route path="/characters/:id/edit" element={<div>Edit character page</div>} />
          </Routes>
        </LanguageProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('CharacterSheetPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("renders the character's identity and final ability scores", async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    expect(await screen.findByRole('heading', { name: 'Kaelith Duskwhisper' })).toBeInTheDocument();
    expect(screen.getByText('Elf Rogue — Thief · Level 3')).toBeInTheDocument();
    const dexterityRing = screen.getByText('DEX').closest('.ability-ring');
    expect(within(dexterityRing).getByText('17')).toBeInTheDocument();
    expect(within(dexterityRing).getByText('+3')).toBeInTheDocument();
  });

  it('shows the same faded race background art as the sample sheet, matched by race name', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    const art = await screen.findByAltText('', { selector: '.sample-sheet-race-art' });
    expect(art).toHaveAttribute('src', raceImageOf('elf'));
  });

  it('renders no race art for a race name with no matching illustration, instead of a broken image', async () => {
    charactersApi.getCharacter.mockResolvedValue({
      data: { ...CHARACTER, race: { ...CHARACTER.race, name: 'Warforged' } },
    });
    renderSheetPage();

    await screen.findByRole('heading', { name: 'Kaelith Duskwhisper' });
    expect(document.querySelector('.sample-sheet-race-art')).not.toBeInTheDocument();
  });

  it('lists the class features the API returns (level-gating happens server-side, in CharacterResource)', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    expect(await screen.findByText('Cunning Action')).toBeInTheDocument();
    const featureNames = screen.getAllByText('Expertise', { selector: '.fname' });
    expect(featureNames.length).toBeGreaterThan(0);
  });

  it('shows the source label and expertise marker on proficient skills, with the AC labeled Unarmored', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    const stealthLine = (await screen.findByText('Stealth')).closest('.skill-line');
    expect(stealthLine).toHaveClass('prof');
    expect(stealthLine).toHaveTextContent('+7');
    expect(within(stealthLine).getByText('Class')).toBeInTheDocument();
    expect(within(stealthLine).getByText('Expertise')).toBeInTheDocument();

    const acrobaticsLine = screen.getByText('Acrobatics').closest('.skill-line');
    expect(acrobaticsLine).not.toHaveClass('prof');

    const acSeal = screen.getByText('Unarmored').closest('.seal-ac');
    expect(within(acSeal).getByText('13')).toBeInTheDocument();
  });

  it('shows the merged Proficiencies & Languages card instead of a weapons list', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    expect(await screen.findByText('Proficiencies & Languages')).toBeInTheDocument();
    expect(screen.getByText('Light armor')).toBeInTheDocument();
    expect(screen.getByText("Thieves' Tools")).toBeInTheDocument();
    expect(screen.getByText('Common, Elvish')).toBeInTheDocument();
  });

  it('shows a spellcasting section for a caster and none for a non-caster', async () => {
    charactersApi.getCharacter.mockResolvedValue({
      data: {
        ...CHARACTER,
        spellcasting: {
          ability: 'Intelligence',
          save_dc: 13,
          attack_bonus: 5,
          cantrips_known: [{ id: 1, name: 'Fire Bolt', description: 'A mote of fire.' }],
          spell_slots: [{ level: 1, slots: 2 }],
          cantrips_known_count: 3,
          max_spell_level: 1,
          prepared_spell_count: 4,
          prepared_spells: [],
          spellbook: [{ id: 2, name: 'Magic Missile', level: 1, description: 'Darts of force.' }],
        },
      },
    });
    renderSheetPage();

    // The section title, not its InfoTip, whose tooltip repeats the word.
    await screen.findByText('Fire Bolt');
    expect(sectionTitle('Spellcasting')).toBeInTheDocument();
    expect(screen.getByText('Fire Bolt')).toBeInTheDocument();
    expect(screen.getByText('Magic Missile')).toBeInTheDocument();
  });

  it('shows a Dragonborn racial trait with its computed breath weapon save DC', async () => {
    charactersApi.getCharacter.mockResolvedValue({
      data: {
        ...CHARACTER,
        racial_traits: {
          features: [],
          draconic_ancestry: { name: 'Red', damage_type: 'Fire', breath_shape: 'Cone', save_ability: 'Dexterity', save_dc: 12 },
          high_elf_cantrip: null,
        },
      },
    });
    renderSheetPage();

    expect(await screen.findByText('Draconic Ancestry (Red)')).toBeInTheDocument();
    expect(screen.getByText(/Breath Weapon: Cone/)).toBeInTheDocument();
    expect(screen.getByText(/save DC 12/)).toBeInTheDocument();
  });

  it('explains where a skill proficiency comes from and when expertise doubles it', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    const stealthTooltip = within((await screen.findByText('Stealth')).closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(stealthTooltip).toHaveTextContent('Granted by your class.');
    expect(stealthTooltip).toHaveTextContent('Expertise: your proficiency bonus is doubled.');

    const perceptionTooltip = within(screen.getByText('Perception').closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(perceptionTooltip).toHaveTextContent('Granted by your background.');
    expect(perceptionTooltip).not.toHaveTextContent('Expertise');

    const acrobaticsAnchor = screen.getByText('Acrobatics').closest('.dnd-tooltip-anchor');
    expect(within(acrobaticsAnchor).getByRole('tooltip')).not.toHaveTextContent('Granted by');
  });

  it('shows each ability score breakdown in the interface language', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    const dexterityAnchor = (await screen.findByText('DEX')).closest('.dnd-tooltip-anchor');
    expect(within(dexterityAnchor).getByRole('tooltip')).toHaveTextContent('Base 15 + racial bonuses = 17');
  });

  it('explains the vitals, race pills and section titles on hover', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    const passive = (await screen.findByText('Passive Perception', { selector: '.lbl' })).closest('.dnd-tooltip-anchor');
    expect(within(passive).getByRole('tooltip')).toHaveTextContent('10 + Perception modifier');
    const speed = screen.getByText('Speed 30 ft.').closest('.dnd-tooltip-anchor');
    expect(within(speed).getByRole('tooltip')).toHaveTextContent('How far your character can move');
    const darkvision = screen.getByText('Darkvision 60 ft.').closest('.dnd-tooltip-anchor');
    expect(within(darkvision).getByRole('tooltip')).toHaveTextContent('dim light');
    expect(sectionTitle('Racial traits').querySelector('.info-tip')).toBeInTheDocument();
    expect(within(sectionTitle('Proficiencies & Languages')).getByRole('tooltip')).toHaveTextContent('armor, weapons and tools');
    expect(sectionTitle('Background').querySelector('.info-tip')).toBeInTheDocument();
  });

  it('explains the spellcasting numbers for a caster', async () => {
    charactersApi.getCharacter.mockResolvedValue({
      data: {
        ...CHARACTER,
        spellcasting: {
          ability: 'Intelligence',
          save_dc: 13,
          attack_bonus: 5,
          cantrips_known: [{ id: 1, name: 'Fire Bolt', description: 'A mote of fire.' }],
          spell_slots: [{ level: 1, slots: 2 }],
          cantrips_known_count: 3,
          max_spell_level: 1,
          prepared_spell_count: 4,
          prepared_spells: [],
          spellbook: [{ id: 2, name: 'Magic Missile', level: 1, description: 'Darts of force.' }],
        },
      },
    });
    renderSheetPage();

    const saveDc = (await screen.findByText('Spell save DC 13')).closest('.dnd-tooltip-anchor');
    expect(within(saveDc).getByRole('tooltip')).toHaveTextContent('8 + proficiency bonus + spellcasting ability modifier');
    const slots = screen.getByText('Level 1 spell slots 2').closest('.dnd-tooltip-anchor');
    expect(within(slots).getByRole('tooltip')).toHaveTextContent('long rest');
    expect(sectionTitle('Spellbook').querySelector('.info-tip')).toBeInTheDocument();
    expect(within(sectionTitle('Spellcasting')).getByRole('tooltip')).toHaveTextContent('cantrips at will');
  });

  it("highlights a hovered feature's affected stats and lists them in its tooltip", async () => {
    charactersApi.getCharacter.mockResolvedValue({
      data: {
        ...CHARACTER,
        features: [
          { id: 1, name: 'Expertise', description: 'Double proficiency on two skills.', level_required: 1, affected_stats: ['skills:expertise'] },
          {
            id: 4,
            name: 'Unarmored Defense',
            description: '10 + DEX + CON.',
            level_required: 1,
            affected_stats: ['armor_class', 'ability:Dexterity', 'saving_throw:Dexterity'],
          },
        ],
      },
    });
    renderSheetPage();

    const expertiseAnchor = (await screen.findByText('Expertise', { selector: '.fname' })).closest('.dnd-tooltip-anchor');
    expect(within(expertiseAnchor).getByRole('tooltip')).toHaveTextContent('AffectsExpertise skills');
    expect(document.querySelectorAll('.stat-highlight')).toHaveLength(0);

    fireEvent.mouseEnter(expertiseAnchor);
    // Stealth is the fixture's only expertise skill.
    expect(screen.getByText('Stealth').closest('.skill-line')).toHaveClass('stat-highlight');
    expect(screen.getByText('Perception').closest('.skill-line')).not.toHaveClass('stat-highlight');
    expect(expertiseAnchor.querySelector('.feature-item')).toHaveClass('feature-active');

    fireEvent.mouseLeave(expertiseAnchor);
    expect(document.querySelectorAll('.stat-highlight')).toHaveLength(0);

    // Keyboard focus works the same way.
    const defenseAnchor = screen.getByText('Unarmored Defense', { selector: '.fname' }).closest('.dnd-tooltip-anchor');
    fireEvent.focus(defenseAnchor);
    expect(document.querySelector('.seal-ac')).toHaveClass('stat-highlight');
    expect(screen.getByText('DEX').closest('.ability-ring')).toHaveClass('stat-highlight');
    expect(screen.getByText('STR').closest('.ability-ring')).not.toHaveClass('stat-highlight');
    expect(document.querySelector('.skill-line.stat-highlight .sname')).toHaveTextContent('Dexterity');
    expect(within(defenseAnchor).getByRole('tooltip')).toHaveTextContent('Armor ClassDexterityDexterity save');
    fireEvent.blur(defenseAnchor);
    expect(document.querySelectorAll('.stat-highlight')).toHaveLength(0);
  });

  it('highlights the hit point bar for a feature that affects hit points', async () => {
    charactersApi.getCharacter.mockResolvedValue({
      data: {
        ...CHARACTER,
        racial_traits: {
          ...CHARACTER.racial_traits,
          features: [{ id: 11, name: 'Dwarven Toughness', description: '+1 hit point per level.', affected_stats: ['hit_points'] }],
        },
      },
    });
    renderSheetPage();

    const toughnessAnchor = (await screen.findByText('Dwarven Toughness', { selector: '.fname' })).closest('.dnd-tooltip-anchor');
    const bar = screen.getByRole('meter', { name: 'Hit points' });
    expect(bar).not.toHaveClass('stat-highlight');

    fireEvent.mouseEnter(toughnessAnchor);
    expect(bar).toHaveClass('stat-highlight');
    fireEvent.mouseLeave(toughnessAnchor);
    expect(bar).not.toHaveClass('stat-highlight');
  });

  it('gives a feature without affected stats no hover, since its description is already shown', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    const feyName = await screen.findByText('Fey Ancestry', { selector: '.fname' });
    expect(feyName.closest('.dnd-tooltip-anchor')).toBeNull();
    expect(screen.getByText('Advantage against being charmed.')).toBeInTheDocument();
    fireEvent.mouseEnter(feyName);
    expect(document.querySelectorAll('.stat-highlight')).toHaveLength(0);
  });

  it("shows only a feature's affected stats in its hover, not the description printed below it", async () => {
    charactersApi.getCharacter.mockResolvedValue({
      data: {
        ...CHARACTER,
        features: [{ id: 1, name: 'Expertise', description: 'Double proficiency on two skills.', level_required: 1, affected_stats: ['skills:expertise'] }],
      },
    });
    renderSheetPage();

    const tooltip = within((await screen.findByText('Expertise', { selector: '.fname' })).closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(tooltip).toHaveTextContent('AffectsExpertise skills');
    expect(tooltip).not.toHaveTextContent('Double proficiency on two skills.');
  });

  it('lists carried weapons and flags the non-proficient ones in red', async () => {
    charactersApi.getCharacter.mockResolvedValue({
      data: {
        ...CHARACTER,
        weapons: [
          { id: 1, name: 'Rapier', category: 'martial_melee', damage_dice: '1d8', damage_type: 'piercing', quantity: 1, equipped: true, is_proficient: true },
          { id: 2, name: 'Greatsword', category: 'martial_melee', damage_dice: '2d6', damage_type: 'slashing', quantity: 1, equipped: false, is_proficient: false },
          { id: 3, name: 'Dagger', category: 'simple_melee', damage_dice: '1d4', damage_type: 'piercing', quantity: 2, equipped: false, is_proficient: true },
        ],
      },
    });
    renderSheetPage();

    const rapier = (await screen.findByText('Rapier', { exact: false })).closest('.sheet-weapon');
    expect(rapier).not.toHaveClass('not-proficient');
    expect(within(rapier).getByText('Equipped')).toBeInTheDocument();
    const greatsword = screen.getByText('Greatsword', { exact: false }).closest('.sheet-weapon');
    expect(greatsword).toHaveClass('not-proficient');
    expect(within(greatsword).getByText('Not proficient')).toBeInTheDocument();
    expect(screen.getByText('Dagger x2', { exact: false })).toBeInTheDocument();
    expect(screen.getAllByText('Not proficient')).toHaveLength(1);
  });

  it('says no weapons are carried when the list is empty', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: { ...CHARACTER, weapons: [] } });
    renderSheetPage();

    expect(await screen.findByText('No weapons carried yet.')).toBeInTheDocument();
  });

  it('shows the current and maximum hit points from the API, read-only', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    expect(await screen.findByText('17 / 24')).toBeInTheDocument();
    const bar = screen.getByRole('meter', { name: 'Hit points' });
    expect(bar).toHaveAttribute('aria-valuenow', '17');
    expect(bar).toHaveAttribute('aria-valuemax', '24');
    expect(bar).not.toHaveClass('low');
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
  });

  it('turns the hit point bar red at a quarter of the maximum or less', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: { ...CHARACTER, hit_points: { current: 6, max: 24 } } });
    renderSheetPage();

    expect(await screen.findByRole('meter', { name: 'Hit points' })).toHaveClass('low');
  });

  it('links to the edit character page', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    const user = userEvent.setup();
    renderSheetPage();

    await user.click(await screen.findByRole('link', { name: 'Edit character' }));
    expect(await screen.findByText('Edit character page')).toBeInTheDocument();
  });

  it("explains each saving throw on its own, with how its total is built", async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    // Dexterity save: DEX +3 + proficiency +2 = +5.
    const dexSave = (await screen.findByText('Dexterity', { selector: '.sname' })).closest('.dnd-tooltip-anchor');
    const dexTooltip = within(dexSave).getByRole('tooltip');
    expect(dexTooltip).toHaveTextContent('Dodge out of harm’s way');
    expect(dexTooltip).toHaveTextContent('DEX +3 + proficiency +2 = +5');
    // Intelligence save: a different explanation, INT +1 + 2 = +3.
    const intTooltip = within(screen.getByText('Intelligence', { selector: '.sname' }).closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(intTooltip).toHaveTextContent('See through illusions');
    expect(intTooltip).toHaveTextContent('INT +1 + proficiency +2 = +3');
  });

  it('explains each skill on its own, with its math, source and expertise', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    // Stealth, expertise: DEX +3 + proficiency ×2 (+4) = +7.
    const stealth = within((await screen.findByText('Stealth')).closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(stealth).toHaveTextContent('Hide, move silently');
    expect(stealth).toHaveTextContent('DEX +3 + proficiency ×2 +4 = +7');
    expect(stealth).toHaveTextContent('Granted by your class.');
    // Acrobatics, not proficient: just the ability modifier.
    const acrobatics = within(screen.getByText('Acrobatics').closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(acrobatics).toHaveTextContent('Keep your balance');
    expect(acrobatics).toHaveTextContent('DEX +3 = +3');
    expect(acrobatics).not.toHaveTextContent('proficiency');
  });

  it("lists the background's skills and tools in its hover, but not the feature already shown", async () => {
    charactersApi.getCharacter.mockResolvedValue({
      data: { ...CHARACTER, background: { ...CHARACTER.background, skills: ['Deception', 'Stealth'], tools: ["Thieves' Tools"] } },
    });
    renderSheetPage();

    // The details live on the "?" beside the Background title; the name
    // itself has no hover.
    const criminal = await screen.findByText('Criminal', { selector: '.fname' });
    expect(criminal.closest('.dnd-tooltip-anchor')).toBeNull();
    const tooltip = within(sectionTitle('Background').querySelector('.info-tip')).getByRole('tooltip');
    expect(tooltip).toHaveTextContent('What your character did before adventuring');
    const sections = [...tooltip.querySelectorAll('.dnd-tooltip-section')].map((section) => section.textContent);
    expect(sections).toEqual(['Skill proficienciesDeception, Stealth', "Tool proficienciesThieves' Tools"]);
    expect(tooltip).not.toHaveTextContent('Criminal Contact');
    expect(screen.getByText('Feature: Criminal Contact')).toBeInTheDocument();
  });

  it("gives each spell its own hover with its level, school and description, including a high elf's cantrip", async () => {
    charactersApi.getCharacter.mockResolvedValue({
      data: {
        ...CHARACTER,
        racial_traits: {
          ...CHARACTER.racial_traits,
          high_elf_cantrip: { id: 9, name: 'Minor Illusion', level: 0, school: 'Illusion', description: 'You create a sound or an image.' },
        },
        spellcasting: {
          ability: 'Intelligence',
          save_dc: 13,
          attack_bonus: 5,
          cantrips_known: [{ id: 1, name: 'Fire Bolt', level: 0, school: 'Evocation', description: 'A mote of fire.' }],
          cantrips_known_count: 3,
          spell_slots: [{ level: 1, slots: 2 }],
          max_spell_level: 1,
          prepared_spell_count: 4,
          prepared_spells: [],
          spellbook: [{ id: 2, name: 'Magic Missile', level: 1, school: 'Evocation', description: 'Three darts of force.' }],
        },
      },
    });
    renderSheetPage();

    const hoverOf = (name) => within(screen.getByText(name, { selector: '.spell-tip > span' }).closest('.spell-tip')).getByRole('tooltip');
    await screen.findByText('Fire Bolt', { selector: '.spell-tip > span' });
    expect(hoverOf('Fire Bolt')).toHaveTextContent('A mote of fire.');
    expect(hoverOf('Fire Bolt')).toHaveTextContent('Cantrip · Evocation');
    expect(hoverOf('Magic Missile')).toHaveTextContent('Three darts of force.');
    expect(hoverOf('Magic Missile')).toHaveTextContent('Level 1 · Evocation');
    expect(hoverOf('Minor Illusion')).toHaveTextContent('Cantrip · Illusion');
  });

  it('shows the background name and feature', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderSheetPage();

    expect(await screen.findByText('Criminal')).toBeInTheDocument();
    expect(screen.getByText('Feature: Criminal Contact')).toBeInTheDocument();
  });

  it("shows a not-found message for another user's character (404) without crashing", async () => {
    charactersApi.getCharacter.mockRejectedValue(new ApiError('Not found.', 404));
    renderSheetPage('999');

    expect(await screen.findByRole('alert')).toHaveTextContent("This character doesn't exist, or isn't yours.");
  });

  it('shows the API error message for a non-404 failure', async () => {
    charactersApi.getCharacter.mockRejectedValue(new ApiError('The server ran into a problem.', 500));
    renderSheetPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('The server ran into a problem.');
  });

  it('shows a generic message when the failure is not an ApiError', async () => {
    charactersApi.getCharacter.mockRejectedValue(new Error('network down'));
    renderSheetPage();

    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load this character.");
  });

  describe('spellcasting progression', () => {
    // A level 3 wizard: 4 first-level and 2 second-level slots (PHB table).
    const WIZARD = {
      ...CHARACTER,
      level: 3,
      class: { id: 5, name: 'Wizard', hit_die: 'd6', armor_proficiencies: null, weapon_proficiencies: 'Daggers' },
      spellcasting: {
        ability: 'Intelligence',
        save_dc: 13,
        attack_bonus: 5,
        cantrips_known: [{ id: 1, name: 'Fire Bolt', description: 'A mote of fire.' }],
        cantrips_known_count: 3,
        spell_slots: [
          { level: 1, slots: 4 },
          { level: 2, slots: 2 },
        ],
        max_spell_level: 2,
        prepared_spell_count: 5,
        prepared_spells: [],
        spellbook: [
          { id: 2, name: 'Magic Missile', level: 1, description: 'Darts of force.' },
          { id: 3, name: 'Shield', level: 1, description: '+5 AC.' },
          { id: 4, name: 'Misty Step', level: 2, description: 'Teleport 30 ft.' },
        ],
      },
    };

    // Reference spells: the wizard's list, one cleric-only spell and a
    // 3rd-level spell the wizard can't cast yet.
    const SPELLS = [
      { id: 1, name: 'Fire Bolt', level: 0, classes: [{ id: 5 }] },
      { id: 10, name: 'Ray of Frost', level: 0, classes: [{ id: 5 }] },
      { id: 2, name: 'Magic Missile', level: 1, classes: [{ id: 5 }] },
      { id: 11, name: 'Sleep', level: 1, classes: [{ id: 5 }] },
      { id: 12, name: 'Thunderwave', level: 1, classes: [{ id: 5 }] },
      { id: 4, name: 'Misty Step', level: 2, classes: [{ id: 5 }] },
      { id: 13, name: 'Web', level: 2, classes: [{ id: 5 }] },
      { id: 14, name: 'Fireball', level: 3, classes: [{ id: 5 }] },
      { id: 20, name: 'Bless', level: 1, classes: [{ id: 2 }] },
    ];

    const PREVIEW = {
      target_level: 4,
      unlocked_features: [],
      requires_subclass_choice: false,
      eligible_subclasses: [],
      new_spellbook_spells: 2,
      max_spell_level: 2,
      new_cantrips: 0,
      requires_ability_score_improvement: false,
    };

    it('shows the slots of every spell level and the spellbook grouped by level', async () => {
      charactersApi.getCharacter.mockResolvedValue({ data: WIZARD });
      renderSheetPage();

      expect(await screen.findByText('Level 1 spell slots 4')).toBeInTheDocument();
      expect(screen.getByText('Level 2 spell slots 2')).toBeInTheDocument();
      // Each line's visible spell names (their hover text is hidden).
      const namesOn = (label) =>
        [...screen.getByText(label).closest('p').querySelectorAll('.spell-tip > span:first-child')].map((name) => name.textContent);
      expect(namesOn('Level 1:')).toEqual(['Magic Missile', 'Shield']);
      expect(namesOn('Level 2:')).toEqual(['Misty Step']);
    });

    it('lets a wizard pick exactly two new castable spells when leveling up', async () => {
      charactersApi.getCharacter.mockResolvedValue({ data: WIZARD });
      charactersApi.getLevelPreview.mockResolvedValue(PREVIEW);
      referencesApi.getSpells.mockResolvedValue(SPELLS);
      charactersApi.levelUpCharacter.mockResolvedValue({ data: { ...WIZARD, level: 4 } });
      const user = userEvent.setup();
      renderSheetPage();

      await user.click(await screen.findByRole('button', { name: 'Level up this character' }));
      expect(await screen.findByText('New spellbook spells')).toBeInTheDocument();

      // Only unknown wizard spells of level 1-2: no cantrips, no Fireball,
      // no cleric spell, nothing already in the book.
      const choices = [...document.querySelectorAll('.modal-content .skill-check .name')].map((element) => element.textContent);
      expect(choices).toEqual(['Sleep', 'Thunderwave', 'Web']);

      await user.click(screen.getByRole('button', { name: 'Sleep' }));
      await user.click(screen.getByRole('button', { name: 'Web' }));
      expect(screen.getByRole('button', { name: 'Thunderwave' })).toBeDisabled();

      await user.click(screen.getByRole('button', { name: 'Confirm Level Up' }));

      expect(charactersApi.levelUpCharacter).toHaveBeenCalledWith(7, { spellbook_spells: [11, 13] });
      // The modal closes and the sheet shows the returned character.
      await waitFor(() => expect(screen.queryByRole('button', { name: 'Confirm Level Up' })).not.toBeInTheDocument());
    });

    it('says when a spell level has nothing left to learn', async () => {
      // Every level-1 wizard spell already known, and no level-2 spells at all
      // (e.g. a database whose spell list was never seeded past level 1).
      const known = { ...WIZARD, spellcasting: { ...WIZARD.spellcasting, spellbook: SPELLS.filter((spell) => spell.level === 1) } };
      charactersApi.getCharacter.mockResolvedValue({ data: known });
      charactersApi.getLevelPreview.mockResolvedValue({ ...PREVIEW, new_cantrips: 1 });
      referencesApi.getSpells.mockResolvedValue(SPELLS.filter((spell) => spell.level !== 2 && spell.level !== 0));
      const user = userEvent.setup();
      renderSheetPage();

      await user.click(await screen.findByRole('button', { name: 'Level up this character' }));

      expect(await screen.findByText('No level 1 spells left to learn.')).toBeInTheDocument();
      expect(screen.getByText('No level 2 spells left to learn.')).toBeInTheDocument();
      expect(screen.getByText('No cantrips left to learn.')).toBeInTheDocument();
    });

    it('asks for the missing picks instead of submitting', async () => {
      charactersApi.getCharacter.mockResolvedValue({ data: WIZARD });
      charactersApi.getLevelPreview.mockResolvedValue({ ...PREVIEW, new_cantrips: 1 });
      referencesApi.getSpells.mockResolvedValue(SPELLS);
      const user = userEvent.setup();
      renderSheetPage();

      await user.click(await screen.findByRole('button', { name: 'Level up this character' }));
      await screen.findByText('New spellbook spells');

      await user.click(screen.getByRole('button', { name: 'Sleep' }));
      await user.click(screen.getByRole('button', { name: 'Confirm Level Up' }));
      expect(screen.getByRole('alert')).toHaveTextContent('Choose 2 new spells for your spellbook.');

      await user.click(screen.getByRole('button', { name: 'Web' }));
      await user.click(screen.getByRole('button', { name: 'Confirm Level Up' }));
      expect(screen.getByRole('alert')).toHaveTextContent('Choose your new cantrip.');
      expect(charactersApi.levelUpCharacter).not.toHaveBeenCalled();
    });

    it('sends the new cantrip when the level grants one', async () => {
      charactersApi.getCharacter.mockResolvedValue({ data: WIZARD });
      charactersApi.getLevelPreview.mockResolvedValue({ ...PREVIEW, new_spellbook_spells: 0, new_cantrips: 1 });
      referencesApi.getSpells.mockResolvedValue(SPELLS);
      charactersApi.levelUpCharacter.mockResolvedValue({ data: { ...WIZARD, level: 4 } });
      const user = userEvent.setup();
      renderSheetPage();

      await user.click(await screen.findByRole('button', { name: 'Level up this character' }));
      await screen.findByText('New cantrip');
      expect(screen.queryByText('New spellbook spells')).not.toBeInTheDocument();

      // Toggling the same cantrip twice unselects it.
      await user.click(screen.getByRole('button', { name: 'Ray of Frost' }));
      await user.click(screen.getByRole('button', { name: 'Ray of Frost' }));
      await user.click(screen.getByRole('button', { name: 'Ray of Frost' }));
      await user.click(screen.getByRole('button', { name: 'Confirm Level Up' }));

      expect(charactersApi.levelUpCharacter).toHaveBeenCalledWith(7, { cantrip_id: 10 });
    });

    it('does not load the spell list for a level without spell choices', async () => {
      charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
      charactersApi.getLevelPreview.mockResolvedValue({ ...PREVIEW, new_spellbook_spells: 0, max_spell_level: null });
      const user = userEvent.setup();
      renderSheetPage();

      await user.click(await screen.findByRole('button', { name: 'Level up this character' }));
      await screen.findByRole('button', { name: 'Confirm Level Up' });

      expect(referencesApi.getSpells).not.toHaveBeenCalled();
      expect(screen.queryByText('New spellbook spells')).not.toBeInTheDocument();
    });
  });
});
