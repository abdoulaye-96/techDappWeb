# Documentation Technique
## Application de Gestion Universitaire — UCHK

**Auteur :** Abdoulaye Sène — INE : N03831320201  
**Formation :** Master Ingénierie Logicielle — Promotion P8  
**Date :** Juin 2025

---

## 1. Architecture générale

L'application suit une architecture **3-tiers** avec un middleware Node.js intermédiaire :

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────────┐
│  Angular 17     │────▶│  Express.js       │────▶│  Spring Boot 3.2.5  │
│  (Frontend)     │     │  (Middleware)     │     │  (Backend API)      │
│  Port 4200      │◀────│  Port 3001        │◀────│  Port 8080          │
└─────────────────┘     └──────────────────┘     └─────────────────────┘
                                                          │
                                                  ┌───────▼──────┐
                                                  │  PostgreSQL   │
                                                  │  Port 5432    │
                                                  └──────────────┘
```

**Rôle du middleware :** Proxy sécurisé, gestion CORS, validation JWT en amont, upload de fichiers.

---

## 2. Stack technique

### Backend — Spring Boot
| Technologie | Version | Usage |
|-------------|---------|-------|
| Java | 17 | Langage |
| Spring Boot | 3.2.5 | Framework principal |
| Spring Security 6 | 6.x | Authentification JWT |
| Spring Data JPA | 3.x | ORM / accès base de données |
| Hibernate | 6.x | Implémentation JPA |
| PostgreSQL Driver | | Connecteur BDD |
| Lombok | 1.18.x | Réduction boilerplate |
| JJWT | 0.11.x | Génération / validation tokens JWT |
| BCrypt | | Hashage des mots de passe |

### Middleware — Express.js
| Technologie | Version | Usage |
|-------------|---------|-------|
| Node.js | 20 | Runtime |
| Express | 4.19 | Serveur HTTP |
| http-proxy-middleware | 3.x | Proxy vers Spring Boot |
| Multer | 1.4.x | Upload de fichiers |
| JWT | 9.x | Vérification tokens |
| Helmet | 7.x | Sécurité HTTP headers |
| Morgan | 1.x | Logging requêtes |

### Frontend — Angular
| Technologie | Version | Usage |
|-------------|---------|-------|
| Angular | 17 | Framework SPA |
| Angular Material | 17 | Composants UI |
| Angular CDK | 17 | Layout, Breakpoints |
| RxJS | 7.x | Programmation réactive |
| TypeScript | 5.x | Langage |

### Base de données
| Technologie | Usage |
|-------------|-------|
| PostgreSQL 15 | SGBD principal |
| Hibernate DDL auto-update | Création automatique des tables |

---

## 3. Structure du projet

```
universite-chk/
├── backend/                        # Spring Boot API
│   └── src/main/java/com/uchk/university/
│       ├── config/                 # SecurityConfig, JwtConfig, DataInitializer
│       ├── controllers/            # REST Controllers (8 contrôleurs)
│       ├── dto/                    # DTOs (EtudiantRequest, FormateurRequest)
│       ├── entities/               # Entités JPA (14 entités)
│       ├── repositories/           # Spring Data JPA Repositories
│       └── services/               # JwtService, UserDetailsService
│
├── middleware/                     # Express.js Proxy
│   └── src/
│       ├── config/api.js           # URL du backend Spring
│       ├── middleware/             # auth.js, upload.js
│       ├── routes/                 # auth.js, proxy.js
│       └── index.js                # Point d'entrée
│
├── frontend/                       # Angular 17 SPA
│   └── src/app/
│       ├── core/                   # Services (ApiService, AuthService)
│       │   ├── services/
│       │   ├── interceptors/       # JWT interceptor
│       │   └── guards/             # AuthGuard
│       ├── layout/                 # ShellComponent (sidenav + topbar)
│       └── pages/                  # 7 modules de pages
│           ├── login/
│           ├── dashboard/          # Dashboards par rôle
│           ├── etudiants/
│           ├── formations/
│           ├── communication/
│           ├── administration/
│           └── insertion/
│
└── docs/                           # Documentation du projet
```

---

## 4. Sécurité

### Flux d'authentification JWT
```
1. POST /api/auth/login {email, password}
2. Spring Boot vérifie credentials → génère JWT (HS512, 24h)
3. Middleware retourne le token au frontend
4. Angular stocke le token en localStorage
5. AuthInterceptor ajoute "Authorization: Bearer <token>" à chaque requête
6. Spring Security filtre chaque requête → valide le token → injecte le contexte
```

### Contrôle d'accès
- Annotation `@PreAuthorize("hasRole('ADMIN')")` sur les endpoints sensibles
- `@EnableMethodSecurity` activé dans `SecurityConfig`
- Le middleware Express vérifie le JWT avant de proxyfier

---

## 5. API REST — Endpoints principaux

| Méthode | Endpoint | Rôles | Description |
|---------|----------|-------|-------------|
| POST | `/api/auth/login` | Tous | Connexion |
| GET | `/api/etudiants` | ADMIN, ADMINISTRATIF, ENSEIGNANT, APPUI | Liste étudiants |
| POST | `/api/etudiants` | ADMIN, ADMINISTRATIF | Créer étudiant + compte |
| PUT | `/api/etudiants/{ine}` | ADMIN, ADMINISTRATIF | Modifier étudiant |
| DELETE | `/api/etudiants/{ine}` | ADMIN | Supprimer étudiant |
| GET | `/api/etudiants/me` | ETUDIANT | Profil de l'étudiant connecté |
| GET | `/api/formations` | Tous | Liste formations |
| POST | `/api/formations` | ADMIN, ADMINISTRATIF | Créer formation |
| POST | `/api/formations/formateurs` | ADMIN, ADMINISTRATIF | Créer formateur + compte |
| GET | `/api/formations/{id}/emplois-du-temps` | Tous | Emploi du temps |
| POST | `/api/formations/{id}/emplois-du-temps` | ADMIN, ADMINISTRATIF, ENSEIGNANT | Ajouter séance |
| GET | `/api/users` | ADMIN | Liste utilisateurs |
| POST | `/api/users` | ADMIN | Créer compte utilisateur |
| GET | `/api/communication/comptes-rendus` | Tous | Comptes-rendus |
| GET | `/api/administration/documents` | ADMIN, ADMINISTRATIF | Documents |
| GET | `/api/insertion` | ADMIN, APPUI, ETUDIANT | Insertions |

---

## 6. Lancement du projet

### Prérequis
- Java 17+, Maven 3.9+
- Node.js 20+, npm
- PostgreSQL 15 (base `uchk_db`, user `postgres`, password à configurer)

### Démarrage

```bash
# 1. Backend Spring Boot
cd backend
mvn spring-boot:run
# → Disponible sur http://localhost:8080

