# Installation sous WSL / Linux (Ubuntu/Debian)

> **Autre système ?** [Windows (natif)](windows.md) · [macOS](macos.md) · [Retour au README](../../README.md#getting-started)

Ce guide installe PHP, Composer et Node.js dans Ubuntu/Debian (y compris Ubuntu sous WSL2) et lance le backend avec [Laravel Sail](https://laravel.com/docs/sail) (Docker).

## Table des matières
- [Installation sous WSL / Linux (Ubuntu/Debian)](#installation-sous-wsl--linux-ubuntudebian)
  - [Table des matières](#table-des-matières)
  - [Prérequis](#prérequis)
    - [Extensions PHP requises](#extensions-php-requises)
  - [Installation](#installation)
    - [1) Cloner le dépôt](#1-cloner-le-dépôt)
    - [2) Backend (Laravel) avec Sail](#2-backend-laravel-avec-sail)
    - [3) Frontend (React)](#3-frontend-react)
  - [Problèmes courants](#problèmes-courants)

> [!IMPORTANT]
> Sous WSL, clonez et travaillez sur le dépôt depuis le filesystem Linux de WSL (ex. `~/projects/...`), pas depuis `/mnt/c/...` ou `/mnt/d/...`. `npm install`/`composer install` sur un dossier monté Windows est nettement plus lent et peut provoquer des erreurs de permissions/symlinks.

## Prérequis

Le PHP installé via `apt` n'active pas toutes les extensions requises par défaut, et Composer/Node.js ne s'installent pas comme des commandes globales tout seuls. Suivez ces étapes dans l'ordre, dans votre terminal Ubuntu/Debian.

**1. Installer Git, PHP CLI et les extensions requises par Laravel** (PHP 8.3+) :
```bash
$ apt update
$ apt install git php-cli php-curl php-mbstring php-xml php-zip php-sqlite3 unzip ca-certificates -y
php -v
```

> [!NOTE]
> `php -v` doit afficher 8.3 ou plus. Sur une distribution plus ancienne, `apt` peut proposer une version trop vieille : dans ce cas, ajoutez un dépôt PHP tiers (par exemple [ppa:ondrej/php](https://launchpad.net/~ondrej/+archive/ubuntu/php) sur Ubuntu) avant de relancer la commande.

**2. Installer Composer comme commande globale** (le script d'installation officiel ne crée qu'un `composer.phar` local sinon) :
```bash
php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
$ php composer-setup.php --install-dir=/usr/local/bin --filename=composer
php -r "unlink('composer-setup.php');"
composer -V
```

**3. Installer Node.js via nvm** (recommandé sous WSL plutôt que l'installeur Windows, qui n'est pas visible depuis WSL) :
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install --lts
node -v
npm -v
```
`nvm install --lts` est l'étape qui installe réellement Node.js : nvm seul ne fournit que le gestionnaire de versions. `node -v` doit afficher 20 ou plus.

**4. Installer Docker** (nécessaire pour Laravel Sail) :

- **WSL2 :** installez [Docker Desktop pour Windows](https://www.docker.com/products/docker-desktop/), puis activez l'intégration WSL : *Settings → Resources → WSL integration* → activez votre distribution Ubuntu. Docker Desktop doit être **lancé** avant d'utiliser Sail.
- **Linux :** installez [Docker Engine et le plugin Compose](https://docs.docker.com/engine/install/), puis ajoutez votre utilisateur au groupe `docker` pour éviter `sudo` (`sudo usermod -aG docker $USER`, puis ouvrez une nouvelle session).

Vérifiez : `docker --version` et `docker compose version`.

### Extensions PHP requises

Les paquets `php-*` de l'étape 1 couvrent les extensions dont Laravel a besoin : `ctype`, `curl`, `dom`, `fileinfo`, `filter`, `hash`, `mbstring`, `openssl`, `pcre`, `pdo`, `pdo_sqlite` (SQLite est utilisé par défaut en dev), `session`, `tokenizer`, `xml`. Pour vérifier celles qui sont chargées : `php -m`.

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

> [!WARNING]
> Si `composer install` échoue avec `Failed to enable crypto`, `SSL: Handshake timed out`, ou affiche `Composer is operating significantly slower than normal because you do not have the PHP curl extension enabled`, il manque `php-curl` : relancez la commande `apt install` de l'étape 1.

3. Copier le fichier d'environnement et générer la clé :
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
4. Ajouter `APP_PORT=8000` dans `SheetHappens-Backend/.env`. Sans cette ligne, Sail expose l'application sur le port 80 (voir `compose.yaml`), alors que le frontend est configuré pour appeler le port 8000. SQLite est utilisé par défaut, aucune autre config DB n'est nécessaire (voir [Getting started](../../README.md#getting-started) dans le README).
5. Ajouter un alias `sail` dans votre `~/.bashrc` (ou `~/.zshrc`) pour ne pas avoir à taper `./vendor/bin/sail` à chaque commande :
   ```bash
   echo "alias sail='[ -f sail ] && sh sail || sh vendor/bin/sail'" >> ~/.bashrc
   source ~/.bashrc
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
| `nvm : commande introuvable` après l'installation | Lancez `source ~/.bashrc` ou ouvrez un nouveau terminal. |
| `node` introuvable alors que nvm est installé | Vous avez oublié `nvm install --lts` (étape 3 des prérequis). |
| `docker` introuvable sous WSL | L'intégration WSL n'est pas activée dans Docker Desktop (*Settings → Resources → WSL integration*), ou Docker Desktop n'est pas lancé. |
| `permission denied` sur le socket Docker (Linux) | Votre utilisateur n'est pas dans le groupe `docker` (voir l'étape 4 des prérequis). |
| `composer install` échoue avec des erreurs SSL/`curl` | Voir l'avertissement [Extensions PHP requises](#extensions-php-requises). |
| Le frontend n'arrive pas à joindre l'API | Vérifiez que `APP_PORT=8000` est bien dans `SheetHappens-Backend/.env`, puis relancez `sail down && sail up -d`. |
