# Charte de projet
## Sheet Happens
Site web qui vise à gérer la créations, modifications et le progrès de personnages Donjons et Dragons.

## But / Justification d'affaires
L'objectif de ce projet est de concevoir et développer un site web permettant aux joueurs de Donjons et Dragons de créer, modifier et suivre la progression de leurs personnages, sans avoir à effectuer manuellement les calculs de statistiques. La plateforme simplifiera la gestion des fiches de personnage (niveaux 1 à 5) et réduira les erreurs liées au non-respect des règles du Player Handbook.

## Objectifs
-	Créer une interface simple et lisible pour la création et la gestion de personnages.
-	Permettre le calcul automatique des statistiques dérivées selon le Player Handbook.
-	Offrir un système de progression de niveau avec sélection de choix (habiletés, améliorations).
-	Signaler visuellement (en rouge) les choix non conformes aux règles.
-	Assurer la compatibilité mobile et web.

## Exigences
### Fonctionnelles
-	Site Web adapté à plusieurs formats (ordinateur, cellulaire)
-	Système d’authentification (connexion et déconnexion)
-	Système de gestion d’un compte utilisateur (création, modification et suppression d’un compte)
-	Système de gestion de personnages DND (création, modification et suppression d’un personnage)
-	Système de calcul de progression d’un personnage (niveaux 1 à 5)
-	Interface graphique simple et lisible
### Non-fonctionnelles
-	Sécurité des utilisateurs.
-	Compatibilité mobile et web.
-	Maintenabilité selon le player handbook.
-	Contraintes du player handbook à respecter.

## Risques / Contraintes
-	Risque : domaine inconnu (règles du Player Handbook) pouvant ralentir le développement.
-	Risque : besoins ambigus ou incertitude du projet, nécessitant des clarifications continues.
-	Contrainte : respect strict des contraintes du Player Handbook pour la maintenabilité.
-	Contrainte : sécurité des données utilisateurs.

## Portée
### Inclus dans la portée :
-	Application web adaptée à plusieurs formats (ordinateur, cellulaire).
-	Système d'authentification (courriel et mot de passe, connexion/déconnexion).
-	Gestion de compte utilisateur (création, modification, suppression), sans limite de comptes par utilisateur.
-	Gestion de personnages DND (création, modification, suppression).
-	Calcul automatique de la progression d'un personnage (niveaux 1 à 5), inspiré de sources comme 5etools et D&D Beyond.
-	Export en PDF (statistiques minimales).
### Exclus de la portée :
-	Connexion à un jeu en ligne réel (personnages hébergés uniquement sur le site).
-	Représentation graphique 3D ou images de personnages.
- Utilisation d'images protégées par licence.

## Livrables
-	Plateforme web fonctionnelle.
-	Documentation technique centralisée et à jour.
-	Code révisé par au moins deux personnes, conforme aux normes de programmation de l'équipe.
-	Export PDF des fiches de personnage.

## Contrat/standards d'équipe
-	Être présent aux réunions d'équipes et aux cours.
-	Être proactif.
-	Travailler petit à petit et ne pas laisser tout à la dernière minute.
-	S’entraider.
-	Communiquer. 
### Définition de fini
-	Code qui compile et est exécutable.
-	Code révisé par au moins deux personnes.
-	Documentation de la fonctionnalité.
### Normes de programmation
-	PHP : Laravel Pint. JavaScript : oxlint.
### Normes de documentation
-	Centraliser l’information dans un document.
-	Utiliser un format réutilisable.
-	Garder la documentation à jours (chaque fonctionnalité).
-	Documenter le pourquoi et non répéter le code.
-	Décrire le rôle du module

## Échéancier (haut niveau)
-	Démarrage & planification : 2 sept. - 15 sept. 2026
-	Développement (sprints 1 à 6) : 16 sept. - 11 oct. 2026
-	Finalisation, tests et documentation : 11 oct. 2026

## Plan de livraison
Le projet est découpé en sprints de deux semaines, du 2 septembre au 18 décembre 2026, démontrant la faisabilité du projet dans le temps imparti.

| **Sprint**           | **Période**              | **Objectifs principaux**                                                                                                                                                                                                                |
| -------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sprint 0 - Démarrage | 21 août - 2 sept. 2026   | Dossier de démarrage, mise en place de l'environnement, architecture initiale.                                                                                                                                                          |
| Sprint 1             | 2 sept. - 16 sept. 2026  | US-01, US-02, US-03, US-04, US-05, US-06 : authentification et gestion de compte. Création, modification et suppression de personnages.                                                                                                 |
| Sprint 2             | 16 sept. - 30 sept. 2026 | US-07, US-08, US-09, US-10, US-11 : calcul automatique des statistiques dérivées (moteur de règles Player Handbook). Sélection de compétences/options et validation visuelle des règles. système de montée de niveau et choix associés. |
| Sprint 3             | 30 sept. - 14 oct. 2026  | US-13, US-12 : responsive mobile/web, tests de compatibilité, corrections de bogues. export PDF, tests finaux, documentation, préparation de la présentation.                                                                           |

