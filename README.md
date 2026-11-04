# Sheet Happens — D&D Character Builder

![PHP](https://img.shields.io/badge/PHP-8.3%2B-777BB4?style=flat-square&logo=php&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-dev-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-204%20backend%20%C2%B7%20354%20frontend-2EA44F?style=flat-square)

A full-stack web app for creating, editing, and levelling up **Dungeons & Dragons 5e characters (levels 1–5)**. Pick a race and class, assign ability scores, and every derived value (modifiers, armor class, hit points, saving throws, skill bonuses, spell slots) is calculated for you, while the Player's Handbook rules are enforced on the server so a character can't be saved in an illegal state.

![Sheet Happens landing page](docs/screenshots/landing.jpg)

## Features

- **Guided character wizard.** Eight steps (race, class, ability scores, background, skills, class options, details, review) with live rule validation. Violations block saving; warnings are shown but allowed.
- **Four ways to set ability scores.** Standard array, point buy, dice rolls, or manual entry.
- **Automatic derived stats.** Ability modifiers, proficiency bonus, armor class, initiative, passive perception, saving throws, skills (with expertise), hit points, spellcasting DC and attack bonus.
- **Level 1 to 5 progression.** A level-up flow with a preview of the next level's choices: subclass, ability score improvements, wizard spellbook, and more.
- **Reference data included.** 9 races with subraces, 5 classes (Barbarian, Cleric, Fighter, Wizard, Rogue), 13 backgrounds, spells, weapons, tools, languages, and features, all seeded into the database.
- **Accounts.** Token authentication (Laravel Sanctum), rate-limited login and sign-up, account editing and deletion, and a cap of 5 characters per account.
- **English and French interface**, with per-user theme and language preferences.
- **Sample characters and a rules guide** that visitors can browse without an account.
- **Responsive design** for desktop and mobile.

| Dashboard | Character sheet |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.jpg) | ![Character sheet](docs/screenshots/character-sheet.jpg) |

| Creation wizard | Mobile |
| --- | --- |
| ![Character creation wizard](docs/screenshots/create-race.jpg) | ![Character sheet on mobile](docs/screenshots/character-sheet-mobile.jpg) |

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Laravel 13 (PHP 8.3+), REST API, Sanctum token auth, Pest, PHPStan, Laravel Pint |
| Frontend | React 19, React Router, Vite, Tailwind CSS, Vitest, React Testing Library |
| Database | SQLite in development; MySQL or MariaDB in other environments |
| Tooling | Docker (Laravel Sail) on macOS and Linux, native PHP on Windows |

## Project structure

This is a monorepo with two independent apps:

```
SheetHappens-Backend/    Laravel API: models, migrations, seeders, rule validator, tests
SheetHappens-Frontend/   React single-page app (Vite)
docs/                    Setup guides (Windows, macOS, WSL/Linux) and the project charter
design/maquette/         Original HTML mockups and exported images
```

The API is documented in [SheetHappens-Backend/docs/API.md](SheetHappens-Backend/docs/API.md), and the database schema is in [database-schema.drawio](SheetHappens-Backend/docs/database-schema.drawio) (open it with [diagrams.net](https://app.diagrams.net)).

A few design points worth knowing:

- **Rules live on the server.** `App\Support\CharacterRuleValidator` is the single source of truth. It backs both the draft-validation endpoint used by the wizard and the save endpoints, so the UI and the API can't disagree.
- **Derived stats are computed, not stored.** `App\Support\CharacterCalculator` derives modifiers, hit points, spellcasting values, and more from the character's choices.
- **Rule messages are localized**, in the language the signed-in user selected.

## Getting started

Requirements: PHP 8.3+, Composer 2, Node.js 20+, and Git. On macOS and Linux the backend runs through Docker (Laravel Sail). Step-by-step guides (written in French) are in [docs/setup](docs/setup): [Windows](docs/setup/windows.md), [macOS](docs/setup/macos.md), [WSL / Linux](docs/setup/wsl-linux.md).

Quick start with native PHP, in two terminals:

```bash
git clone https://github.com/Gothrick/Dnd_Character_Creater.git
cd Dnd_Character_Creater
```

**Backend** (`SheetHappens-Backend/`):

```bash
composer install
cp .env.example .env            # Windows PowerShell: Copy-Item .env.example .env
php artisan key:generate
touch database/database.sqlite  # Windows PowerShell: New-Item database/database.sqlite
php artisan migrate --seed      # --seed loads the D&D reference data
php artisan serve               # http://127.0.0.1:8000
```

**Frontend** (`SheetHappens-Frontend/`):

```bash
npm install
echo "VITE_API_URL=http://127.0.0.1:8000/api" > .env
npm run dev                     # http://localhost:5173
```

The seeder also creates a local demo account (`test@example.com` / `password`). It exists for development only.

## Tests

```bash
# Backend (204 tests): run `composer setup` once so the assets are built
cd SheetHappens-Backend
php artisan test --compact

# Frontend (354 tests, no backend needed: network calls are mocked)
cd SheetHappens-Frontend
npm test
```

## About this project

Sheet Happens started as a course project at Cégep de Saint-Jean-sur-Richelieu. The original project charter (in French) is kept in [docs/CHARTE.md](docs/CHARTE.md).

D&D and Dungeons & Dragons are trademarks of Wizards of the Coast. This is an unofficial fan project and is not affiliated with or endorsed by them.
