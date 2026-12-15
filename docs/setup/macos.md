# Installation sous macOS

> **Autre système ?** [Windows (natif)](windows.md) · [WSL / Linux](wsl-linux.md) · [Retour au README](../../README.md#getting-started)

Ce guide installe PHP, Composer et Node.js avec [Homebrew](https://brew.sh/) et lance le backend avec [Laravel Sail](https://laravel.com/docs/sail) (Docker).

## Table des matières
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Problèmes courants](#problèmes-courants)

## Prérequis

**1. Installer Homebrew** (si ce n'est pas déjà fait) en suivant les instructions de [brew.sh](https://brew.sh/), puis vérifier : `brew --version`.

**2. Installer Git, PHP et Composer :**
```bash
brew install git php composer
php -v
composer -V
```
`php -v` doit afficher 8.3 ou plus. Le PHP de Homebrew inclut normalement les extensions requises par Laravel (voir [Extensions PHP requises](#extensions-php-requises)).

**3. Installer Node.js via nvm :**
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.zshrc
nvm install --lts
node -v
npm -v
```
`nvm install --lts` est l'étape qui installe réellement Node.js : nvm seul ne fournit que le gestionnaire de versions. `node -v` doit afficher 20 ou plus. (Si votre shell est bash, remplacez `~/.zshrc` par `~/.bash_profile` ou `~/.bashrc`, selon le fichier que l'installeur nvm a modifié.)

**4. Installer Docker Desktop** (nécessaire pour Laravel Sail) : [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/), en choisissant la version correspondant à votre puce (Apple Silicon ou Intel). Lancez-le une première fois, puis vérifiez : `docker --version` et `docker compose version`.

### Extensions PHP requises

Laravel a besoin de ces extensions : `ctype`, `curl`, `dom`, `fileinfo`, `filter`, `hash`, `mbstring`, `openssl`, `pcre`, `pdo`, `pdo_sqlite` (SQLite est utilisé par défaut en dev), `session`, `tokenizer`, `xml`. Pour vérifier celles qui sont chargées : `php -m`.

> [!WARNING]
> Si `composer install` échoue avec `Failed to enable crypto` ou `SSL: Handshake timed out`, ou si `php -m` ne liste pas `curl`/`openssl`/`mbstring`, vérifiez que `php` pointe bien vers la version Homebrew (`which php`) et non vers un autre PHP installé sur la machine.

## Installation

> [!NOTE]
> Ce dépôt est un monorepo à deux dossiers indépendants : `SheetHappens-Backend/` (API Laravel) et `SheetHappens-Frontend/` (SPA React/Vite). Chaque commande est lancée depuis le bon dossier, précisé à chaque étape.

### 1) Cloner le dépôt
```bash
git clone https://github.com/Gothrick/Dnd_Character_Creater.git
cd Dnd_Character_Creater
```

### 2) Backend (Laravel) avec Sail

1. Se placer dans le dossier backend :
   ```bash
   cd SheetHappens-Backend
   ```
2. Installer les dépendances PHP (nécessaire une première fois pour récupérer le binaire `vendor/bin/sail`) :
   ```bash
   composer install
   ```
3. Copier le fichier d'environnement et générer la clé :
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
4. Ajouter `APP_PORT=8000` dans `SheetHappens-Backend/.env`. Sans cette ligne, Sail expose l'application sur le port 80 (voir `compose.yaml`), alors que le frontend est configuré pour appeler le port 8000. SQLite est utilisé par défaut, aucune autre config DB n'est nécessaire (voir [Getting started](../../README.md#getting-started) dans le README).
5. Ajouter un alias `sail` dans votre `~/.zshrc` pour ne pas avoir à taper `./vendor/bin/sail` à chaque commande :
   ```bash
   echo "alias sail='[ -f sail ] && sh sail || sh vendor/bin/sail'" >> ~/.zshrc
   source ~/.zshrc
   ```
   > [!TIP]
   > Optionnel mais recommandé. Le README utilise cet alias ; sans lui, remplacez `sail` par `./vendor/bin/sail`.

### 3) Frontend (React)
Depuis la racine du dépôt :
```bash
cd SheetHappens-Frontend
npm install
cp .env.example .env
```

Le fichier `.env` du frontend contient `VITE_API_URL=http://127.0.0.1:8000/api`, ce qui correspond à l'adresse du backend : rien à modifier.

Installation terminée : pour lancer l'application (backend, base de données, frontend en mode développement ou release), suivez la section [Getting started](../../README.md#getting-started) du README (base de données, serveur API, frontend).

## Problèmes courants

| Symptôme | Piste |
| --- | --- |
| `nvm : command not found` après l'installation | Lancez `source ~/.zshrc` ou ouvrez un nouveau terminal. |
| `node` introuvable alors que nvm est installé | Vous avez oublié `nvm install --lts` (étape 3 des prérequis). |
| `Cannot connect to the Docker daemon` | Docker Desktop n'est pas lancé : ouvrez-le et attendez qu'il soit prêt. |
| `composer install` échoue avec des erreurs SSL/`curl` | Voir l'avertissement [Extensions PHP requises](#extensions-php-requises). |
| Le frontend n'arrive pas à joindre l'API | Vérifiez que `APP_PORT=8000` est bien dans `SheetHappens-Backend/.env`, puis relancez `sail down && sail up -d`. |
