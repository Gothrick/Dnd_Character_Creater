<?php

namespace Database\Seeders;

use App\Models\Background;
use App\Models\Skill;
use App\Models\Tool;
use Illuminate\Database\Seeder;

class BackgroundSeeder extends Seeder
{
    /**
     * Seed the backgrounds table with the 13 PHB backgrounds, their two
     * fixed skill proficiencies, and their tool/language grants. No PHB
     * background has more than one tool-choice category, so that slot is a
     * single nullable column rather than a choice-row table.
     */
    public function run(): void
    {
        $skills = Skill::all()->keyBy('name');
        $tools = Tool::all()->keyBy('name');

        foreach ($this->backgrounds() as $data) {
            $toolChoices = $data['tool_choices'] ?? [];
            $background = Background::updateOrCreate(
                ['name' => $data['name']],
                [
                    'feature_name' => $data['feature_name'],
                    'feature_description' => $data['feature_description'],
                    'extra_language_choice_count' => $data['extra_language_choice_count'] ?? 0,
                    'tool_choice_category' => $toolChoices[0] ?? null,
                ],
            );

            $skillIds = collect($data['skills'])->map(fn (string $name) => $skills[$name]->id)->all();
            $background->skills()->sync($skillIds);

            $fixedToolIds = collect($data['fixed_tools'] ?? [])->map(fn (string $name) => $tools[$name]->id)->all();
            $background->tools()->sync($fixedToolIds);
        }
    }

    /**
     * @return array<int, array{
     *     name: string,
     *     skills: array<int, string>,
     *     fixed_tools?: array<int, string>,
     *     tool_choices?: array<int, string>,
     *     feature_name: string,
     *     feature_description: string,
     *     extra_language_choice_count?: int,
     * }>
     */
    private function backgrounds(): array
    {
        return [
            [
                'name' => 'Acolyte',
                'skills' => ['Insight', 'Religion'],
                'extra_language_choice_count' => 2,
                'feature_name' => 'Shelter of the Faithful',
                'feature_description' => 'You and your adventuring companions can expect to receive free healing and care at a temple, shrine, or other established presence of your faith, though you must provide any material components needed for spells. Those who share your religion will support you (but only you) at a modest lifestyle.',
            ],
            [
                'name' => 'Charlatan',
                'skills' => ['Deception', 'Sleight of Hand'],
                'fixed_tools' => ['Disguise Kit', 'Forgery Kit'],
                'feature_name' => 'False Identity',
                'feature_description' => 'You have created a second identity that includes documentation, established acquaintances, and disguises that allow you to assume that persona. Additionally, you can forge documents, as long as you have seen an example of the kind of document or the handwriting you are trying to copy.',
            ],
            [
                'name' => 'Criminal',
                'skills' => ['Deception', 'Stealth'],
                'fixed_tools' => ["Thieves' Tools"],
                'tool_choices' => ['gaming_set'],
                'feature_name' => 'Criminal Contact',
                'feature_description' => 'You have a reliable and trustworthy contact who acts as your liaison to a network of other criminals. You know how to get messages to and from your contact, even over great distances.',
            ],
            [
                'name' => 'Entertainer',
                'skills' => ['Acrobatics', 'Performance'],
                'fixed_tools' => ['Disguise Kit'],
                'tool_choices' => ['musical_instrument'],
                'feature_name' => 'By Popular Demand',
                'feature_description' => "You can always find a place to perform, usually in an inn or tavern but possibly with a circus, at a theater, or even in a noble's court, and you receive free lodging and food of a modest or comfortable standard as long as you perform each night.",
            ],
            [
                'name' => 'Folk Hero',
                'skills' => ['Animal Handling', 'Survival'],
                'tool_choices' => ['artisan_tools'],
                'feature_name' => 'Rustic Hospitality',
                'feature_description' => 'Since you come from the ranks of the common folk, you fit in among them with ease. You can find a place to hide, rest, or recuperate among other commoners, unless you have shown yourself to be a danger to them.',
            ],
            [
                'name' => 'Guild Artisan',
                'skills' => ['Insight', 'Persuasion'],
                'tool_choices' => ['artisan_tools'],
                'extra_language_choice_count' => 1,
                'feature_name' => 'Guild Membership',
                'feature_description' => 'As an established and respected member of a guild, you can rely on certain benefits that membership provides, including lodging and food from fellow guild members and access to political connections through the guild.',
            ],
            [
                'name' => 'Hermit',
                'skills' => ['Medicine', 'Religion'],
                'fixed_tools' => ['Herbalism Kit'],
                'extra_language_choice_count' => 1,
                'feature_name' => 'Discovery',
                'feature_description' => 'The quiet seclusion of your extended hermitage gave you access to a unique and powerful discovery, whose nature and impact are left to you and your DM to determine.',
            ],
            [
                'name' => 'Noble',
                'skills' => ['History', 'Persuasion'],
                'tool_choices' => ['gaming_set'],
                'extra_language_choice_count' => 1,
                'feature_name' => 'Position of Privilege',
                'feature_description' => 'Thanks to your noble birth, people are inclined to think the best of you. You are welcome in high society, and people assume you have the right to be wherever you are.',
            ],
            [
                'name' => 'Outlander',
                'skills' => ['Athletics', 'Survival'],
                'tool_choices' => ['musical_instrument'],
                'extra_language_choice_count' => 1,
                'feature_name' => 'Wanderer',
                'feature_description' => 'You have an excellent memory for maps and geography, and you can always recall the general layout of terrain, settlements, and other features around you. You can find food and fresh water for yourself and up to five other people each day, provided that the land offers berries, small game, water, and so forth.',
            ],
            [
                'name' => 'Sage',
                'skills' => ['Arcana', 'History'],
                'extra_language_choice_count' => 2,
                'feature_name' => 'Researcher',
                'feature_description' => 'When you attempt to learn or recall a piece of lore, if you do not know that information, you often know where and from whom you can obtain it, usually from a library, scriptorium, university, or a sage or other learned person or creature.',
            ],
            [
                'name' => 'Sailor',
                'skills' => ['Athletics', 'Perception'],
                'fixed_tools' => ["Navigator's Tools"],
                'feature_name' => "Ship's Passage",
                'feature_description' => 'When you need to, you can secure free passage on a sailing ship for yourself and your adventuring companions, in return for assisting the crew during the voyage.',
            ],
            [
                'name' => 'Soldier',
                'skills' => ['Athletics', 'Intimidation'],
                'tool_choices' => ['gaming_set'],
                'feature_name' => 'Military Rank',
                'feature_description' => 'You have a military rank from your career as a soldier. Soldiers loyal to your former military organization still recognize your authority and influence, and they defer to you if they are of a lower rank.',
            ],
            [
                'name' => 'Urchin',
                'skills' => ['Sleight of Hand', 'Stealth'],
                'fixed_tools' => ['Disguise Kit', "Thieves' Tools"],
                'feature_name' => 'City Secrets',
                'feature_description' => 'You know the secret patterns and flow to cities and can find passages through the urban sprawl that others would miss. When you are not in combat, you (and companions you lead) can travel between any two locations in the city twice as fast as your speed would normally allow.',
            ],
        ];
    }
}
