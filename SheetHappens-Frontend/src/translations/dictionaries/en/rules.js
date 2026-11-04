/**
 * English interface strings for the rules page (namespace "rules").
 *
 * @type {object}
 */
export default {
  contents: 'On this page',
  hero: {
    eyebrow: 'DUNGEONS & DRAGONS · QUICK GUIDE',
    title: 'The rules behind the adventure.',
    description:
      'Dungeons & Dragons is a shared story where you make decisions, describe your actions, and let the dice decide when the outcome is uncertain. Here is the essential loop to start playing with confidence.',
  },
  intro: {
    kicker: 'THE BIG IDEA',
    title: 'A conversation powered by imagination',
    description:
      'One person, the Dungeon Master, describes the world and plays its inhabitants. The other players each control a hero. There is no single way to win: the table builds the story together, following a few rules that keep choices meaningful and fair.',
    pills: ['Describe', 'Choose', 'Roll', 'Discover'],
  },
  sections: {
    theGame: {
      kicker: '01 · THE TABLE',
      title: 'How the game works',
      description:
        'A session moves back and forth between description, decisions, and consequences. The Dungeon Master sets the scene; you tell them what your character does; the rules help resolve the uncertain moments.',
      cards: [
        { icon: 'DM', title: 'The Dungeon Master', description: 'Describes the world, plays allies and enemies, presents challenges, and adjudicates the rules.' },
        { icon: 'PC', title: 'The players', description: 'Each player speaks and acts for one character, making choices that shape the group’s shared adventure.' },
        { icon: '✦', title: 'The fiction', description: 'Say what your character attempts before thinking about the numbers. The story comes first; the sheet supports it.' },
      ],
    },
    theD20: {
      kicker: '02 · THE CORE ROLL',
      title: 'When do you roll a d20?',
      description:
        'Roll when an action has a meaningful chance of success and failure. Add the relevant ability modifier and, when your character is trained, their proficiency bonus. The total is compared with a target number.',
      cards: [
        { icon: 'd20', title: 'Ability checks', description: 'Use an ability and sometimes a skill to overcome an obstacle: sneak past a guard, recall lore, or climb a wall.' },
        { icon: '⚔', title: 'Attack rolls', description: 'Roll against a target’s Armor Class. Meet or beat it to hit; then roll the attack’s damage dice.' },
        { icon: '♢', title: 'Saving throws', description: 'Roll to resist a danger such as a spell, trap, poison, or a dragon’s breath.' },
      ],
      steps: [
        { title: 'Roll the d20', description: 'Start with the twenty-sided die: it is the uncertain part of the attempt.' },
        { title: 'Add the modifiers', description: 'Add the ability modifier, plus proficiency when the rules say you are proficient.' },
        { title: 'Compare the total', description: 'Meet or beat the Difficulty Class (DC) or Armor Class (AC) to succeed.' },
      ],
    },
    combat: {
      kicker: '03 · IN THE FRAY',
      title: 'Combat in six-second rounds',
      description:
        'Combat gives everyone a clear turn. Roll initiative to determine the order, then take one turn per round. A round represents roughly six seconds in the game world.',
      cards: [
        { icon: '⚡', title: 'Your turn', description: 'On your turn you can usually move and take one action. Some characters also have a bonus action, reaction, or extra attack.' },
        { icon: '↗', title: 'Your action', description: 'Attack, cast a spell, Dash, Disengage, Dodge, Help, Hide, Search, or use an object. Your abilities add more options.' },
        { icon: '❤', title: 'Hit points', description: 'Damage reduces hit points. At 0 hit points, a character falls unconscious and must make death saving throws.' },
      ],
    },
    yourCharacter: {
      kicker: '04 · YOUR HERO',
      title: 'What is on a character sheet?',
      description:
        'Your character sheet is a compact portrait of what your hero can do, how they face danger, and what makes them unique. Sheet Happens calculates the derived values so you can focus on choices.',
      cards: [
        { icon: 'STR', title: 'Ability scores', description: 'Strength, Dexterity, Constitution, Intelligence, Wisdom, and Charisma describe your hero’s fundamental talents.' },
        { icon: '✚', title: 'Proficiencies', description: 'Training with skills, tools, weapons, armor, and saving throws lets you add your proficiency bonus where it applies.' },
        { icon: '★', title: 'Race and class', description: 'Your species and class provide traits, equipment, spells, and features that define your approach to adventure.' },
      ],
    },
    levelingUp: {
      kicker: '05 · PROGRESSION',
      title: 'Growing from level 1 to 5',
      description:
        'As your character gains experience, their proficiency bonus improves and their class unlocks new features. At certain levels, you may improve ability scores or choose a feat, depending on your class rules.',
      cards: [
        { icon: '+1', title: 'More capability', description: 'Class features, spells, hit points, and sometimes extra attacks make your hero more versatile.' },
        { icon: '▲', title: 'Meaningful choices', description: 'Leveling is not only a bigger number: it is a chance to decide how your character grows.' },
        { icon: '∞', title: 'The story continues', description: 'Rules describe what your character can do; the table decides what those abilities mean in the story.' },
      ],
    },
  },
  next: {
    kicker: 'READY TO PLAY?',
    title: 'Build a character with the rules in mind.',
    description: 'Choose a species, class, abilities, skills, and weapons. Sheet Happens keeps the calculations visible and flags choices that need another look.',
    cta: 'Create a character',
    source: 'Read the free rules on D&D Beyond ↗',
  },
};
