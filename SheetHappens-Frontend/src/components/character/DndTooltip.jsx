import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { tooltipPosition } from '../../lib/tooltipPosition';

const ABILITY_DETAILS = {
  Strength: {
    en: ['Strength', 'Physical power: melee attacks, Athletics, carrying capacity and jump distance.'],
    fr: ['Force', 'Puissance physique : attaques au corps à corps, Athlétisme, capacité de charge et distance de saut.'],
  },
  Dexterity: {
    en: ['Dexterity', 'Agility and reflexes: Armor Class, initiative, ranged attacks and several skills.'],
    fr: ['Dextérité', 'Agilité et réflexes : classe d’armure, initiative, attaques à distance et plusieurs compétences.'],
  },
  Constitution: {
    en: ['Constitution', 'Endurance: hit points gained at each level and Constitution saving throws.'],
    fr: ['Constitution', 'Endurance : points de vie gagnés à chaque niveau et jets de sauvegarde de Constitution.'],
  },
  Intelligence: {
    en: ['Intelligence', 'Reasoning and memory: Arcana, History, Investigation, Nature and Religion.'],
    fr: ['Intelligence', 'Raisonnement et mémoire : Arcanes, Histoire, Investigation, Nature et Religion.'],
  },
  Wisdom: {
    en: ['Wisdom', 'Awareness and intuition: Perception, Insight, Medicine, Survival and many divine spells.'],
    fr: ['Sagesse', 'Perception et intuition : Perception, Intuition, Médecine, Survie et plusieurs sorts divins.'],
  },
  Charisma: {
    en: ['Charisma', 'Force of personality: Deception, Intimidation, Performance, Persuasion and spellcasting for some classes.'],
    fr: ['Charisme', 'Force de personnalité : Tromperie, Intimidation, Représentation, Persuasion et magie de certaines classes.'],
  },
};

// What each skill is used for, keyed by its English name (the sheet and
// wizard pass it as `detailKey`), so each skill's hover says something
// different instead of the generic "skill check" text.
const SKILL_DETAILS = {
  Acrobatics: {
    en: 'Keep your balance, tumble and stay on your feet in tricky situations, like icy ledges or a rocking deck.',
    fr: 'Garder l’équilibre, faire des cabrioles et rester debout dans des situations délicates, comme une corniche glacée ou un pont qui tangue.',
  },
  'Animal Handling': {
    en: 'Calm a spooked animal, keep a mount under control or read an animal’s intentions.',
    fr: 'Calmer un animal effrayé, maîtriser une monture ou deviner les intentions d’un animal.',
  },
  Arcana: {
    en: 'Recall lore about spells, magic items, eldritch symbols and the planes of existence.',
    fr: 'Se souvenir de connaissances sur les sorts, les objets magiques, les symboles occultes et les plans d’existence.',
  },
  Athletics: {
    en: 'Climb, jump, swim, and grapple or shove other creatures.',
    fr: 'Escalader, sauter, nager, et agripper ou pousser d’autres créatures.',
  },
  Deception: {
    en: 'Hide the truth convincingly, through lies, disguises or misleading actions.',
    fr: 'Dissimuler la vérité de façon convaincante, par des mensonges, des déguisements ou des actes trompeurs.',
  },
  History: {
    en: 'Recall lore about past events, legendary people, ancient kingdoms and wars.',
    fr: 'Se souvenir d’événements passés, de personnages légendaires, de royaumes anciens et de guerres.',
  },
  Insight: {
    en: 'Read body language and tone to tell whether someone is lying or what they’ll do next.',
    fr: 'Lire le langage corporel et le ton pour savoir si quelqu’un ment ou ce qu’il va faire.',
  },
  Intimidation: {
    en: 'Influence someone through threats, hostile actions or a show of force.',
    fr: 'Influencer quelqu’un par des menaces, des gestes hostiles ou une démonstration de force.',
  },
  Investigation: {
    en: 'Search for clues and work out what they mean, or find a hidden mechanism.',
    fr: 'Chercher des indices et en tirer des conclusions, ou trouver un mécanisme caché.',
  },
  Medicine: {
    en: 'Stabilize a dying companion or diagnose an illness.',
    fr: 'Stabiliser un compagnon mourant ou diagnostiquer une maladie.',
  },
  Nature: {
    en: 'Recall lore about terrain, plants, animals and the weather.',
    fr: 'Se souvenir de connaissances sur les terrains, les plantes, les animaux et la météo.',
  },
  Perception: {
    en: 'Spot, hear or otherwise notice something. It also sets your passive Perception.',
    fr: 'Repérer, entendre ou remarquer quelque chose. Elle détermine aussi votre Perception passive.',
  },
  Performance: {
    en: 'Delight an audience with music, dance, acting or storytelling.',
    fr: 'Captiver un public par la musique, la danse, le théâtre ou le récit.',
  },
  Persuasion: {
    en: 'Influence someone with tact, good manners or honest appeals.',
    fr: 'Influencer quelqu’un avec tact, bonnes manières ou arguments sincères.',
  },
  Religion: {
    en: 'Recall lore about deities, rites, prayers, holy symbols and religious orders.',
    fr: 'Se souvenir de connaissances sur les divinités, les rites, les prières, les symboles sacrés et les ordres religieux.',
  },
  'Sleight of Hand': {
    en: 'Pick a pocket, plant something on someone or perform a trick of manual dexterity.',
    fr: 'Faire les poches, glisser un objet sur quelqu’un ou réaliser un tour de passe-passe.',
  },
  Stealth: {
    en: 'Hide, move silently and slip past guards without being noticed.',
    fr: 'Se cacher, se déplacer en silence et passer devant des gardes sans être remarqué.',
  },
  Survival: {
    en: 'Follow tracks, hunt, navigate the wilds and predict the weather.',
    fr: 'Suivre une piste, chasser, s’orienter en pleine nature et prévoir la météo.',
  },
};

