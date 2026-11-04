<?php

namespace Database\Seeders;

use App\Models\CharacterClass;
use App\Models\Spell;
use Illuminate\Database\Seeder;

class SpellSeeder extends Seeder
{
    /**
     * Seed the spells table with the PHB cantrips and spells of levels 1 to 3
     * that Clerics and Wizards can use up to character level 5 (level-2
     * spells unlock at character level 3, level-3 spells at level 5), and
     * link each spell to its class(es) via class_spell. A handful of spells (Light, Mending,
     * Detect Magic, Protection from Evil and Good) are genuinely on both
     * the Cleric and Wizard PHB spell lists.
     */
    public function run(): void
    {
        $classes = CharacterClass::all()->keyBy('name');

        foreach ($this->spells() as $data) {
            $spell = Spell::updateOrCreate(
                ['name' => $data['name']],
                [
                    'level' => $data['level'],
                    'school' => $data['school'],
                    'description' => $data['description'],
                ],
            );

            $classIds = collect($data['classes'])
                ->map(fn (string $className) => $classes[$className]->id)
                ->all();

            $spell->classes()->sync($classIds);
        }
    }

    /**
     * @return array<int, array{name: string, level: int, school: string, description: string, classes: array<int, string>}>
     */
    private function spells(): array
    {
        return [
            // Cleric cantrips
            ['name' => 'Guidance', 'level' => 0, 'school' => 'Divination', 'classes' => ['Cleric'], 'description' => 'You touch one willing creature. Once before the spell ends, the target can roll a d4 and add the number rolled to one ability check of its choice.'],
            ['name' => 'Resistance', 'level' => 0, 'school' => 'Abjuration', 'classes' => ['Cleric'], 'description' => 'You touch one willing creature. Once before the spell ends, the target can roll a d4 and add the number rolled to one saving throw of its choice.'],
            ['name' => 'Sacred Flame', 'level' => 0, 'school' => 'Evocation', 'classes' => ['Cleric'], 'description' => 'Flame-like radiance descends on a creature that you can see within range. The target must succeed on a Dexterity saving throw or take 1d8 radiant damage. The target gains no benefit from cover for this saving throw.'],
            ['name' => 'Spare the Dying', 'level' => 0, 'school' => 'Necromancy', 'classes' => ['Cleric'], 'description' => 'You touch a living creature that has 0 hit points. The creature becomes stable.'],
            ['name' => 'Thaumaturgy', 'level' => 0, 'school' => 'Transmutation', 'classes' => ['Cleric'], 'description' => 'You manifest a minor wonder, a sign of supernatural power, within range, such as your voice booming, flames flickering, harmless tremors, or your eyes glowing briefly.'],

            // Cantrips shared by Cleric and Wizard
            ['name' => 'Light', 'level' => 0, 'school' => 'Evocation', 'classes' => ['Cleric', 'Wizard'], 'description' => 'You touch one object that is no larger than 10 feet in any dimension. Until the spell ends, the object sheds bright light in a 20-foot radius and dim light for an additional 20 feet.'],
            ['name' => 'Mending', 'level' => 0, 'school' => 'Transmutation', 'classes' => ['Cleric', 'Wizard'], 'description' => 'This spell repairs a single break or tear in an object you touch, such as a broken chain link, two halves of a broken key, a torn cloak, or a leaking wineskin.'],

            // Wizard cantrips
            ['name' => 'Acid Splash', 'level' => 0, 'school' => 'Conjuration', 'classes' => ['Wizard'], 'description' => 'You hurl a bubble of acid. Choose one creature within range, or choose two creatures within range that are within 5 feet of each other. A target must succeed on a Dexterity saving throw or take 1d6 acid damage.'],
            ['name' => 'Chill Touch', 'level' => 0, 'school' => 'Necromancy', 'classes' => ['Wizard'], 'description' => "You create a ghostly, skeletal hand in the space of a creature within range. Make a ranged spell attack against the creature, dealing 1d8 necrotic damage on a hit; the target can't regain hit points until the start of your next turn."],
            ['name' => 'Dancing Lights', 'level' => 0, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => 'You create up to four torch-sized lights within range, making them appear as torches, lanterns, or glowing orbs that hover in the air for the duration.'],
            ['name' => 'Fire Bolt', 'level' => 0, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => 'You hurl a mote of fire at a creature or object within range. Make a ranged spell attack against the target. On a hit, the target takes 1d10 fire damage.'],
            ['name' => 'Mage Hand', 'level' => 0, 'school' => 'Conjuration', 'classes' => ['Wizard'], 'description' => 'A spectral, floating hand appears at a point you choose within range. The hand lasts for the duration and can manipulate objects, open unlocked doors and containers, and pour out the contents of a vial.'],
            ['name' => 'Message', 'level' => 0, 'school' => 'Transmutation', 'classes' => ['Wizard'], 'description' => 'You point your finger toward a creature within range and whisper a message. The target hears the message and can reply in a whisper that only you can hear.'],
            ['name' => 'Minor Illusion', 'level' => 0, 'school' => 'Illusion', 'classes' => ['Wizard'], 'description' => 'You create a sound or an image of an object within range that lasts for the duration. The illusion also ends if you dismiss it as an action or cast this spell again.'],
            ['name' => 'Poison Spray', 'level' => 0, 'school' => 'Conjuration', 'classes' => ['Wizard'], 'description' => 'You extend your hand toward a creature you can see within range and project a puff of noxious gas. The creature must succeed on a Constitution saving throw or take 1d12 poison damage.'],
            ['name' => 'Prestidigitation', 'level' => 0, 'school' => 'Transmutation', 'classes' => ['Wizard'], 'description' => 'This spell is a minor magical trick that novice spellcasters use for practice, such as creating a harmless sensory effect, lighting a candle, or cleaning a small object.'],
            ['name' => 'Ray of Frost', 'level' => 0, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => 'A frigid beam of blue-white light streaks toward a creature within range. Make a ranged spell attack against the target. On a hit, it takes 1d8 cold damage, and its speed is reduced by 10 feet until the start of your next turn.'],
            ['name' => 'Shocking Grasp', 'level' => 0, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => "Lightning springs from your hand to deliver a shock to a creature you try to touch. Make a melee spell attack against the target, with advantage if the target is wearing armor made of metal. On a hit, the target takes 1d8 lightning damage and can't take reactions until the start of its next turn."],
            ['name' => 'True Strike', 'level' => 0, 'school' => 'Divination', 'classes' => ['Wizard'], 'description' => "You extend your hand and point a finger at a target in range. Your magic grants you a brief insight into the target's defenses. On your next turn, you gain advantage on your first attack roll against the target."],

            // Cleric level 1 spells
            ['name' => 'Bless', 'level' => 1, 'school' => 'Enchantment', 'classes' => ['Cleric'], 'description' => 'You bless up to three creatures of your choice within range. Whenever a target makes an attack roll or a saving throw before the spell ends, the target can add a 1d4 to the attack roll or saving throw.'],
            ['name' => 'Command', 'level' => 1, 'school' => 'Enchantment', 'classes' => ['Cleric'], 'description' => 'You speak a one-word command to a creature you can see within range. The target must succeed on a Wisdom saving throw or follow the command on its next turn.'],
            ['name' => 'Create or Destroy Water', 'level' => 1, 'school' => 'Transmutation', 'classes' => ['Cleric'], 'description' => 'You either create or destroy water. You can create up to 10 gallons of clean water within range, or destroy water in an open container within range.'],
            ['name' => 'Cure Wounds', 'level' => 1, 'school' => 'Evocation', 'classes' => ['Cleric'], 'description' => 'A creature you touch regains a number of hit points equal to 1d8 + your spellcasting ability modifier. This spell has no effect on undead or constructs.'],
            ['name' => 'Detect Evil and Good', 'level' => 1, 'school' => 'Divination', 'classes' => ['Cleric'], 'description' => 'For the duration, you know if there is an aberration, celestial, elemental, fey, fiend, or undead within 30 feet of you, as well as where the creature is located.'],
            ['name' => 'Detect Poison and Disease', 'level' => 1, 'school' => 'Divination', 'classes' => ['Cleric'], 'description' => 'For the duration, you can sense the presence and location of poisons, poisonous creatures, and diseases within 30 feet of you.'],
            ['name' => 'Guiding Bolt', 'level' => 1, 'school' => 'Evocation', 'classes' => ['Cleric'], 'description' => 'A flash of light streaks toward a creature of your choice within range. Make a ranged spell attack against the target. On a hit, the target takes 4d6 radiant damage, and the next attack roll made against this target before the end of your next turn has advantage.'],
            ['name' => 'Healing Word', 'level' => 1, 'school' => 'Evocation', 'classes' => ['Cleric'], 'description' => 'A creature of your choice that you can see within range regains hit points equal to 1d4 + your spellcasting ability modifier.'],
            ['name' => 'Inflict Wounds', 'level' => 1, 'school' => 'Necromancy', 'classes' => ['Cleric'], 'description' => 'Make a melee spell attack against a creature you can reach. On a hit, the target takes 3d10 necrotic damage.'],
            ['name' => 'Purify Food and Drink', 'level' => 1, 'school' => 'Transmutation', 'classes' => ['Cleric'], 'description' => 'All nonmagical food and drink within a 5-foot-radius sphere centered on a point of your choice within range is purified and rendered free of poison and disease.'],
            ['name' => 'Sanctuary', 'level' => 1, 'school' => 'Abjuration', 'classes' => ['Cleric'], 'description' => 'You ward a creature within range against attack. Until the spell ends, any creature who targets the warded creature with an attack or a harmful spell must first make a Wisdom saving throw.'],
            ['name' => 'Shield of Faith', 'level' => 1, 'school' => 'Abjuration', 'classes' => ['Cleric'], 'description' => 'A shimmering field appears and surrounds a creature of your choice within range, granting it a +2 bonus to AC for the duration.'],

            // Level 1 spells shared by Cleric and Wizard
            ['name' => 'Detect Magic', 'level' => 1, 'school' => 'Divination', 'classes' => ['Cleric', 'Wizard'], 'description' => 'For the duration, you sense the presence of magic within 30 feet of you. If you sense magic in this way, you can use your action to see a faint aura around any visible creature or object in the area that bears magic.'],
            ['name' => 'Protection from Evil and Good', 'level' => 1, 'school' => 'Abjuration', 'classes' => ['Cleric', 'Wizard'], 'description' => 'Until the spell ends, one willing creature you touch is protected against certain types of creatures: aberrations, celestials, elementals, fey, fiends, and undead.'],

            // Wizard level 1 spells
            ['name' => 'Mage Armor', 'level' => 1, 'school' => 'Abjuration', 'classes' => ['Wizard'], 'description' => "You touch a willing creature who isn't wearing armor, and a protective magical force surrounds it until the spell ends. The target's base AC becomes 13 + its Dexterity modifier."],
            ['name' => 'Magic Missile', 'level' => 1, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => 'You create three glowing darts of magical force. Each dart hits a creature of your choice that you can see within range, dealing 1d4 + 1 force damage.'],
            ['name' => 'Shield', 'level' => 1, 'school' => 'Abjuration', 'classes' => ['Wizard'], 'description' => 'An invisible barrier of magical force appears and protects you, giving you a +5 bonus to AC until the start of your next turn, including against the triggering attack, and you take no damage from magic missile.'],
            ['name' => 'Identify', 'level' => 1, 'school' => 'Divination', 'classes' => ['Wizard'], 'description' => 'You choose one object that you must touch throughout the casting of the spell. If it is a magic item or some other magic-imbued object, you learn its properties and how to use them.'],
            ['name' => 'Sleep', 'level' => 1, 'school' => 'Enchantment', 'classes' => ['Wizard'], 'description' => 'This spell sends creatures into a magical slumber. Roll 5d8; the total is how many hit points of creatures this spell can affect, starting with the creature that has the lowest current hit points.'],
            ['name' => 'Burning Hands', 'level' => 1, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => 'As you hold your hands with thumbs touching and fingers spread, a thin sheet of flame shoots forth. Each creature in a 15-foot cone must make a Dexterity saving throw, taking 3d6 fire damage on a failed save.'],
            ['name' => 'Charm Person', 'level' => 1, 'school' => 'Enchantment', 'classes' => ['Wizard'], 'description' => 'You attempt to charm a humanoid you can see within range. It must make a Wisdom saving throw, with advantage if you or your companions are fighting it. If it fails, it is charmed by you until the spell ends.'],
            ['name' => 'Comprehend Languages', 'level' => 1, 'school' => 'Divination', 'classes' => ['Wizard'], 'description' => 'For the duration, you understand the literal meaning of any spoken language that you hear, and any written language that you see.'],
            ['name' => 'Feather Fall', 'level' => 1, 'school' => 'Transmutation', 'classes' => ['Wizard'], 'description' => "Choose up to five falling creatures within range. A falling creature's rate of descent slows to 60 feet per round until the spell ends."],
            ['name' => 'Find Familiar', 'level' => 1, 'school' => 'Conjuration', 'classes' => ['Wizard'], 'description' => 'You gain the service of a familiar, a spirit that takes an animal form you choose, which can help you in your adventures.'],
            ['name' => 'Grease', 'level' => 1, 'school' => 'Conjuration', 'classes' => ['Wizard'], 'description' => 'Slick grease covers the ground in a 10-foot square centered on a point within range. Each creature in the area must succeed on a Dexterity saving throw or fall prone.'],
            ['name' => 'Thunderwave', 'level' => 1, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => 'A wave of thunderous force sweeps out from you. Each creature in a 15-foot cube must make a Constitution saving throw, taking 2d8 thunder damage and being pushed 10 feet away on a failed save.'],
            ['name' => 'Silent Image', 'level' => 1, 'school' => 'Illusion', 'classes' => ['Wizard'], 'description' => 'You create the image of an object, a creature, or some other visible phenomenon that is no larger than a 15-foot cube. The image lasts for the duration, but it creates no sound, smell, or other sensory effect.'],

            // Level 2 spells (castable from character level 3)
            ['name' => 'Aid', 'level' => 2, 'school' => 'Abjuration', 'classes' => ['Cleric'], 'description' => 'Up to three creatures of your choice within range gain 5 extra hit points, and their hit point maximum rises by 5, for 8 hours.'],
            ['name' => 'Augury', 'level' => 2, 'school' => 'Divination', 'classes' => ['Cleric'], 'description' => 'You receive an omen about the results of a course of action you plan to take within the next 30 minutes: weal, woe, both, or nothing.'],
            ['name' => 'Blindness/Deafness', 'level' => 2, 'school' => 'Necromancy', 'classes' => ['Cleric', 'Wizard'], 'description' => 'One creature you can see must make a Constitution saving throw or be blinded or deafened (your choice) for up to 1 minute.'],
            ['name' => 'Hold Person', 'level' => 2, 'school' => 'Enchantment', 'classes' => ['Cleric', 'Wizard'], 'description' => 'A humanoid you can see must succeed on a Wisdom saving throw or be paralyzed for the duration, repeating the save at the end of each of its turns.'],
            ['name' => 'Lesser Restoration', 'level' => 2, 'school' => 'Abjuration', 'classes' => ['Cleric'], 'description' => 'You touch a creature and end one disease or one condition afflicting it: blinded, deafened, paralyzed, or poisoned.'],
            ['name' => 'Prayer of Healing', 'level' => 2, 'school' => 'Evocation', 'classes' => ['Cleric'], 'description' => 'Up to six creatures of your choice that you can see each regain 2d8 + your spellcasting ability modifier hit points. Takes 10 minutes to cast.'],
            ['name' => 'Silence', 'level' => 2, 'school' => 'Illusion', 'classes' => ['Cleric'], 'description' => 'No sound can be created within or pass through a 20-foot-radius sphere; creatures inside are deafened and can\'t cast spells with verbal components.'],
            ['name' => 'Spiritual Weapon', 'level' => 2, 'school' => 'Evocation', 'classes' => ['Cleric'], 'description' => 'You create a floating spectral weapon that you can command as a bonus action to make a melee spell attack, dealing 1d8 + your spellcasting modifier force damage.'],
            ['name' => 'Zone of Truth', 'level' => 2, 'school' => 'Enchantment', 'classes' => ['Cleric'], 'description' => 'Creatures in a 15-foot-radius sphere that fail a Charisma saving throw can\'t speak a deliberate lie while in the area.'],
            ['name' => 'Blur', 'level' => 2, 'school' => 'Illusion', 'classes' => ['Wizard'], 'description' => 'Your body becomes blurred and wavering: attack rolls against you have disadvantage for the duration.'],
            ['name' => 'Darkvision', 'level' => 2, 'school' => 'Transmutation', 'classes' => ['Wizard'], 'description' => 'You touch a willing creature to grant it darkvision out to 60 feet for 8 hours.'],
            ['name' => 'Invisibility', 'level' => 2, 'school' => 'Illusion', 'classes' => ['Wizard'], 'description' => 'A creature you touch becomes invisible until the spell ends, or until it attacks or casts a spell.'],
            ['name' => 'Knock', 'level' => 2, 'school' => 'Transmutation', 'classes' => ['Wizard'], 'description' => 'Choose an object you can see: a lock, bar or magical seal on it opens, with a loud knock audible from 300 feet away.'],
            ['name' => 'Levitate', 'level' => 2, 'school' => 'Transmutation', 'classes' => ['Wizard'], 'description' => 'One creature or loose object rises vertically up to 20 feet and stays suspended there; an unwilling creature can resist with a Constitution save.'],
            ['name' => 'Misty Step', 'level' => 2, 'school' => 'Conjuration', 'classes' => ['Wizard'], 'description' => 'Briefly surrounded by silvery mist, you teleport up to 30 feet to an unoccupied space you can see, as a bonus action.'],
            ['name' => 'Mirror Image', 'level' => 2, 'school' => 'Illusion', 'classes' => ['Wizard'], 'description' => 'Three illusory duplicates of yourself appear and move with you, making attacks likely to hit a duplicate instead of you.'],
            ['name' => 'Scorching Ray', 'level' => 2, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => 'You create three rays of fire and hurl them at targets within range; each ray is a ranged spell attack dealing 2d6 fire damage on a hit.'],
            ['name' => 'Shatter', 'level' => 2, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => 'A painfully loud ringing noise erupts in a 10-foot-radius sphere: each creature there makes a Constitution save, taking 3d8 thunder damage on a failure.'],
            ['name' => 'Suggestion', 'level' => 2, 'school' => 'Enchantment', 'classes' => ['Wizard'], 'description' => 'You suggest a reasonable-sounding course of activity to a creature that can hear and understand you; it must succeed on a Wisdom save or follow it.'],
            ['name' => 'Web', 'level' => 2, 'school' => 'Conjuration', 'classes' => ['Wizard'], 'description' => 'Thick, sticky webbing fills a 20-foot cube; creatures entering it or starting their turn there must make a Dexterity save or be restrained.'],

            // Level 3 spells (castable from character level 5)
            ['name' => 'Beacon of Hope', 'level' => 3, 'school' => 'Abjuration', 'classes' => ['Cleric'], 'description' => 'Any number of creatures within range gain advantage on Wisdom saving throws and death saving throws, and regain the maximum possible hit points from healing.'],
            ['name' => 'Daylight', 'level' => 3, 'school' => 'Evocation', 'classes' => ['Cleric'], 'description' => 'A 60-foot-radius sphere of bright light spreads from a point you choose, dispelling magical darkness of 3rd level or lower that it overlaps.'],
            ['name' => 'Dispel Magic', 'level' => 3, 'school' => 'Abjuration', 'classes' => ['Cleric', 'Wizard'], 'description' => 'Choose a creature, object or magical effect: any spell of 3rd level or lower on it ends; a higher-level spell ends on a successful ability check.'],
            ['name' => 'Mass Healing Word', 'level' => 3, 'school' => 'Evocation', 'classes' => ['Cleric'], 'description' => 'As a bonus action, up to six creatures you can see each regain 1d4 + your spellcasting ability modifier hit points.'],
            ['name' => 'Protection from Energy', 'level' => 3, 'school' => 'Abjuration', 'classes' => ['Cleric', 'Wizard'], 'description' => 'A willing creature you touch gains resistance to one damage type of your choice: acid, cold, fire, lightning, or thunder.'],
            ['name' => 'Remove Curse', 'level' => 3, 'school' => 'Abjuration', 'classes' => ['Cleric', 'Wizard'], 'description' => 'At your touch, all curses affecting one creature or object end.'],
            ['name' => 'Revivify', 'level' => 3, 'school' => 'Necromancy', 'classes' => ['Cleric'], 'description' => 'You touch a creature that has died within the last minute. It returns to life with 1 hit point. Requires diamonds worth 300 gp, which the spell consumes.'],
            ['name' => 'Speak with Dead', 'level' => 3, 'school' => 'Necromancy', 'classes' => ['Cleric'], 'description' => 'You grant a corpse the semblance of life so that it can answer up to five questions you ask it, based on what it knew in life.'],
            ['name' => 'Spirit Guardians', 'level' => 3, 'school' => 'Conjuration', 'classes' => ['Cleric'], 'description' => 'Protective spirits flit around you in a 15-foot radius: enemies there have their speed halved and take 3d8 radiant or necrotic damage on a failed Wisdom save.'],
            ['name' => 'Counterspell', 'level' => 3, 'school' => 'Abjuration', 'classes' => ['Wizard'], 'description' => 'As a reaction, you interrupt a creature casting a spell within 60 feet: a spell of 3rd level or lower fails, and a higher one fails on a successful ability check.'],
            ['name' => 'Fireball', 'level' => 3, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => 'A bright streak blossoms into an explosion of flame: each creature in a 20-foot-radius sphere makes a Dexterity save, taking 8d6 fire damage on a failure, or half on a success.'],
            ['name' => 'Fly', 'level' => 3, 'school' => 'Transmutation', 'classes' => ['Wizard'], 'description' => 'A willing creature you touch gains a flying speed of 60 feet for the duration.'],
            ['name' => 'Haste', 'level' => 3, 'school' => 'Transmutation', 'classes' => ['Wizard'], 'description' => 'A willing creature\'s speed doubles, it gains +2 AC, advantage on Dexterity saves and an extra limited action each turn; when the spell ends it loses its next turn.'],
            ['name' => 'Hypnotic Pattern', 'level' => 3, 'school' => 'Illusion', 'classes' => ['Wizard'], 'description' => 'A twisting pattern of colors fills a 30-foot cube: creatures that see it and fail a Wisdom save are charmed and incapacitated for the duration.'],
            ['name' => 'Lightning Bolt', 'level' => 3, 'school' => 'Evocation', 'classes' => ['Wizard'], 'description' => 'A 100-foot line of lightning blasts out from you: each creature in it makes a Dexterity save, taking 8d6 lightning damage on a failure, or half on a success.'],
            ['name' => 'Slow', 'level' => 3, 'school' => 'Transmutation', 'classes' => ['Wizard'], 'description' => 'Up to six creatures in a 40-foot cube that fail a Wisdom save have their speed halved, take -2 to AC and Dexterity saves, and can do less on their turns.'],
            ['name' => 'Tongues', 'level' => 3, 'school' => 'Divination', 'classes' => ['Wizard'], 'description' => 'A creature you touch can understand any spoken language it hears, and is understood when it speaks.'],
        ];
    }
}
