// Eight-step character creation wizard — ported from #page-create in the
// mock-up, wired to the real backend instead of the mock-up's inline
// RACES/CLASSES arrays. See src/lib/characterRules.js and
// src/lib/abilityScoreMethods.js for the PHB math this page leans on.
//
// State is grouped into one object per step (RaceStep/BackgroundStep/
// SkillsStep/ClassOptionsStep/DetailsStep each own a `..._STEP_DEFAULT_VALUE`
// shape and hand back a full replacement value on every change, including
// resetting their own dependent sub-choices) rather than one useState per
// leaf field — that grouping, not a reducer, is what keeps this
// significantly larger state surface (race sub-choices, background grants,
// skill-duplicate resolution, expertise, spells) readable.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCharacter, validateCharacter } from '../api/characters';
import {
  getAbilities,
  getBackgrounds,
  getClasses,
  getDraconicAncestries,
  getFightingStyles,
  getLanguages,
  getRaces,
  getSkills,
  getSpells,
  getSubraces,
  getTools,
  getWeapons,
} from '../api/references';
import { ApiError } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { defaultScoresForMethod, unassignedPoolValues, unassignedStandardArrayValues } from '../lib/abilityScoreMethods';
import {
  abilityModifier,
  applyAllAbilityBonuses,
  armorClass as computeArmorClass,
  breathWeaponSaveDc,
  hitDieFaces,
  maxHitPoints,
  passivePerception as computePassivePerception,
  preparedSpellCount,
  proficiencyBonus,
  skillModifier,
  spellAttackBonus,
  spellSaveDc,
  splitBackgroundSkills,
} from '../lib/characterRules';
import StepRail from '../components/wizard/StepRail';
import RaceStep, { RACE_STEP_DEFAULT_VALUE } from '../components/wizard/RaceStep';
import ClassStep from '../components/wizard/ClassStep';
import AbilityScoreStep from '../components/wizard/AbilityScoreStep';
import BackgroundStep, { BACKGROUND_STEP_DEFAULT_VALUE } from '../components/wizard/BackgroundStep';
import SkillsStep, { SKILLS_STEP_DEFAULT_VALUE } from '../components/wizard/SkillsStep';
import ClassOptionsStep, { CLASS_OPTIONS_STEP_DEFAULT_VALUE } from '../components/wizard/ClassOptionsStep';
import DetailsStep, { DETAILS_STEP_DEFAULT_VALUE } from '../components/wizard/DetailsStep';
import ReviewStep from '../components/wizard/ReviewStep';

const STEP_KEYS = [
  { number: 1, key: 'race' },
  { number: 2, key: 'class' },
  { number: 3, key: 'abilityScores' },
  { number: 4, key: 'background' },
  { number: 5, key: 'skills' },
  { number: 6, key: 'classOptions' },
  { number: 7, key: 'details' },
  { number: 8, key: 'review' },
];

/**
 * Finds the id of an ability from its English name.
 *
 * @param {object[]} abilities - The abilities from the reference data.
 * @param {string} name - Ability name, e.g. "Dexterity".
 * @returns {number|null} The ability id, or null if not found.
 */
function abilityIdByName(abilities, name) {
  return abilities.find((ability) => ability.name === name)?.id ?? null;
}

/**
 * Character creation wizard (/create), in eight steps: race, class, ability scores, background,
 * skills, class options, details and review. Loads the reference data, keeps each step's state,
 * shows a live sheet preview, validates with the backend and creates the character.
 *
 * @returns {JSX.Element} The creation wizard.
 */