// What each saving throw protects against (PHB, "Saving Throws"), keyed
// by the English ability name.
const SAVE_DETAILS = {
  Strength: {
    en: 'Resist a force that would move or hold you against your will, like being shoved or entangled.',
    fr: 'Résister à une force qui vous déplacerait ou vous retiendrait contre votre gré, comme une poussée ou un enchevêtrement.',
  },
  Dexterity: {
    en: 'Dodge out of harm’s way: fireballs, breath weapons, traps and falling rocks.',
    fr: 'Esquiver le danger : boules de feu, souffles, pièges et chutes de pierres.',
  },
  Constitution: {
    en: 'Endure poison, disease and exhaustion, and keep concentrating on a spell when you take damage.',
    fr: 'Endurer poison, maladie et épuisement, et garder sa concentration sur un sort en subissant des dégâts.',
  },
  Intelligence: {
    en: 'See through illusions and resist mental attacks that target your reasoning.',
    fr: 'Percer les illusions et résister aux attaques mentales qui visent votre raisonnement.',
  },
  Wisdom: {
    en: 'Resist charm, fear and other effects that try to take over your will.',
    fr: 'Résister au charme, à la peur et aux autres effets qui cherchent à dominer votre volonté.',
  },
  Charisma: {
    en: 'Resist possession, banishment and effects that would overwhelm your personality.',
    fr: 'Résister à la possession, au bannissement et aux effets qui submergeraient votre personnalité.',
  },
};

