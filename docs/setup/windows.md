# Installation sous Windows (natif)

> **Autre système ?** [WSL / Linux](wsl-linux.md) · [macOS](macos.md) · [Retour au README](../../README.md#getting-started)

Ce guide installe tout directement sous Windows (PowerShell), **sans Docker** : le backend est lancé avec `php artisan serve` et utilise SQLite. Si vous préférez [Laravel Sail](https://laravel.com/docs/sail) (Docker), Sail ne fonctionne sous Windows que via WSL2 : suivez plutôt le guide [WSL / Linux](wsl-linux.md).

## Table des matières
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Problèmes courants](#problèmes-courants)

## Prérequis

| Outil | Version requise | Installation | Vérifier l'installation |
| --- | --- | --- | --- |
| PHP | 8.3+ | [Laragon](https://laragon.org/download/) (recommandé) ou [windows.php.net/download](https://windows.php.net/download) | `php -v` |
| Composer | 2.x | Inclus dans Laragon, sinon [getcomposer.org/download](https://getcomposer.org/download/) (Composer-Setup.exe) | `composer -V` |
| Node.js (inclut npm) | 20.x LTS ou plus | Inclus dans Laragon, sinon [nodejs.org](https://nodejs.org/) ou [nvm-windows](https://github.com/coreybutler/nvm-windows) | `node -v` et `npm -v` |
| Git | dernière version stable | [git-scm.com/downloads](https://git-scm.com/downloads) | `git --version` |

> [!TIP]
> [Laragon](https://laragon.org/download/) installe PHP, Composer et Node.js en une seule fois, avec les bonnes extensions PHP déjà activées. C'est le chemin le plus court.

> [!NOTE]
> **Si vous installez nvm-windows**, installez ensuite Node.js avec `nvm install lts`, puis activez-le avec `nvm use lts` (ouvrez un nouveau terminal ; `nvm use` peut demander un terminal lancé en administrateur). La commande `nvm install --lts` est la syntaxe de nvm pour macOS/Linux/WSL et ne fonctionne pas sous nvm-windows.

### Extensions PHP requises

Laravel a besoin de ces extensions (déjà activées avec Laragon ; à vérifier dans `php.ini` avec une installation manuelle de PHP) :
`ctype`, `curl`, `dom`, `fileinfo`, `filter`, `hash`, `mbstring`, `openssl`, `pcre`, `pdo`, `pdo_sqlite` (SQLite est utilisé par défaut en dev), `session`, `tokenizer`, `xml`.

Pour lister celles qui sont chargées : `php -m`. Pour trouver le `php.ini` utilisé : `php --ini`. Une extension désactivée se réactive en retirant le `;` devant sa ligne `extension=...` dans ce fichier.

> [!WARNING]
> Si `composer install` échoue avec `Failed to enable crypto`, `SSL: Handshake timed out`, ou affiche `Composer is operating significantly slower than normal because you do not have the PHP curl extension enabled`, l'extension `curl` (parfois aussi `openssl`/`mbstring`) n'est pas activée. Activez-la dans `php.ini`, puis relancez un nouveau terminal avant de réessayer.

## Installation

> [!NOTE]
> Ce dépôt est un monorepo à deux dossiers indépendants : `SheetHappens-Backend/` (API Laravel) et `SheetHappens-Frontend/` (SPA React/Vite). Chaque commande est lancée depuis le bon dossier, précisé à chaque étape. Toutes les commandes sont pour **PowerShell**.

### 1) Cloner le dépôt
```powershell
git clone https://github.com/Gothrick/Dnd_Character_Creater.git
cd Dnd_Character_Creater
```

### 2) Backend (Laravel)
```powershell
cd SheetHappens-Backend
composer install
cp .env.example .env
php artisan key:generate
```

SQLite est utilisé par défaut : aucune configuration de base de données n'est nécessaire (voir [Getting started](../../README.md#getting-started) dans le README).

### 3) Frontend (React)
Depuis la racine du dépôt :
```powershell
cd SheetHappens-Frontend
npm install
cp .env.example .env
```

Le fichier `.env` du frontend contient `VITE_API_URL=http://127.0.0.1:8000/api`, ce qui correspond à l'adresse du backend : rien à modifier.

Installation terminée : pour lancer l'application (backend, base de données, frontend en mode développement ou release), suivez la section [Getting started](../../README.md#getting-started) du README (base de données, serveur API, frontend).

## Problèmes courants

| Symptôme | Piste |
| --- | --- |
| `php`, `composer` ou `node` : « commande introuvable » | Fermez et rouvrez le terminal après l'installation (le `PATH` n'est rechargé qu'à l'ouverture). Avec Laragon, vérifiez que ses dossiers sont bien dans le `PATH`. |
| `composer install` échoue avec des erreurs SSL/`curl` | Voir l'avertissement [Extensions PHP requises](#extensions-php-requises). |
| Le frontend n'arrive pas à joindre l'API | Vérifiez que `php artisan serve` tourne toujours et que `VITE_API_URL` dans `SheetHappens-Frontend/.env` pointe bien vers `http://127.0.0.1:8000/api`. |
| Le port 8000 est déjà pris | Lancez `php artisan serve --port=8001` et mettez à jour `VITE_API_URL` en conséquence. |
