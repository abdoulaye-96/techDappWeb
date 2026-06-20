# Schéma de Base de Données
## Application UCHK — Université Cheikh Hamidou Kane

**Auteur :** Abdoulaye Sène — INE : N03831320201  
**SGBD :** PostgreSQL 15  
**ORM :** Hibernate / JPA (Spring Boot 3.2.5)

---

## 1. Diagramme Entité-Relation (texte)

```
USERS ──────────────────── ETUDIANTS
  id (PK)                    ine (PK)
  email (UNIQUE)             user_id (FK → users.id)
  password                   nom, prenom
  role (ENUM)                date_naissance
  actif (BOOL)               formation_id (FK → formations.id)
  created_at                 promo, annee_debut, annee_sortie
  updated_at                 photo_url, created_at

USERS ──────────────────── FORMATEURS
  id (PK)                    id (PK)
                             user_id (FK → users.id)
                             nom, prenom, type
                             specialite, telephone, email

FORMATIONS ─────────────── ETUDIANTS (1→N)
  id (PK)
  nom, type, niveau
  date_debut, date_fin
  montant, type_financement
  nb_formes_hommes
  nb_formes_femmes
  description, created_at

FORMATIONS ─────────────── EMPLOIS_DU_TEMPS (1→N)
FORMATEURS ─────────────── EMPLOIS_DU_TEMPS (1→N)
  emplois_du_temps.id (PK)
  formation_id (FK)
  formateur_id (FK)
  titre, type (ENUM)
  date_debut, date_fin
  salle, description, created_at

ETUDIANTS ──────────────── DIPLOMES (1→N)
  diplomes.id (PK)
  etudiant_ine (FK)
  intitule, etablissement
  annee_obtention, mention
  fichier_url

ETUDIANTS ──────────────── STAGES (1→N)
  stages.id (PK)
  etudiant_ine (FK)
  entreprise, poste
  date_debut, date_fin
  statut (ENUM), description

INSERTIONS
  id (PK)
  etudiant_ine (FK → etudiants.ine)
  entreprise, poste, type_contrat
  date_embauche, salaire
  description

PARTENAIRES
  id (PK)
  nom, secteur
  contact, email, telephone
  description

COMPTES_RENDUS
  id (PK)
  titre, type
  date_reunion
  participants, contenu
  auteur_id (FK → users.id)
  created_at

NOTIFICATIONS
  id (PK)
  destinataire_id (FK → users.id)
  expediteur_id (FK → users.id)
  titre, message, lu (BOOL)
  created_at

DOCUMENTS
  id (PK)
  type (ENUM)
  titre, numero
  date_doc, expediteur
  destinataire, contenu
  fichier_url, created_at

BUDGETS ─────────────────── LIGNES_BUDGET (1→N)
  budgets.id (PK)
  annee, type (ENUM)
  montant_total, description
  created_at

  lignes_budget.id (PK)
  budget_id (FK)
  poste
  montant_prevu, montant_realise
```

---

## 2. Tables détaillées

### `users`
| Colonne | Type | Contraintes |
|---------|------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password | VARCHAR(255) | NOT NULL |
| role | VARCHAR(50) | NOT NULL (ENUM: ADMIN, ADMINISTRATIF, ENSEIGNANT, APPUI_INSERTION, ETUDIANT) |
| actif | BOOLEAN | DEFAULT true |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### `etudiants`
| Colonne | Type | Contraintes |
|---------|------|-------------|
| ine | VARCHAR(20) | PK |
| user_id | BIGINT | FK → users(id) |
| nom | VARCHAR(255) | NOT NULL |
| prenom | VARCHAR(255) | NOT NULL |
| date_naissance | DATE | |
| formation_id | BIGINT | FK → formations(id) |
| promo | VARCHAR(20) | |
| annee_debut | INTEGER | |
| annee_sortie | INTEGER | |
| photo_url | VARCHAR(500) | |
| created_at | TIMESTAMP | |

### `formations`
| Colonne | Type | Contraintes |
|---------|------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT |
| nom | VARCHAR(255) | NOT NULL |
| type | VARCHAR(100) | |
| niveau | VARCHAR(50) | |
| date_debut | DATE | |
| date_fin | DATE | |
| montant | DECIMAL(15,2) | |
| type_financement | VARCHAR(100) | |
| nb_formes_hommes | INTEGER | DEFAULT 0 |
| nb_formes_femmes | INTEGER | DEFAULT 0 |
| description | TEXT | |
| created_at | TIMESTAMP | |

### `formateurs`
| Colonne | Type | Contraintes |
|---------|------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT |
| user_id | BIGINT | FK → users(id) |
| nom | VARCHAR(255) | NOT NULL |
| prenom | VARCHAR(255) | NOT NULL |
| type | VARCHAR(100) | |
| specialite | VARCHAR(255) | |
| telephone | VARCHAR(20) | |
| email | VARCHAR(255) | |

### `emplois_du_temps`
| Colonne | Type | Contraintes |
|---------|------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT |
| formation_id | BIGINT | FK → formations(id) |
| formateur_id | BIGINT | FK → formateurs(id) |
| titre | VARCHAR(255) | NOT NULL |
| type | VARCHAR(20) | ENUM: COURS, TD, TP, DEVOIR, EXAMEN |
| date_debut | TIMESTAMP | NOT NULL |
| date_fin | TIMESTAMP | NOT NULL |
| salle | VARCHAR(100) | |
| description | TEXT | |
| created_at | TIMESTAMP | |

---

## 3. Relations principales

| Relation | Cardinalité | Description |
|----------|-------------|-------------|
| users → etudiants | 1:1 | Un compte utilisateur par étudiant |
| users → formateurs | 1:1 | Un compte utilisateur par formateur |
| formations → etudiants | 1:N | Une formation contient plusieurs étudiants |
| formations → emplois_du_temps | 1:N | Une formation a plusieurs séances |
| formateurs → emplois_du_temps | 1:N | Un formateur anime plusieurs séances |
| etudiants → diplomes | 1:N | Un étudiant a plusieurs diplômes |
| etudiants → stages | 1:N | Un étudiant fait plusieurs stages |
| budgets → lignes_budget | 1:N | Un budget a plusieurs lignes |

---

## 4. Énumérations (ENUM)

| Enum | Valeurs |
|------|---------|
| `User.Role` | ADMIN, ADMINISTRATIF, ENSEIGNANT, APPUI_INSERTION, ETUDIANT |
| `EmploiDuTemps.TypeSeance` | COURS, TD, TP, DEVOIR, EXAMEN |
| `Document.TypeDocument` | COURRIER_ARRIVE, COURRIER_DEPART, NOTE_SERVICE_INTERNE, NOTE_ADMINISTRATIVE, CIRCULAIRE |
| `Budget.TypeBudget` | PROJET, REALISE |
| `Stage.StatutStage` | EN_COURS, TERMINE, ABANDONNE |
