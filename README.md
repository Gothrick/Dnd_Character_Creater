# Sheet Happens: D&D Character Builder

![PHP](https://img.shields.io/badge/PHP-8.3%2B-777BB4?style=flat-square&logo=php&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-dev-003B57?style=flat-square&logo=sqlite&logoColor=white)
[![tests](https://github.com/Gothrick/Dnd_Character_Creater/actions/workflows/tests.yml/badge.svg)](https://github.com/Gothrick/Dnd_Character_Creater/actions/workflows/tests.yml)

A full-stack web app for creating, editing and levelling up **Dungeons & Dragons 5e characters (levels 1 to 5)**. You pick a race and class and assign ability scores, and the app works out every derived value: modifiers, armor class, hit points, saving throws, skill bonuses and spell slots. The Player's Handbook rules are enforced on the server, so a character can't be saved in an illegal state.

It is a Laravel REST API with a separate React single-page app, built as a team project for a college course.

![Sheet Happens landing page](docs/screenshots/landing.jpg)

## Features

- **Guided character wizard.** Eight steps (race, class, ability scores, background, skills, class options, details, review) with the full rule check run live on the review step. Rule violations block saving; warnings are shown but allowed.
- **Four ways to set ability scores.** Standard array, point buy, dice rolls (with 3D dice) or manual entry.
- **Automatic derived stats.** Ability modifiers, proficiency bonus, armor class, initiative, passive perception, saving throws, skills (with expertise), hit points, spell save DC and spell attack bonus.
- **Level 1 to 5 progression.** A level-up flow that previews the next level's choices: subclass, ability score improvements, wizard spellbook and more.
- **Reference data included.** 9 races with subraces, 5 classes (Barbarian, Cleric, Fighter, Rogue, Wizard), 13 backgrounds, spells, weapons, tools, languages and class features, all seeded into the database.
- **Accounts.** Token authentication (Laravel Sanctum), rate-limited login and sign-up, account editing and deletion, and a limit of 5 characters per account.
- **English and French interface**, with the theme and language saved per user.
- **Sample characters and a rules guide** that visitors can browse without an account.
- **Responsive layout**, with a menu button for the navigation on phones.

| Dashboard | Character sheet |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.jpg) | ![Character sheet](docs/screenshots/character-sheet.jpg) |

| Creation wizard | Phone |
| --- | --- |
| ![Character creation wizard](docs/screenshots/create-race.jpg) | ![Character sheet on a phone](docs/screenshots/character-sheet-mobile.jpg) |

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Laravel 13 (PHP 8.3+), REST API, Sanctum token auth, Pest, PHPStan, Laravel Pint |
| Frontend | React 19, React Router, Vite, Tailwind CSS, Vitest, React Testing Library, oxlint |
| Database | SQLite in development; MySQL or MariaDB elsewhere |
| Tooling | GitHub Actions; Docker (Laravel Sail) optional on macOS and Linux |

## Where things are

The repository holds two independent apps, each with its own dependencies and tests.

```
SheetHappens-Backend/      Laravel API
  app/Support/             The rules engine (CharacterRuleValidator, CharacterCalculator)
  app/Http/Controllers/Api/  REST controllers: auth, characters, reference data, users
  app/Models/              Eloquent models (characters, races, classes, spells, ...)
  database/migrations/     Schema
  database/seeders/        D&D reference data (races, classes, backgrounds, spells, ...)
  lang/en, lang/fr/        Translated rule messages
  routes/api.php           Every API route
  tests/                   Pest tests (Feature/Api covers the API, Unit covers the rules)
  docs/API.md              API reference
  resources/js/            Laravel's React starter kit (login, settings, an API explorer);
                           not the player-facing app

SheetHappens-Frontend/     React single-page app (what players use)
  src/pages/               One component per route (landing, dashboard, wizard, sheet, ...)
  src/components/wizard/   The eight wizard steps and the ability score panels
  src/components/character/  Character sheet view, tooltips, weapon picker
  src/api/                 Fetch wrappers for the API
  src/lib/                 Client-side rule helpers (ability score methods, weapon rules, ...)
  src/translations/        English and French strings
  src/theme/, src/styles/  Colour palettes and CSS

docs/                      Setup guides (in French), project charter, README screenshots
design/maquette/           Original HTML mockup and exported images
.github/workflows/         CI: backend and frontend tests on every push
```

A few design points:

- **Rules live on the server.** `App\Support\CharacterRuleValidator` is the single source of truth. It backs both the draft-validation endpoint behind the wizard's review step and the save endpoints, so the UI and the API can't disagree.
- **Derived stats are computed, not stored.** `App\Support\CharacterCalculator` derives modifiers, hit points, spellcasting values and more from the character's choices.
- **Rule messages are localized** in the language the signed-in user picked.

The API is documented in [SheetHappens-Backend/docs/API.md](SheetHappens-Backend/docs/API.md), and the database schema is in [database-schema.drawio](SheetHappens-Backend/docs/database-schema.drawio) (open it with [diagrams.net](https://app.diagrams.net)).

## Getting started

You need PHP 8.3+ (with the `pdo_sqlite` extension), Composer 2, Node.js 20+ and Git. Step-by-step guides in French are in [docs/setup](docs/setup): [Windows](docs/setup/windows.md), [macOS](docs/setup/macos.md), [WSL / Linux](docs/setup/wsl-linux.md).

```bash
git clone https://github.com/Gothrick/Dnd_Character_Creater.git
cd Dnd_Character_Creater
```

**1. API** (first terminal, in `SheetHappens-Backend/`):

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed      # answer yes to create database/database.sqlite; loads the D&D data
php artisan serve               # http://127.0.0.1:8000
```

**2. Web app** (second terminal, in `SheetHappens-Frontend/`):

```bash
npm install
cp .env.example .env            # points the app at http://127.0.0.1:8000/api
npm run dev                     # http://localhost:5173
```

Open http://localhost:5173 and sign up, or log in with the local seed account `test@example.com` / `password` (it only exists in your local database).

On Windows PowerShell, use `Copy-Item` instead of `cp`. With Docker on macOS or Linux, run the API through Laravel Sail instead: add `APP_PORT=8000` to `.env`, then use `./vendor/bin/sail up -d` and `./vendor/bin/sail artisan migrate --seed`.

## Tests

```bash
# Backend: 204 Pest tests on an in-memory SQLite database
cd SheetHappens-Backend
php artisan test --compact

# Frontend: 355 Vitest tests, no backend needed (network calls are mocked)
cd SheetHappens-Frontend
npm test
npm run lint
```

GitHub Actions runs both suites, and the production build of the web app, on every push.

## About this project

Sheet Happens was built by a team of students as a course project at Cégep de Saint-Jean-sur-Richelieu (Quebec). The original project charter, in French, is in [docs/CHARTE.md](docs/CHARTE.md).

D&D and Dungeons & Dragons are trademarks of Wizards of the Coast. This is an unofficial fan project, not affiliated with or endorsed by Wizards of the Coast.