const CONCEPT_DETAILS = {
  species: {
    en: ['Species choice', 'Your species changes the final ability scores and can grant features that alter your character statistics.'],
    fr: ['Choix d’espèce', 'Votre espèce modifie les caractéristiques finales et peut accorder des traits qui changent les statistiques du personnage.'],
  },
  class: {
    en: ['Class choice', 'Your class determines hit points, saving throw proficiencies, class features and available skills.'],
    fr: ['Choix de classe', 'Votre classe détermine les points de vie, les maîtrises de sauvegarde, les aptitudes et les compétences disponibles.'],
  },
  subclass: {
    en: ['Subclass choice', 'Your subclass grants additional class features and can change which abilities or statistics matter later.'],
    fr: ['Choix de sous-classe', 'Votre sous-classe accorde des aptitudes supplémentaires et peut changer les caractéristiques importantes plus tard.'],
  },
  modifier: {
    en: ['Ability modifier', 'The number added to d20 rolls using this ability. It is calculated as floor((score − 10) / 2).'],
    fr: ['Modificateur de caractéristique', 'Le nombre ajouté aux jets de d20 liés à cette caractéristique : floor((score − 10) / 2).'],
  },
  proficiency: {
    en: ['Proficiency bonus', 'Added when you are proficient with a skill, saving throw, weapon or tool. It is +2 at levels 1–4 and +3 at level 5 here.'],
    fr: ['Bonus de maîtrise', 'Ajouté lorsqu’une compétence, une sauvegarde, une arme ou un outil est maîtrisé. Il vaut +2 aux niveaux 1–4 et +3 au niveau 5 ici.'],
  },
  armor: {
    en: ['Armor Class (AC)', 'The target number an attack roll must meet to hit you. Unarmored AC is usually 10 + Dexterity modifier.'],
    fr: ['Classe d’armure (CA)', 'Le nombre qu’un jet d’attaque doit atteindre pour vous toucher. Sans armure, la CA vaut généralement 10 + modificateur de Dextérité.'],
  },
  initiative: {
    en: ['Initiative', 'Your Dexterity modifier added to the initiative roll to determine turn order.'],
    fr: ['Initiative', 'Votre modificateur de Dextérité ajouté au jet d’initiative pour déterminer l’ordre des tours.'],
  },
  savingThrow: {
    en: ['Saving throw', 'A d20 roll to resist a spell, trap or other effect. Add the ability modifier, plus proficiency when trained.'],
    fr: ['Jet de sauvegarde', 'Un jet de d20 pour résister à un sort, un piège ou un effet. Ajoutez le modificateur, plus la maîtrise si elle est acquise.'],
  },
  skill: {
    en: ['Skill check', 'A d20 roll for a specific task. Add the linked ability modifier and the proficiency bonus when proficient.'],
    fr: ['Test de compétence', 'Un jet de d20 pour une tâche précise. Ajoutez le modificateur lié et le bonus de maîtrise si la compétence est maîtrisée.'],
  },
  hitDie: {
    en: ['Hit die', 'The class die used to determine hit points gained at level-up and to recover hit points during a short rest.'],
    fr: ['Dé de vie', 'Le dé de classe utilisé pour les points de vie gagnés à chaque niveau et récupérés lors d’un repos court.'],
  },
  hitPoints: {
    en: ['Hit points', 'How much damage you can take before falling unconscious. The maximum grows with your level and Constitution; the current value is changed from the edit character page.'],
    fr: ['Points de vie', 'Les dégâts que vous pouvez subir avant de tomber inconscient. Le maximum augmente avec le niveau et la Constitution ; la valeur actuelle se modifie depuis la page de modification du personnage.'],
  },
  feature: {
    en: ['Feature', 'A class or species rule that grants a special action, bonus, resistance or other effect.'],
    fr: ['Aptitude', 'Une règle de classe ou d’espèce qui accorde une action, un bonus, une résistance ou un autre effet.'],
  },
  toolProficiency: {
    en: ['Tool proficiency', 'You add your proficiency bonus to ability checks made with these tools.'],
    fr: ['Maîtrise d’outil', 'Vous ajoutez votre bonus de maîtrise aux tests de caractéristique effectués avec ces outils.'],
  },
  pointBuy: {
    en: ['Point buy', 'You have 27 points to spend. Every score starts at 8 and can go up to 15 before racial bonuses; higher scores cost more (14 costs 7 points, 15 costs 9).'],
    fr: ['Achat de points', 'Vous disposez de 27 points. Chaque valeur commence à 8 et peut monter jusqu’à 15 avant les bonus raciaux ; les valeurs élevées coûtent plus cher (14 coûte 7 points, 15 en coûte 9).'],
  },
  standardArray: {
    en: ['Standard array', 'Assign the fixed values 15, 14, 13, 12, 10 and 8, one to each ability.'],
    fr: ['Répartition standard', 'Attribuez les valeurs fixes 15, 14, 13, 12, 10 et 8, une à chaque caractéristique.'],
  },
  diceRoll: {
    en: ['Rolling 4d6', 'Roll four six-sided dice and add the three highest, six times, then assign each total to an ability.'],
    fr: ['Lancer 4d6', 'Lancez quatre dés à six faces et additionnez les trois meilleurs, six fois, puis attribuez chaque total à une caractéristique.'],
  },
  manualScores: {
    en: ['Manual entry', 'Type each score yourself, for example scores rolled at your table. They can’t be checked against a generation method, so a warning is shown.'],
    fr: ['Saisie manuelle', 'Entrez chaque valeur vous-même, par exemple des valeurs tirées à votre table. Elles ne peuvent pas être vérifiées selon une méthode de génération, un avertissement est donc affiché.'],
  },
  abilityScores: {
    en: ['Ability scores', 'Six scores (Strength, Dexterity, Constitution, Intelligence, Wisdom, Charisma) that describe your character. Each one gives a modifier used by almost every roll.'],
    fr: ['Caractéristiques', 'Six valeurs (Force, Dextérité, Constitution, Intelligence, Sagesse, Charisme) qui décrivent votre personnage. Chacune donne un modificateur utilisé par presque tous les jets.'],
  },
  abilityScoreIncrease: {
    en: ['Racial ability bonus', 'Your race raises some ability scores. Half-elves also choose two other abilities to raise by 1.'],
    fr: ['Bonus racial de caractéristique', 'Votre race augmente certaines caractéristiques. Les demi-elfes choisissent aussi deux autres caractéristiques à augmenter de 1.'],
  },
  subrace: {
    en: ['Subrace', 'A variety of your race that adds its own ability bonus and traits.'],
    fr: ['Sous-race', 'Une variante de votre race qui ajoute son propre bonus de caractéristique et ses traits.'],
  },
  draconicAncestry: {
    en: ['Draconic ancestry', 'Your dragon type sets the damage type and shape of your breath weapon, and the damage type you resist.'],
    fr: ['Ascendance draconique', 'Votre type de dragon détermine le type de dégâts et la forme de votre souffle, ainsi que le type de dégâts auquel vous résistez.'],
  },
  background: {
    en: ['Background', 'What your character did before adventuring. It grants two skill proficiencies, tools or languages, and a special feature.'],
    fr: ['Historique', 'Ce que faisait votre personnage avant de partir à l’aventure. Il accorde deux compétences maîtrisées, des outils ou des langues, et une aptitude spéciale.'],
  },
  skillProficiency: {
    en: ['Skill proficiencies', 'Skills your character is trained in: you add your proficiency bonus to checks with them. Your race, class and background each grant some.'],
    fr: ['Compétences maîtrisées', 'Les compétences dans lesquelles votre personnage est formé : vous ajoutez votre bonus de maîtrise aux tests correspondants. Votre race, votre classe et votre historique en accordent chacun.'],
  },
  expertise: {
    en: ['Expertise', 'For the chosen skill proficiencies (or thieves’ tools), your proficiency bonus is doubled.'],
    fr: ['Expertise', 'Pour les compétences maîtrisées choisies (ou les outils de voleur), votre bonus de maîtrise est doublé.'],
  },
  fightingStyle: {
    en: ['Fighting style', 'A combat specialty a fighter adopts at 1st level, such as +2 to damage with a one-handed weapon or +1 to Armor Class while wearing armor.'],
    fr: ['Style de combat', 'Une spécialité de combat adoptée par le guerrier au niveau 1, par exemple +2 aux dégâts avec une arme à une main ou +1 à la CA en armure.'],
  },
  cantrip: {
    en: ['Cantrip', 'A spell you can cast at will, as often as you like, without using a spell slot.'],
    fr: ['Sort mineur', 'Un sort que vous pouvez lancer à volonté, sans dépenser d’emplacement de sort.'],
  },
  spellbook: {
    en: ['Spellbook', 'The wizard’s book of known spells, starting with six 1st-level spells. Each day the wizard prepares a few of them to cast.'],
    fr: ['Grimoire', 'Le livre des sorts connus du magicien, qui commence avec six sorts de niveau 1. Chaque jour, le magicien en prépare quelques-uns à lancer.'],
  },
  preparedSpells: {
    en: ['Prepared spells', 'The spells you can cast today. Clerics and wizards prepare a number equal to their spellcasting ability modifier + their level (minimum 1).'],
    fr: ['Sorts préparés', 'Les sorts que vous pouvez lancer aujourd’hui. Les clercs et les magiciens en préparent un nombre égal au modificateur de leur caractéristique d’incantation + leur niveau (minimum 1).'],
  },
  spellSlots: {
    en: ['Spell slots', 'Casting a spell of 1st level or higher uses a slot of that level. Spent slots come back after a long rest.'],
    fr: ['Emplacements de sorts', 'Lancer un sort de niveau 1 ou plus dépense un emplacement de ce niveau. Les emplacements dépensés reviennent après un repos long.'],
  },
  spellSaveDc: {
    en: ['Spell save DC', 'What a target must reach on its saving throw to resist your spell: 8 + proficiency bonus + spellcasting ability modifier.'],
    fr: ['DD de sauvegarde des sorts', 'Le résultat qu’une cible doit atteindre à son jet de sauvegarde pour résister à votre sort : 8 + bonus de maîtrise + modificateur d’incantation.'],
  },
  spellAttack: {
    en: ['Spell attack bonus', 'Added to the d20 when you attack with a spell: proficiency bonus + spellcasting ability modifier.'],
    fr: ['Bonus d’attaque des sorts', 'Ajouté au d20 lorsque vous attaquez avec un sort : bonus de maîtrise + modificateur d’incantation.'],
  },
  spellcastingAbility: {
    en: ['Spellcasting ability', 'The ability your class casts spells with (Wisdom for clerics, Intelligence for wizards). Its modifier sets your spell save DC and spell attack bonus.'],
    fr: ['Caractéristique d’incantation', 'La caractéristique avec laquelle votre classe lance ses sorts (Sagesse pour les clercs, Intelligence pour les magiciens). Son modificateur détermine votre DD de sauvegarde et votre bonus d’attaque des sorts.'],
  },
  passivePerception: {
    en: ['Passive Perception', 'How much your character notices without actively searching: 10 + Perception modifier.'],
    fr: ['Perception passive', 'Ce que votre personnage remarque sans chercher activement : 10 + modificateur de Perception.'],
  },
  speed: {
    en: ['Speed', 'How far your character can move on their turn.'],
    fr: ['Vitesse', 'La distance que votre personnage peut parcourir pendant son tour.'],
  },
  size: {
    en: ['Size', 'Small or Medium. Small creatures have disadvantage on attack rolls with heavy weapons.'],
    fr: ['Taille', 'Petite ou moyenne. Les créatures de petite taille ont un désavantage aux jets d’attaque avec les armes lourdes.'],
  },
  darkvision: {
    en: ['Darkvision', 'Within this range you see in dim light as if it were bright light, and in darkness as if it were dim light (in shades of gray).'],
    fr: ['Vision dans le noir', 'Dans ce rayon, vous voyez dans la pénombre comme en pleine lumière, et dans le noir comme dans la pénombre (en nuances de gris).'],
  },
  languages: {
    en: ['Languages', 'The languages your character speaks, reads and writes. Everyone knows Common; race and background can add more.'],
    fr: ['Langues', 'Les langues que votre personnage parle, lit et écrit. Tout le monde connaît le commun ; la race et l’historique peuvent en ajouter.'],
  },
  proficiencies: {
    en: ['Proficiencies', 'What your character is trained with (armor, weapons and tools) and the languages they know. Your race, class and background each grant some.'],
    fr: ['Maîtrises', 'Ce que votre personnage sait utiliser (armures, armes et outils) et les langues qu’il connaît. Votre race, votre classe et votre historique en accordent chacun.'],
  },
  spellcasting: {
    en: ['Spellcasting', 'Clerics and wizards cast spells: cantrips at will, and 1st-level or higher spells using spell slots. The numbers below come from the class’s spellcasting ability.'],
    fr: ['Incantation', 'Les clercs et les magiciens lancent des sorts : les sorts mineurs à volonté, et les sorts de niveau 1 ou plus en dépensant des emplacements. Les valeurs ci-dessous dépendent de la caractéristique d’incantation de la classe.'],
  },
  armorProficiency: {
    en: ['Armor proficiency', 'Armor your character is trained to wear. Armor without proficiency gives disadvantage on Strength and Dexterity rolls and prevents spellcasting.'],
    fr: ['Maîtrise des armures', 'Les armures que votre personnage sait porter. Une armure non maîtrisée donne un désavantage aux jets de Force et de Dextérité et empêche de lancer des sorts.'],
  },
  weaponProficiency: {
    en: ['Weapon proficiency', 'Weapons your character is trained with: you add your proficiency bonus to attack rolls with them.'],
    fr: ['Maîtrise des armes', 'Les armes que votre personnage sait manier : vous ajoutez votre bonus de maîtrise à leurs jets d’attaque.'],
  },
  racialTraits: {
    en: ['Racial traits', 'Abilities every member of your race or subrace has, such as darkvision or a resistance.'],
    fr: ['Traits raciaux', 'Des capacités que possèdent tous les membres de votre race ou sous-race, comme la vision dans le noir ou une résistance.'],
  },
  alignment: {
    en: ['Alignment', 'Your character’s moral and ethical outlook, such as Lawful Good or Chaotic Neutral. It guides roleplay and doesn’t change any statistic.'],
    fr: ['Alignement', 'La vision morale et éthique de votre personnage, par exemple Loyal Bon ou Chaotique Neutre. Il guide l’interprétation et ne change aucune statistique.'],
  },
  personality: {
    en: ['Personality', 'Personality traits, ideals, bonds and flaws describe who your character is. They guide roleplay and don’t change any statistic.'],
    fr: ['Personnalité', 'Les traits de personnalité, idéaux, liens et défauts décrivent qui est votre personnage. Ils guident l’interprétation et ne changent aucune statistique.'],
  },
};