# 2. Middleware Express
cd middleware
npm install
npm start
# → Disponible sur http://localhost:3001

# 3. Frontend Angular
cd frontend
npm install
ng serve --port 4200
# → Disponible sur http://localhost:4200
```

### Compte admin par défaut
```
Email    : admin@uchk.edu.sn
Password : admin123
```

---

## 7. Données de test (DataInitializer)

Au démarrage, l'application insère automatiquement :
- 1 compte administrateur (`admin@uchk.edu.sn`)
- 10 formations pré-configurées (Master Ingénierie Logicielle, Licence Informatique, etc.)

---

## 8. Choix d'architecture justifiés

| Décision | Justification |
|----------|---------------|
| **Architecture 3-tiers** | Séparation des responsabilités, sécurité renforcée (Spring Security côté backend) |
| **JWT stateless** | Pas de session serveur, scalabilité horizontale facilitée |
| **Middleware Express** | Gestion CORS centralisée, upload de fichiers, couche de protection supplémentaire |
| **Angular standalone** | Modules légers, tree-shaking optimisé, pattern moderne Angular 17 |
| **Hibernate auto-update** | Facilite le développement, migrations automatiques en dev |
| **BCrypt** | Standard de hashage recommandé, facteur de coût configurable |
| **@Builder.Default** | Évite les valeurs null pour les champs avec valeur par défaut JPA |
