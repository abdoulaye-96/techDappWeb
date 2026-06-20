# Spécifications Fonctionnelles
## Application de Gestion Universitaire — UCHK (Université Cheikh Hamidou Kane)

**Auteur :** Abdoulaye Sène — INE : N03831320201  
**Formation :** Master Ingénierie Logicielle — Promotion P8  
**Date :** Juin 2025  

---

## 1. Présentation du projet

L'application **UCHK Portail** est un système d'information universitaire permettant la gestion centralisée des étudiants, des formations, des emplois du temps, de l'administration documentaire et de l'insertion professionnelle.

Elle est accessible via un navigateur web et cible l'Université Cheikh Hamidou Kane (Ex UVS), Dakar, Sénégal.

---

## 2. Acteurs et rôles

| Rôle | Description | Accès |
|------|-------------|-------|
| **ADMIN** | Administrateur système | Accès total + gestion des comptes |
| **ADMINISTRATIF** | Personnel administratif | Étudiants, formations, documents, budget |
| **ENSEIGNANT** | Formateur / Enseignant | Formations, emplois du temps, étudiants (lecture) |
| **APPUI_INSERTION** | Chargé d'insertion pro. | Module insertion, stages, partenaires |
| **ETUDIANT** | Étudiant inscrit | Profil, emploi du temps, communication |

---

## 3. Modules fonctionnels

### 3.1 Authentification
- Connexion via email + mot de passe (JWT stateless)
- Redirection vers un dashboard personnalisé selon le rôle
- Déconnexion sécurisée

### 3.2 Gestion des étudiants
- Créer un étudiant (INE obligatoire, format N0 + 10 chiffres)
- Modifier un dossier étudiant (informations académiques)
- Supprimer un dossier
- Recherche par nom, prénom ou INE
- Consulter le dossier détaillé (diplômes, stages)
- Création simultanée d'un compte de connexion (email + mot de passe)

### 3.3 Gestion des formations
- Créer / modifier / supprimer une formation (nom, type, niveau, dates, financement)
- Gérer les formateurs rattachés à une formation
- Créer un emploi du temps (séances : COURS, TD, TP, DEVOIR, EXAMEN)
- Affichage des prochaines séances pour les étudiants

### 3.4 Communication
- Créer des comptes-rendus de réunion
- Envoi de notifications internes
- Consultation des notifications non lues

### 3.5 Administration documentaire
- Gérer les courriers arrivée/départ, notes de service, circulaires
- Gestion budgétaire (budget prévisionnel / réalisé avec lignes)
- Téléchargement de pièces jointes

### 3.6 Insertion professionnelle
- Enregistrer des insertions professionnelles
- Gérer les stages (entreprise, durée, statut)
- Gérer les partenaires (entreprises partenaires)
- Statistiques d'insertion

### 3.7 Gestion des comptes utilisateurs (ADMIN)
- Créer des comptes ADMINISTRATIF, APPUI_INSERTION
- Voir tous les utilisateurs avec leur rôle et statut
- Supprimer un compte

---

## 4. Règles métier

| Règle | Description |
|-------|-------------|
| **INE** | Obligatoire, unique, format : `N0` suivi exactement de 10 chiffres (ex: N03831320201) |
| **Email** | Unique dans le système, utilisé comme identifiant de connexion |
| **Mot de passe** | Minimum 6 caractères, hashé en BCrypt |
| **Rôle ADMIN** | Ne peut pas être créé via l'interface — seeder au démarrage uniquement |
| **ENSEIGNANT** | Créé via le formulaire formateur (associé à un profil Formateur) |
| **Date de naissance** | Format DD/MM/YYYY à l'affichage, `LocalDate` en base |
| **Emploi du temps** | Une séance a obligatoirement une formation, un titre, une date début et fin |

---

## 5. Exigences non fonctionnelles

- **Sécurité** : JWT Bearer Token, filtrage par rôle (`@PreAuthorize`), mots de passe BCrypt
- **Performance** : Lazy loading JPA, pagination côté frontend
- **Responsive** : Interface adaptée mobile/tablette (BreakpointObserver Angular)
- **Compatibilité** : Navigateurs modernes (Chrome, Firefox, Edge)
- **Disponibilité** : Application déployable en local ou sur serveur Linux

---

## 6. Contraintes techniques

- Backend : Java 17, Spring Boot 3.2.5, PostgreSQL 15
- Middleware : Node.js 20, Express 4, JWT proxy
- Frontend : Angular 17 (standalone), Angular Material 17
- Base de données : PostgreSQL (Hibernate DDL auto-update)