const WEAPON_DESCRIPTIONS = {
  Club: 'A simple wooden bludgeon used to strike an opponent.',
  Dagger: {
    en: 'A small, light blade designed for stabbing or throwing.',
    fr: 'Une petite lame légère conçue pour poignarder ou être lancée.',
  },
  Greatclub: 'A large, heavy wooden club used for powerful blows.',
  Handaxe: 'A small axe used in close combat or thrown at a target.',
  Javelin: 'A light spear designed to be thrown at a target.',
  'Light Hammer': 'A small hammer used in melee or thrown at a target.',
  Crossbow: {
    en: 'A ranged weapon held horizontally that fires bolts using a drawn string.',
    fr: 'Une arme à distance tenue horizontalement qui propulse des carreaux grâce à une corde tendue.',
  },
  Quarterstaff: 'A sturdy staff used as a simple two-handed melee weapon.',
  Sickle: 'A curved farming blade that can be used as a close-combat weapon.',
  Spear: 'A pointed pole weapon used in melee or thrown at a target.',
  'Light Crossbow': 'A ranged weapon held horizontally that fires bolts with a drawn string.',
  Dart: 'A small pointed projectile designed to be thrown.',
  Longsword: {
    en: 'A versatile one-handed sword with a long, straight blade.',
    fr: 'Une épée polyvalente à une main dotée d’une longue lame droite.',
  },
  Sling: 'A simple strap used to launch stones at a distance.',
  Battleaxe: 'A broad-bladed axe used in close combat.',
  Flail: 'A weighted striking head attached to a handle by a chain.',
  Glaive: 'A long polearm with a single blade mounted at its end.',
  Mace: {
    en: 'A blunt melee weapon with a heavy head used to crush rather than cut.',
    fr: 'Une arme contondante de mêlée avec une tête lourde conçue pour écraser plutôt que trancher.',
  },
  Greatsword: 'A large two-handed sword with a long, heavy blade.',
  Halberd: 'A long polearm combining an axe blade and a pointed spike.',
  Lance: 'A long weapon designed for powerful attacks from horseback.',
  Greataxe: {
    en: 'A large, heavy two-handed axe built for powerful chopping blows.',
    fr: 'Une grande hache lourde à deux mains conçue pour porter de puissants coups tranchants.',
  },
  Maul: 'A massive two-handed hammer used to crush armor and bone.',
  Morningstar: 'A spiked melee weapon with a heavy metal head.',
  Pike: 'A very long spear used to keep enemies at a distance.',
  Rapier: 'A slender sword designed for precise thrusting attacks.',
  Scimitar: 'A curved sword made for fast slashing attacks.',
  Shortbow: {
    en: 'A compact bow used to fire arrows at a distance.',
    fr: 'Un arc compact utilisé pour tirer des flèches à distance.',
  },
  Shortsword: {
    en: 'A short, light blade suited to quick close-quarters attacks.',
    fr: 'Une lame courte et légère adaptée aux attaques rapides au corps à corps.',
  },
  Trident: 'A three-pronged spear used in melee or thrown at a target.',
  'War Pick': 'A pointed military pick designed to pierce armor.',
  Warhammer: 'A heavy hammer designed for close-combat strikes.',
  Whip: 'A flexible weapon used to make attacks from a short distance.',
  Blowgun: 'A tube used to launch small darts with a breath of air.',
  'Hand Crossbow': 'A compact one-handed crossbow that fires bolts.',
  'Heavy Crossbow': 'A powerful crossbow that fires heavy bolts.',
  Longbow: 'A tall bow designed to fire arrows over long distances.',
};

