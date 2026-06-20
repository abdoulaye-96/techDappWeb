-- =============================================
-- UNIVERSITE CHEIKH HAMIDOU KANE - Schema SQL
-- Base de données PostgreSQL
-- =============================================

-- Extension UUID (optionnel)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- TABLE: users (authentification + rôles)
-- =============================================
CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    email       VARCHAR(255) UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(50) NOT NULL CHECK (role IN ('ADMIN','ADMINISTRATIF','ENSEIGNANT','APPUI_INSERTION','ETUDIANT')),
    actif       BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT NOW(),
    updated_at  TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- TABLE: formations
-- =============================================
CREATE TABLE IF NOT EXISTS formations (
    id                  SERIAL PRIMARY KEY,
    nom                 VARCHAR(255) NOT NULL,
    type                VARCHAR(100),         -- Licence, Master, Certification, DUT...
    niveau              VARCHAR(50),          -- L1, L2, L3, M1, M2...
    date_debut          DATE,
    date_fin            DATE,
    montant             DECIMAL(12,2),
    type_financement    VARCHAR(100),
    nb_formes_hommes    INTEGER DEFAULT 0,
    nb_formes_femmes    INTEGER DEFAULT 0,
    description         TEXT,
    created_at          TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- TABLE: etudiants
-- =============================================
CREATE TABLE IF NOT EXISTS etudiants (
    ine             VARCHAR(20) PRIMARY KEY,   -- ex: N03831320201
    user_id         INTEGER REFERENCES users(id) ON DELETE SET NULL,
    nom             VARCHAR(100) NOT NULL,
    prenom          VARCHAR(100) NOT NULL,
    date_naissance  DATE,
    formation_id    INTEGER REFERENCES formations(id) ON DELETE SET NULL,
    promo           VARCHAR(20),               -- ex: P8
    annee_debut     INTEGER,
    annee_sortie    INTEGER,
    photo_url       VARCHAR(500),
    created_at      TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- TABLE: formateurs
-- =============================================
CREATE TABLE IF NOT EXISTS formateurs (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
    nom         VARCHAR(100) NOT NULL,
    prenom      VARCHAR(100) NOT NULL,
    type        VARCHAR(60) CHECK (type IN ('ENSEIGNANT','ENSEIGNANT_ASSOCIE','RESPONSABLE_FORMATION','TUTEUR')),
    specialite  VARCHAR(255),
    email       VARCHAR(255),
    telephone   VARCHAR(30),
    photo_url   VARCHAR(500),
    created_at  TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- TABLE: formation_formateurs (pivot)
-- =============================================
CREATE TABLE IF NOT EXISTS formation_formateurs (
    formation_id    INTEGER REFERENCES formations(id) ON DELETE CASCADE,
    formateur_id    INTEGER REFERENCES formateurs(id) ON DELETE CASCADE,
    PRIMARY KEY (formation_id, formateur_id)
);

-- =============================================
-- TABLE: emplois_du_temps
-- =============================================
CREATE TABLE IF NOT EXISTS emplois_du_temps (
    id              SERIAL PRIMARY KEY,
    formation_id    INTEGER REFERENCES formations(id) ON DELETE CASCADE,
    formateur_id    INTEGER REFERENCES formateurs(id) ON DELETE SET NULL,
    titre           VARCHAR(255) NOT NULL,
    type            VARCHAR(50) CHECK (type IN ('COURS','DEVOIR','EXAMEN','TD','TP')),
    date_debut      TIMESTAMP NOT NULL,
    date_fin        TIMESTAMP NOT NULL,
    salle           VARCHAR(100),
    description     TEXT,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- TABLE: comptes_rendus
-- =============================================
CREATE TABLE IF NOT EXISTS comptes_rendus (
    id          SERIAL PRIMARY KEY,
    type        VARCHAR(80) CHECK (type IN ('REUNION','RENCONTRE','SEMINAIRE','WEBINAIRE','CONSEIL_UNIVERSITE','CONSEIL_FORMATION','TUTORAT','EVALUATION')),
    titre       VARCHAR(255) NOT NULL,
    date_seance DATE NOT NULL,
    lieu        VARCHAR(255),
    contenu     TEXT,
    fichier_url VARCHAR(500),
    auteur_id   INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMP DEFAULT NOW()
);

-- Accès par rôle pour les comptes rendus
CREATE TABLE IF NOT EXISTS comptes_rendus_roles (
    compte_rendu_id INTEGER REFERENCES comptes_rendus(id) ON DELETE CASCADE,
    role            VARCHAR(50),
    PRIMARY KEY (compte_rendu_id, role)
);

-- =============================================
-- TABLE: documents (courriers, notes, circulaires)
-- =============================================
CREATE TABLE IF NOT EXISTS documents (
    id          SERIAL PRIMARY KEY,
    type        VARCHAR(80) CHECK (type IN ('COURRIER_ARRIVE','COURRIER_DEPART','NOTE_SERVICE_INTERNE','NOTE_SERVICE_EXTERNE','NOTE_ADMINISTRATIVE','CIRCULAIRE')),
    titre       VARCHAR(255) NOT NULL,
    numero      VARCHAR(100),
    date_doc    DATE,
    expediteur  VARCHAR(255),
    destinataire VARCHAR(255),
    contenu     TEXT,
    fichier_url VARCHAR(500),
    auteur_id   INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- TABLE: budgets
-- =============================================
CREATE TABLE IF NOT EXISTS budgets (
    id              SERIAL PRIMARY KEY,
    annee           INTEGER NOT NULL,
    type            VARCHAR(20) CHECK (type IN ('PROJET','REALISE')),
    montant_total   DECIMAL(15,2),
    description     TEXT,
    fichier_url     VARCHAR(500),
    created_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lignes_budget (
    id                  SERIAL PRIMARY KEY,
    budget_id           INTEGER REFERENCES budgets(id) ON DELETE CASCADE,
    poste               VARCHAR(255) NOT NULL,
    montant_prevu       DECIMAL(15,2) DEFAULT 0,
    montant_realise     DECIMAL(15,2) DEFAULT 0,
    description         TEXT
);

-- =============================================
-- TABLE: personnel (RH administratif)
-- =============================================
CREATE TABLE IF NOT EXISTS personnel (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER REFERENCES users(id) ON DELETE SET NULL,
    nom             VARCHAR(100) NOT NULL,
    prenom          VARCHAR(100) NOT NULL,
    type            VARCHAR(50) CHECK (type IN ('ADMINISTRATIF','ENSEIGNANT','TUTEUR')),
    poste           VARCHAR(255),
    date_embauche   DATE,
    telephone       VARCHAR(30),
    email           VARCHAR(255),
    fichier_url     VARCHAR(500),
    created_at      TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- TABLE: stages
-- =============================================
CREATE TABLE IF NOT EXISTS stages (
    id              SERIAL PRIMARY KEY,
    etudiant_ine    VARCHAR(20) REFERENCES etudiants(ine) ON DELETE CASCADE,
    entreprise      VARCHAR(255),
    intitule        VARCHAR(255),
    date_debut      DATE,
    date_fin        DATE,
    bilan           TEXT,
    note            DECIMAL(5,2),
    created_at      TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- TABLE: insertions professionnelles
-- =============================================
CREATE TABLE IF NOT EXISTS insertions (
    id              SERIAL PRIMARY KEY,
    etudiant_ine    VARCHAR(20) REFERENCES etudiants(ine) ON DELETE CASCADE,
    type            VARCHAR(30) CHECK (type IN ('AUTO_EMPLOI','EMPLOI_SALARIE')),
    entreprise      VARCHAR(255),
    poste           VARCHAR(255),
    date_insertion  DATE,
    salaire         DECIMAL(12,2),
    created_at      TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- TABLE: partenaires
-- =============================================
CREATE TABLE IF NOT EXISTS partenaires (
    id          SERIAL PRIMARY KEY,
    nom         VARCHAR(255) NOT NULL,
    type        VARCHAR(100),
    contact     VARCHAR(255),
    email       VARCHAR(255),
    telephone   VARCHAR(50),
    adresse     TEXT,
    domaine     VARCHAR(255),
    description TEXT,
    logo_url    VARCHAR(500),
    created_at  TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- TABLE: diplomes
-- =============================================
CREATE TABLE IF NOT EXISTS diplomes (
    id              SERIAL PRIMARY KEY,
    etudiant_ine    VARCHAR(20) REFERENCES etudiants(ine) ON DELETE CASCADE,
    intitule        VARCHAR(255) NOT NULL,
    etablissement   VARCHAR(255),
    annee           INTEGER,
    type            VARCHAR(100)            -- Licence, Master, BTS, DUT...
);

-- =============================================
-- TABLE: notifications
-- =============================================
CREATE TABLE IF NOT EXISTS notifications (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER REFERENCES users(id) ON DELETE CASCADE,
    titre       VARCHAR(255),
    message     TEXT,
    type        VARCHAR(50),               -- COMPTE_RENDU, DOCUMENT, EMPLOI_DU_TEMPS
    lu          BOOLEAN DEFAULT FALSE,
    ref_id      INTEGER,                   -- id de la ressource liée
    created_at  TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- DONNEES INITIALES
-- =============================================

-- Utilisateur admin (password: admin123 - à hacher en prod)
INSERT INTO users (email, password, role) VALUES
('admin@uchk.edu.sn',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN'),
('rh@uchk.edu.sn',      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMINISTRATIF'),
('insertion@uchk.edu.sn','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','APPUI_INSERTION')
ON CONFLICT (email) DO NOTHING;

-- Formation P8 Master Ingénierie Logicielle
INSERT INTO formations (nom, type, niveau, date_debut, date_fin, description) VALUES
('Master Ingénierie Logicielle', 'Master', 'M2', '2025-10-01', '2026-07-31', 'Formation master en ingénierie logicielle - Promotion P8')
ON CONFLICT DO NOTHING;

-- Étudiant de démonstration (INE de l'utilisateur)
INSERT INTO users (email, password, role) VALUES
('abdoulaye.sene@uchk.edu.sn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ETUDIANT')
ON CONFLICT (email) DO NOTHING;

INSERT INTO etudiants (ine, user_id, nom, prenom, formation_id, promo, annee_debut, annee_sortie)
SELECT 'N03831320201', u.id, 'SENE', 'Abdoulaye', f.id, 'P8', 2025, 2026
FROM users u, formations f
WHERE u.email = 'abdoulaye.sene@uchk.edu.sn'
  AND f.nom = 'Master Ingénierie Logicielle'
ON CONFLICT (ine) DO NOTHING;