export default function CreateCharacterPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [reference, setReference] = useState(null);
  const [loadError, setLoadError] = useState(null);

  const [step, setStep] = useState(1);
  const [race, setRace] = useState(RACE_STEP_DEFAULT_VALUE);
  const [classId, setClassId] = useState(null);
  const [subclassId, setSubclassId] = useState(null);
  const [method, setMethod] = useState('point_buy');
  const [baseScores, setBaseScores] = useState({});
  const [dicePool, setDicePool] = useState(null);
  const [background, setBackground] = useState(BACKGROUND_STEP_DEFAULT_VALUE);
  const [skillsValue, setSkillsValue] = useState(SKILLS_STEP_DEFAULT_VALUE);
  const [classOptions, setClassOptions] = useState(CLASS_OPTIONS_STEP_DEFAULT_VALUE);
  const [details, setDetails] = useState(DETAILS_STEP_DEFAULT_VALUE);

  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validation, setValidation] = useState({ errors: {}, warnings: {} });
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getRaces(),
      getClasses(),
      getAbilities(),
      getSkills(),
      getWeapons(),
      getBackgrounds(),
      getSubraces(),
      getLanguages(),
      getTools(),
      getDraconicAncestries(),
      getFightingStyles(),
      getSpells(),
    ])
      .then(([races, classes, abilities, skills, weapons, backgrounds, subraces, languages, tools, draconicAncestries, fightingStyles, spells]) => {
        if (cancelled) return;
        setReference({ races, classes, abilities, skills, weapons, backgrounds, subraces, languages, tools, draconicAncestries, fightingStyles, spells });
        setBaseScores(defaultScoresForMethod('point_buy', abilities.map((ability) => ability.id)));
      })
      .catch((error) => {
        if (cancelled) return;
        // Stored raw (not translated) so a later language change doesn't
        // need this effect to depend on `t` and re-fetch reference data on
        // every language switch; the message is resolved at render time.
        setLoadError(error instanceof ApiError ? error : new Error('generic'));
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedRace = useMemo(() => reference?.races.find((r) => r.id === race.raceId) ?? null, [reference, race.raceId]);
  const selectedSubrace = useMemo(
    () => selectedRace?.subraces?.find((subrace) => subrace.id === race.subraceId) ?? null,
    [selectedRace, race.subraceId],
  );
  const selectedClass = useMemo(() => reference?.classes.find((klass) => klass.id === classId) ?? null, [reference, classId]);
  const availableSubclasses = useMemo(
    () => (selectedClass?.subclasses ?? []).filter((subclass) => subclass.available_at_creation),
    [selectedClass],
  );
  const selectedSubclass = useMemo(
    () => availableSubclasses.find((subclass) => subclass.id === subclassId) ?? null,
    [availableSubclasses, subclassId],
  );
  const selectedBackground = useMemo(
    () => reference?.backgrounds.find((candidate) => candidate.id === background.backgroundId) ?? null,
    [reference, background.backgroundId],
  );
  const needsSubclassNow = selectedClass !== null && selectedClass.subclass_level === 1;
  // Which weapons the class and racial weapon training cover, straight from
  // the reference data (the backend owns these lists — see
  // WeaponProficiencySeeder); anything else is flagged, not blocked.
  const proficientWeaponIds = useMemo(
    () => [
      ...new Set(
        [...(selectedClass?.weapons ?? []), ...(selectedRace?.weapons ?? []), ...(selectedSubrace?.weapons ?? [])].map(
          (weapon) => weapon.id,
        ),
      ),
    ],
    [selectedClass, selectedRace, selectedSubrace],
  );

  const finalScores = useMemo(
    () => (reference ? applyAllAbilityBonuses(baseScores, selectedRace, selectedSubrace, race.halfElfAbilityBonusAbilityIds) : baseScores),
    [baseScores, selectedRace, selectedSubrace, race.halfElfAbilityBonusAbilityIds, reference],
  );
  const modifiers = useMemo(() => {
    const result = {};
    Object.entries(finalScores).forEach(([abilityId, score]) => {
      result[abilityId] = abilityModifier(score);
    });
    return result;
  }, [finalScores]);

  const dexModifier = reference ? modifiers[abilityIdByName(reference.abilities, 'Dexterity')] ?? 0 : 0;
  const conModifier = reference ? modifiers[abilityIdByName(reference.abilities, 'Constitution')] ?? 0 : 0;
  const wisModifier = reference ? modifiers[abilityIdByName(reference.abilities, 'Wisdom')] ?? 0 : 0;
  const profBonus = proficiencyBonus(1);

  const armorClassValue = selectedClass
    ? computeArmorClass({
        className: selectedClass.name,
        dexterityModifier: dexModifier,
        constitutionModifier: conModifier,
        wisdomModifier: wisModifier,
        classFeatures: selectedClass.features,
      })
    : 10 + dexModifier;

  /**
   * Switches the ability score method and resets the scores and dice to that method's defaults.
   *
   * @param {string} nextMethod - The new method.
   * @returns {void}
   */
  function handleMethodChange(nextMethod) {
    setMethod(nextMethod);
    setDicePool(null);
    setBaseScores(defaultScoresForMethod(nextMethod, reference.abilities.map((ability) => ability.id)));
  }

  /**
   * Stores the six rolled totals and clears the assignments.
   *
   * @param {number[]} pool - The rolled totals.
   * @returns {void}
   */
  function handleDiceRolled(pool) {
    setDicePool(pool);
    setBaseScores({});
  }

  /**
   * Selects a class and resets the subclass, skills and class options that depended on the previous one.
   *
   * @param {number} id - Id of the chosen class.
   * @returns {void}
   */
  function handleClassChange(id) {
    setClassId(id);
    setSubclassId(null);
    // A different class has a different skill list, spellcasting shape and
    // fighting-style/expertise flags — every downstream choice is invalid.
    setSkillsValue(SKILLS_STEP_DEFAULT_VALUE);
    setClassOptions(CLASS_OPTIONS_STEP_DEFAULT_VALUE);
  }

  /**
   * Updates the background step, clearing skill replacements when the background itself changes.
   *
   * @param {object} nextValue - New background step value.
   * @returns {void}
   */
  function handleBackgroundChange(nextValue) {
    if (nextValue.backgroundId !== background.backgroundId) {
      // A different background changes which of its skills might duplicate
      // a race/class skill, so any prior substitution choice is stale.
      setSkillsValue((current) => ({ ...current, backgroundSubstitutes: {} }));
    }
    setBackground(nextValue);
  }

  // The final skills[] array sent to the API/validate endpoint: race's free
  // choice, the class's picks, and the background's fixed skills (with a
  // duplicate substituted per SkillsStep), each tagged with its source and
  // any Rogue expertise flag.
  /**
   * Builds the skills sent to the API: race, class and background skills, each with its source and Expertise.
   *
   * @returns {Array<{id: number, is_proficient: boolean, source: string, expertise: boolean}>} The skills.
   */
  function buildSkillsArray() {
    if (!selectedBackground) return [];
    const alreadyGranted = [...race.halfElfSkillIds, ...skillsValue.classSkillIds];
    const { kept } = splitBackgroundSkills(selectedBackground.skills, alreadyGranted);
    const backgroundIds = [...kept.map((skill) => skill.id), ...Object.values(skillsValue.backgroundSubstitutes)];
    const expertiseSet = new Set(skillsValue.expertiseSkillIds);
    const entries = [
      ...race.halfElfSkillIds.map((id) => ({ id, source: 'race' })),
      ...skillsValue.classSkillIds.map((id) => ({ id, source: 'class' })),
      ...backgroundIds.map((id) => ({ id, source: 'background' })),
    ];
    return entries.map(({ id, source }) => ({
      id,
      is_proficient: true,
      source,
      expertise: expertiseSet.has(id),
    }));
  }

  /**
   * Builds the request body for POST /characters and /characters/validate from every step's state.
   *
   * @returns {object} The character payload.
   */
  function buildPayload() {
    return {
      name: details.name.trim(),
      race_id: race.raceId,
      subrace_id: race.subraceId,
      class_id: classId,
      subclass_id: subclassId,
      background_id: background.backgroundId,
      alignment: details.alignment || null,
      appearance: details.appearance || null,
      personality_traits: background.personalityTraits || null,
      ideals: background.ideals || null,
      bonds: background.bonds || null,
      flaws: background.flaws || null,
      ability_score_method: method,
      abilities: (reference?.abilities ?? []).map((ability) => ({ id: ability.id, base_score: baseScores[ability.id] ?? 10 })),
      draconic_ancestry_id: race.draconicAncestryId,
      high_elf_cantrip_id: race.highElfCantripId,
      half_elf_ability_bonus_ability_ids: race.halfElfAbilityBonusAbilityIds,
      fighting_style_id: classOptions.fightingStyleId,
      skills: buildSkillsArray(),
      expertise_tool_id: skillsValue.expertiseToolId,
      languages: [...race.extraLanguageIds, ...background.languageIds],
      tools: background.toolId !== null ? [background.toolId] : [],
      cantrips: classOptions.cantripIds,
      spellbook_spells: classOptions.spellbookSpellIds,
      weapons: classOptions.weapons,
    };
  }

  // Live validation against the same rules the save endpoint enforces (see
  // ReviewStep's header comment) — re-runs whenever the draft changes while
  // the Review step is open.
  useEffect(() => {
    if (step !== 8 || !reference || !details.name.trim()) return undefined;

    let cancelled = false;
    setIsValidating(true);
    const handle = setTimeout(() => {
      validateCharacter(buildPayload())
        .then((result) => {
          if (!cancelled) setValidation(result);
        })
        .catch(() => {
          if (!cancelled) setValidation({ errors: {}, warnings: {} });
        })
        .finally(() => {
          if (!cancelled) setIsValidating(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, reference, race, classId, subclassId, method, baseScores, background, skillsValue, classOptions, details]);

  /**
   * Builds a character in the CharacterResource shape from the wizard's current state, for the sheet preview.
   *
   * @returns {object|null} The draft character, or null while the reference data is loading.
   */
  function buildDraftSheetPreview() {
    if (!reference) return null;

    const skillsDisplay = reference.skills.map((skill) => {
      const entry = buildSkillsArray().find((candidate) => candidate.id === skill.id);
      const isProficient = Boolean(entry);
      const hasExpertise = Boolean(entry?.expertise);
      const abilityMod = modifiers[skill.ability_id] ?? 0;
      return {
        id: skill.id,
        name: skill.name,
        ability_id: skill.ability_id,
        is_proficient: isProficient,
        source: entry?.source ?? null,
        expertise: hasExpertise,
        modifier: skillModifier(abilityMod, profBonus, isProficient, hasExpertise),
      };
    });
    const perceptionModifier = skillsDisplay.find((skill) => skill.name === 'Perception')?.modifier ?? wisModifier;

    const chosenLanguageNames = [
      ...(selectedRace?.languages ?? []).map((language) => language.name),
      ...reference.languages.filter((language) => race.extraLanguageIds.includes(language.id)).map((language) => language.name),
      ...reference.languages.filter((language) => background.languageIds.includes(language.id)).map((language) => language.name),
    ];
    const fixedBackgroundToolNames = (selectedBackground?.tools ?? []).map((tool) => tool.name);
    const chosenToolNames =
      background.toolId !== null ? [reference.tools.find((tool) => tool.id === background.toolId)?.name].filter(Boolean) : [];
    const classToolNames = selectedClass?.name === 'Rogue' ? ["Thieves' Tools"] : [];

    let spellcasting = null;
    if (selectedClass?.spellcasting_ability_id) {
      const spellAbilityMod = modifiers[selectedClass.spellcasting_ability_id] ?? 0;
      spellcasting = {
        ability: reference.abilities.find((ability) => ability.id === selectedClass.spellcasting_ability_id)?.name ?? null,
        save_dc: spellSaveDc(profBonus, spellAbilityMod),
        attack_bonus: spellAttackBonus(profBonus, spellAbilityMod),
        cantrips_known: reference.spells.filter((spell) => classOptions.cantripIds.includes(spell.id)),
        spell_slots: [{ level: 1, slots: selectedClass.spell_slots_level_1 }],
        cantrips_known_count: selectedClass.cantrips_known_at_creation,
        max_spell_level: 1,
        prepared_spell_count: preparedSpellCount(spellAbilityMod),
        prepared_spells: selectedSubclass?.name === 'Life Domain'
          ? reference.spells.filter((spell) => ['Bless', 'Cure Wounds'].includes(spell.name)).map((spell) => ({ ...spell, always_prepared: true }))
          : [],
        spellbook:
          selectedClass.name === 'Wizard' ? reference.spells.filter((spell) => classOptions.spellbookSpellIds.includes(spell.id)) : null,
      };
    }

    let draconicAncestry = null;
    if (race.draconicAncestryId) {
      const ancestry = reference.draconicAncestries.find((candidate) => candidate.id === race.draconicAncestryId);
      if (ancestry) {
        draconicAncestry = {
          name: ancestry.name,
          damage_type: ancestry.damage_type,
          breath_shape: ancestry.breath_shape,
          save_ability: reference.abilities.find((ability) => ability.id === ancestry.save_ability_id)?.name ?? null,
          save_dc: breathWeaponSaveDc(profBonus, conModifier),
        };
      }
    }

    // A new character starts at full health; Hill Dwarf's Dwarven Toughness
    // adds 1 per level (same rule as the backend's Character::maxHitPoints).
    const draftMaxHitPoints = selectedClass
      ? maxHitPoints(hitDieFaces(selectedClass.hit_die), conModifier, 1, selectedSubrace?.name === 'Hill Dwarf' ? 1 : 0)
      : null;

    const highElfCantrip = race.highElfCantripId ? reference.spells.find((spell) => spell.id === race.highElfCantripId) ?? null : null;

    return {
      name: details.name,
      level: 1,
      alignment: details.alignment || null,
      personality_traits: background.personalityTraits || null,
      ideals: background.ideals || null,
      bonds: background.bonds || null,
      flaws: background.flaws || null,
      proficiency_bonus: profBonus,
      hit_points: draftMaxHitPoints === null ? null : { current: draftMaxHitPoints, max: draftMaxHitPoints },
      race: selectedRace
        ? {
            id: selectedRace.id,
            name: selectedRace.name,
            speed: selectedSubrace?.speed_override ?? selectedRace.speed,
            size: selectedRace.size,
            darkvision_range: selectedSubrace?.darkvision_override ?? selectedRace.darkvision_range,
          }
        : null,
      subrace: selectedSubrace ? { id: selectedSubrace.id, name: selectedSubrace.name } : null,
      class: selectedClass
        ? {
            id: selectedClass.id,
            name: selectedClass.name,
            hit_die: selectedClass.hit_die,
            armor_proficiencies: selectedClass.armor_proficiencies,
            weapon_proficiencies: selectedClass.weapon_proficiencies,
          }
        : null,
      subclass: selectedSubclass ? { id: selectedSubclass.id, name: selectedSubclass.name } : null,
      background: selectedBackground
        ? {
            id: selectedBackground.id,
            name: selectedBackground.name,
            feature_name: selectedBackground.feature_name,
            feature_description: selectedBackground.feature_description,
            skills: (selectedBackground.skills ?? []).map((skill) => skill.name),
            tools: (selectedBackground.tools ?? []).map((tool) => tool.name),
          }
        : null,
      fighting_style: classOptions.fightingStyleId
        ? reference.fightingStyles.find((style) => style.id === classOptions.fightingStyleId) ?? null
        : null,
      abilities: reference.abilities.map((ability) => ({
        id: ability.id,
        name: ability.name,
        base_score: baseScores[ability.id] ?? 10,
        final_score: finalScores[ability.id] ?? 10,
        modifier: modifiers[ability.id] ?? 0,
      })),
      saving_throws: reference.abilities.map((ability) => {
        const isProficient = (selectedClass?.saving_throws ?? []).some((save) => save.id === ability.id);
        return {
          ability_id: ability.id,
          ability_name: ability.name,
          is_proficient: isProficient,
          modifier: (modifiers[ability.id] ?? 0) + (isProficient ? profBonus : 0),
        };
      }),
      armor_class: { value: armorClassValue, label: 'Unarmored' },
      initiative: dexModifier,
      passive_perception: computePassivePerception(perceptionModifier),
      skills: skillsDisplay,
      proficiencies: {
        armor: selectedClass?.armor_proficiencies ? selectedClass.armor_proficiencies.split(', ') : [],
        weapons: [
          ...new Set([
            ...(selectedClass?.weapon_proficiencies ? selectedClass.weapon_proficiencies.split(', ') : []),
            ...[...(selectedRace?.weapons ?? []), ...(selectedSubrace?.weapons ?? [])].map((weapon) => weapon.name).sort(),
          ]),
        ],
        tools: [...new Set([...fixedBackgroundToolNames, ...chosenToolNames, ...classToolNames])],
        languages: [...new Set(chosenLanguageNames)],
      },
      weapons: classOptions.weapons.map((entry) => {
        const weapon = reference.weapons.find((candidate) => candidate.id === entry.id);
        return {
          ...weapon,
          quantity: entry.quantity,
          equipped: entry.equipped,
          is_proficient: proficientWeaponIds.includes(entry.id),
        };
      }),
      spellcasting,
      features: (selectedClass?.features ?? []).filter((feature) => feature.pivot.level_required <= 1),
      racial_traits: {
        features: [...(selectedRace?.features ?? []), ...(selectedSubrace?.features ?? [])],
        draconic_ancestry: draconicAncestry,
        high_elf_cantrip: highElfCantrip,
      },
    };
  }

  /**
   * Whether the current step is complete, i.e. every required choice of that step is made.
   *
   * @returns {boolean} True if the user can go to the next step.
   */
  function canContinue() {
    if (!reference) return false;
    if (step === 1) {
      if (race.raceId === null) return false;
      if ((selectedRace?.subraces ?? []).length > 0 && race.subraceId === null) return false;
      if (selectedRace?.has_draconic_ancestry_choice && race.draconicAncestryId === null) return false;
      if (selectedSubrace?.grants_wizard_cantrip && race.highElfCantripId === null) return false;
      if (race.halfElfAbilityBonusAbilityIds.length !== (selectedRace?.extra_ability_choice_count ?? 0)) return false;
      if (race.halfElfSkillIds.length !== (selectedRace?.extra_skill_choice_count ?? 0)) return false;
      const maxRaceLanguages = (selectedRace?.extra_language_choice_count ?? 0) + (selectedSubrace?.extra_language_choice_count ?? 0);
      if (race.extraLanguageIds.length !== maxRaceLanguages) return false;
      return true;
    }
    if (step === 2) return classId !== null && (!needsSubclassNow || subclassId !== null);
    if (step === 3) {
      if (method === 'standard_array') return unassignedStandardArrayValues(baseScores).length === 0;
      if (method === 'roll') return dicePool !== null && unassignedPoolValues(dicePool, baseScores).length === 0;
      return true;
    }
    if (step === 4) {
      if (background.backgroundId === null) return false;
      if (selectedBackground?.tool_choice_category && background.toolId === null) return false;
      if (background.languageIds.length !== (selectedBackground?.extra_language_choice_count ?? 0)) return false;
      return true;
    }
    if (step === 5) {
      if (!selectedClass) return false;
      if (skillsValue.classSkillIds.length !== selectedClass.skill_choice_count) return false;
      const alreadyGranted = [...race.halfElfSkillIds, ...skillsValue.classSkillIds];
      const { duplicated } = splitBackgroundSkills(selectedBackground?.skills ?? [], alreadyGranted);
      if (duplicated.some((skill) => skillsValue.backgroundSubstitutes[skill.id] === undefined)) return false;
      if (selectedClass.has_expertise_choice) {
        const total = skillsValue.expertiseSkillIds.length + (skillsValue.expertiseToolId !== null ? 1 : 0);
        if (total !== selectedClass.expertise_choice_count) return false;
      }
      return true;
    }
    if (step === 6) {
      if (!selectedClass) return false;
      if (selectedClass.has_fighting_style_choice && classOptions.fightingStyleId === null) return false;
      if (classOptions.cantripIds.length !== (selectedClass.cantrips_known_at_creation ?? 0)) return false;
      if (classOptions.spellbookSpellIds.length !== (selectedClass.spellbook_spells_at_creation ?? 0)) return false;
      return true;
    }
    if (step === 7) return details.name.trim() !== '';
    return true;
  }

  /**
   * Goes back one step (never before step 1).
   *
   * @returns {void}
   */
  function goBack() {
    setStep((current) => Math.max(1, current - 1));
  }

  /**
   * Goes to the next step. On the last step, creates the character if validation found no errors,
   * then opens its sheet.
   *
   * @returns {Promise<void>}
   */
  async function goNext() {
    if (step < 8) {
      setStep((current) => current + 1);
      return;
    }

    setSubmitError(null);
    if (Object.keys(validation.errors).length > 0) {
      setSubmitError(t('wizard.review.errorsTitle'));
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createCharacter(buildPayload());
      navigate(`/characters/${created.data.id}`, { replace: true });
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : t('common.genericError'));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loadError) {
    return (
      <div className="page-head">
        <div>
          <h1>{t('wizard.createPage.title')}</h1>
          <p className="field-error" role="alert">
            {loadError instanceof ApiError ? loadError.message : t('wizard.createPage.loadError')}
          </p>
        </div>
      </div>
    );
  }

  if (!reference) {
    return (
      <div className="page-head">
        <div>
          <h1>{t('wizard.createPage.title')}</h1>
          <p>{t('wizard.createPage.loading')}</p>
        </div>
      </div>
    );
  }

  const steps = STEP_KEYS.map(({ number, key }) => ({ number, label: t(`wizard.createPage.steps.${key}`) }));

  return (
    <div className="create-character-page">
      <div className="page-head">
        <div>
          <h1>{t('wizard.createPage.title')}</h1>
          <p>{t('wizard.createPage.subtitle')}</p>
        </div>
      </div>

      <div className="wizard-layout">
        <StepRail steps={steps} currentStep={step} />

        <div>
          <div className="wizard-body">
            {step === 1 && (
              <RaceStep
                races={reference.races}
                abilities={reference.abilities}
                skills={reference.skills}
                languages={reference.languages}
                draconicAncestries={reference.draconicAncestries}
                spells={reference.spells}
                value={race}
                onChange={setRace}
              />
            )}

            {step === 2 && (
              <ClassStep
                classes={reference.classes}
                selectedClassId={classId}
                selectedSubclassId={subclassId}
                onSelectClass={handleClassChange}
                onSelectSubclass={setSubclassId}
              />
            )}

            {step === 3 && (
              <AbilityScoreStep
                abilities={reference.abilities}
                race={selectedRace}
                method={method}
                scoresByAbilityId={baseScores}
                dicePool={dicePool}
                onMethodChange={handleMethodChange}
                onScoresChange={setBaseScores}
                onDiceRolled={handleDiceRolled}
              />
            )}

            {step === 4 && (
              <BackgroundStep
                backgrounds={reference.backgrounds}
                tools={reference.tools}
                languages={reference.languages}
                value={background}
                onChange={handleBackgroundChange}
              />
            )}

            {step === 5 && selectedClass && (
              <SkillsStep
                classInfo={selectedClass}
                background={selectedBackground}
                allSkills={reference.skills}
                tools={reference.tools}
                raceSkillIds={race.halfElfSkillIds}
                value={skillsValue}
                onChange={setSkillsValue}
              />
            )}

            {step === 6 && selectedClass && (
              <ClassOptionsStep
                classInfo={selectedClass}
                fightingStyles={reference.fightingStyles}
                spells={reference.spells}
                weapons={reference.weapons}
                proficientWeaponIds={proficientWeaponIds}
                value={classOptions}
                onChange={setClassOptions}
              />
            )}

            {step === 7 && <DetailsStep value={details} onChange={setDetails} />}

            {step === 8 && (
              <ReviewStep
                characterPreview={buildDraftSheetPreview()}
                errors={validation.errors}
                warnings={validation.warnings}
                isValidating={isValidating}
                submitError={submitError}
              />
            )}
          </div>

          <div className="wizard-foot">
            <button type="button" className="btn btn-ghost" onClick={goBack} disabled={step === 1}>
              {t('wizard.createPage.back')}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={goNext}
              disabled={
                !canContinue() || isSubmitting || (step === 8 && (isValidating || Object.keys(validation.errors).length > 0))
              }
            >
              {step === 8
                ? isSubmitting
                  ? t('wizard.createPage.saving')
                  : t('wizard.createPage.submit')
                : t('wizard.createPage.continue')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