/**
 * Wraps `children` with a hover/focus tooltip explaining a D&D concept.
 * @param {object} props
 * @param {string} props.concept - key of ABILITY_DETAILS (with `label`),
 *   CONCEPT_DETAILS, or "weapon"/"feature".
 * @param {React.ReactNode} props.children
 * @param {string} [props.label] - shown instead of the concept title.
 * @param {string|{en: string, fr: string}} [props.extra] - extra line(s).
 * @param {string|{en: string, fr: string}} [props.featureDescription]
 * @param {string} [props.wrapperTag]
 * @param {string} [props.className] - extra class on the anchor.
 * @param {string[]} [props.chips] - short labels listed under an
 *   "Affects" heading (a feature's affected stats).
 * @param {string} [props.chipsTitle] - that heading, already translated.
 * @param {{ title: string, text: string }[]} [props.sections] - titled
 *   sub-sections after the description (e.g. a background's feature and
 *   personality), their titles in a contrasting accent color.
 * @param {string} [props.sectionsTitle] - optional heading above them
 *   (e.g. "Class features"), already translated.
 * @param {string} [props.detailKey] - English skill or ability name: gives
 *   concept "skill"/"savingThrow" that skill's or save's own description.
 * @param {string|{en: string, fr: string}} [props.description] - replaces
 *   the concept's description (e.g. a spell's own text).
 * @param {boolean} [props.hideDescription] - show only the extras, chips and
 *   sections (e.g. a feature whose description is already on the page).
 * @param {(open: boolean) => void} [props.onOpenChange] - called when the
 *   tooltip opens or closes (hover or keyboard focus).
 */
export default function DndTooltip({
  concept,
  children,
  label,
  extra,
  featureDescription,
  wrapperTag = 'span',
  className = '',
  chips = [],
  chipsTitle,
  sections = [],
  sectionsTitle,
  detailKey,
  description: descriptionOverride,
  hideDescription = false,
  onOpenChange,
}) {
  const { language } = useLanguage();
  const locale = language === 'fr' ? 'fr' : 'en';
  const anchorRef = useRef(null);
  const probeRef = useRef(null);
  const tooltipRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState(null);
  // How far the browser shifts fixed-position content inside this anchor
  // from the window's origin. `position: fixed` is only window-relative
  // when no ancestor has a transform (or filter, will-change, ...): the
  // sheet's entry animation keeps one, which pushed tooltips off to the
  // right. A hidden 0×0 probe fixed at (0, 0) lands exactly at that shift,
  // unlike the tooltip itself, whose pop-in scale distorts its box.
  const [shift, setShift] = useState({ x: 0, y: 0 });

  /**
   * Opens or closes the tooltip and notifies the parent.
   *
   * @param {boolean} open - The new state.
   * @returns {void}
   */
  function setOpen(open) {
    setIsOpen(open);
    onOpenChange?.(open);
  }

  // Picks the side with room from the anchor's box and the tooltip's real
  // height (offsetHeight ignores the pop-in scale), kept with the result so
  // a height change (e.g. once a narrower width is applied) re-places it.
  /**
   * Measures the tooltip and its anchor, then computes where to show it (below the sticky top bar).
   *
   * @returns {void}
   */
  function place() {
    if (!anchorRef.current || !tooltipRef.current) return;
    const height = tooltipRef.current.offsetHeight;
    // The sticky top bar paints over anything under it, so the usable
    // window starts at its bottom edge.
    const topBarBottom = Math.max(0, document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0);
    const viewport = { width: window.innerWidth, height: window.innerHeight, top: topBarBottom };
    setPosition({
      ...tooltipPosition(anchorRef.current.getBoundingClientRect(), viewport, height),
      measuredHeight: height,
    });
  }

  // Re-measure while open: scrolling or resizing moves the anchor under a
  // fixed-position tooltip.
  useEffect(() => {
    if (!isOpen) return undefined;

    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!position || !probeRef.current) return;
    if (tooltipRef.current && tooltipRef.current.offsetHeight !== position.measuredHeight) {
      place();
      return;
    }
    const probe = probeRef.current.getBoundingClientRect();
    if (Math.abs(probe.left - shift.x) > 0.5 || Math.abs(probe.top - shift.y) > 0.5) {
      setShift({ x: probe.left, y: probe.top });
    }
  }, [position, shift]);

  const weaponDescription = WEAPON_DESCRIPTIONS[label];
  const localizedWeaponDescription =
    typeof weaponDescription === 'string' ? weaponDescription : weaponDescription?.[locale];
  const details =
    concept === 'ability'
      ? ABILITY_DETAILS[label]?.[locale]
      : concept === 'weapon'
        ? ['Weapon', `${label || 'Weapon'}: ${localizedWeaponDescription ?? (locale === 'fr' ? 'Une arme utilisée pour infliger des dégâts au combat.' : 'A weapon used to deal damage in combat.')}`]
        : concept === 'feature' && featureDescription
          ? [label || (locale === 'fr' ? 'Aptitude' : 'Feature'), typeof featureDescription === 'string' ? featureDescription : featureDescription[locale]]
        : CONCEPT_DETAILS[concept]?.[locale];
  // A skill or save's own description replaces the generic concept text.
  const specificDescription =
    concept === 'skill' ? SKILL_DETAILS[detailKey]?.[locale] : concept === 'savingThrow' ? SAVE_DETAILS[detailKey]?.[locale] : undefined;
  const resolved =
    descriptionOverride !== undefined
      ? [details?.[0] ?? label ?? '', typeof descriptionOverride === 'string' ? descriptionOverride : descriptionOverride[locale]]
      : specificDescription !== undefined
        ? [details?.[0] ?? '', specificDescription]
        : details;
  if (!resolved) return children;

  const [title, description] = resolved;
  const Anchor = wrapperTag;
  return (
    <Anchor
      ref={anchorRef}
      className={`dnd-tooltip-anchor ${className}`.trim()}
      tabIndex="0"
      aria-label={`${label ?? title}: ${hideDescription ? chips.join(', ') : description}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      <span className="dnd-tooltip-probe" ref={probeRef} aria-hidden="true" />
      <span
        ref={tooltipRef}
        className={`dnd-tooltip ${position ? `is-placed placement-${position.placement}` : ''}`.trim()}
        role="tooltip"
        style={
          position
            ? {
                left: position.left - shift.x,
                top: position.top - shift.y,
                width: position.width,
                '--arrow-x': `${position.arrowX}px`,
                '--arrow-y': `${position.arrowY}px`,
              }
            : undefined
        }
      >
        {!label && <strong>{title}</strong>}
        {!hideDescription && <span>{description}</span>}
        {extra && <span className="dnd-tooltip-extra">{typeof extra === 'string' ? extra : extra[locale]}</span>}
        {sections.length > 0 && sectionsTitle && <span className="dnd-tooltip-sections-title">{sectionsTitle}</span>}
        {sections.map((section) => (
          <span className="dnd-tooltip-section" key={section.title}>
            <span className="dnd-tooltip-section-title">{section.title}</span>
            <span className="dnd-tooltip-section-text">{section.text}</span>
          </span>
        ))}
        {chips.length > 0 && (
          <span className="dnd-tooltip-chips">
            {chipsTitle && <span className="dnd-tooltip-chips-title">{chipsTitle}</span>}
            {chips.map((chip) => (
              <span className="dnd-tooltip-chip" key={chip}>
                {chip}
              </span>
            ))}
          </span>
        )}
      </span>
    </Anchor>
  );
}
