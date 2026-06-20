import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterLink, MatCardModule, MatIconModule,
    MatButtonModule, MatDividerModule, MatChipsModule, MatProgressBarModule
  ],
  template: `
    <!-- ══════════════════════════════════════════
         Bandeau de bienvenue commun
    ══════════════════════════════════════════ -->
    <div class="welcome-banner" [class]="'role-' + auth.role.toLowerCase()">
      <div>
        <h2>{{ greeting }}</h2>
        <p>{{ subtitle }}</p>
      </div>
      <mat-icon class="banner-icon">{{ roleIcon }}</mat-icon>
    </div>

    <!-- ══════════════════════════════════════════
         ADMIN / ADMINISTRATIF
    ══════════════════════════════════════════ -->
    @if (auth.hasRole('ADMIN', 'ADMINISTRATIF')) {
      <div class="stats-grid">
        <mat-card class="stat-card" style="border-left-color:#3949ab">
          <mat-card-content>
            <div class="stat-body">
              <div><div class="stat-value">{{ adminStats.etudiants }}</div><div class="stat-label">Étudiants inscrits</div></div>
              <mat-icon style="color:#3949ab" class="stat-icon">people</mat-icon>
            </div>
          </mat-card-content>
        </mat-card>
        <mat-card class="stat-card" style="border-left-color:#00897b">
          <mat-card-content>
            <div class="stat-body">
              <div><div class="stat-value">{{ adminStats.formations }}</div><div class="stat-label">Formations actives</div></div>
              <mat-icon style="color:#00897b" class="stat-icon">menu_book</mat-icon>
            </div>
          </mat-card-content>
        </mat-card>
        <mat-card class="stat-card" style="border-left-color:#e65100">
          <mat-card-content>
            <div class="stat-body">
              <div><div class="stat-value">{{ adminStats.insertions }}</div><div class="stat-label">Insertions pro.</div></div>
              <mat-icon style="color:#e65100" class="stat-icon">work</mat-icon>
            </div>
          </mat-card-content>
        </mat-card>
        <mat-card class="stat-card" style="border-left-color:#6a1b9a">
          <mat-card-content>
            <div class="stat-body">
              <div><div class="stat-value">{{ adminStats.partenaires }}</div><div class="stat-label">Partenaires</div></div>
              <mat-icon style="color:#6a1b9a" class="stat-icon">handshake</mat-icon>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <h3 class="section-title">Accès rapides</h3>
      <div class="quick-access">
        @for (m of adminModules; track m.route) {
          <mat-card class="module-card" [routerLink]="m.route">
            <mat-card-content>
              <mat-icon [style.color]="m.color" class="module-icon">{{ m.icon }}</mat-icon>
              <h4>{{ m.title }}</h4>
              <p>{{ m.desc }}</p>
            </mat-card-content>
          </mat-card>
        }
      </div>
    }

    <!-- ══════════════════════════════════════════
         ENSEIGNANT
    ══════════════════════════════════════════ -->
    @if (auth.hasRole('ENSEIGNANT')) {
      <div class="stats-grid">
        <mat-card class="stat-card" style="border-left-color:#00897b">
          <mat-card-content>
            <div class="stat-body">
              <div><div class="stat-value">{{ ensFormations.length }}</div><div class="stat-label">Mes formations</div></div>
              <mat-icon style="color:#00897b" class="stat-icon">menu_book</mat-icon>
            </div>
          </mat-card-content>
        </mat-card>
        <mat-card class="stat-card" style="border-left-color:#1565c0">
          <mat-card-content>
            <div class="stat-body">
              <div><div class="stat-value">{{ adminStats.etudiants }}</div><div class="stat-label">Étudiants inscrits</div></div>
              <mat-icon style="color:#1565c0" class="stat-icon">people</mat-icon>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <h3 class="section-title">Formations disponibles</h3>
      <div class="formations-list">
        @for (f of ensFormations; track f.id) {
          <mat-card class="item-card" [routerLink]="'/formations'">
            <mat-card-content class="item-body">
              <mat-icon style="color:#00897b">menu_book</mat-icon>
              <div>
                <strong>{{ f.nom }}</strong>
                <span class="badge">{{ f.type }} · {{ f.niveau }}</span>
              </div>
              <mat-chip>{{ (f.nbFormesHommes || 0) + (f.nbFormesFemmes || 0) }} étudiants</mat-chip>
            </mat-card-content>
          </mat-card>
        }
        @if (ensFormations.length === 0) {
          <p class="empty">Aucune formation trouvée.</p>
        }
      </div>

      <h3 class="section-title">Accès rapides</h3>
      <div class="quick-access">
        <mat-card class="module-card" routerLink="/formations">
          <mat-card-content>
            <mat-icon style="color:#00897b" class="module-icon">menu_book</mat-icon>
            <h4>Formations</h4><p>Emplois du temps, séances</p>
          </mat-card-content>
        </mat-card>
        <mat-card class="module-card" routerLink="/communication">
          <mat-card-content>
            <mat-icon style="color:#1565c0" class="module-icon">forum</mat-icon>
            <h4>Communication</h4><p>Réunions, comptes rendus</p>
          </mat-card-content>
        </mat-card>
        <mat-card class="module-card" routerLink="/etudiants">
          <mat-card-content>
            <mat-icon style="color:#3949ab" class="module-icon">people</mat-icon>
            <h4>Étudiants</h4><p>Consulter les dossiers</p>
          </mat-card-content>
        </mat-card>
      </div>
    }

    <!-- ══════════════════════════════════════════
         APPUI_INSERTION
    ══════════════════════════════════════════ -->
    @if (auth.hasRole('APPUI_INSERTION')) {
      <div class="stats-grid">
        <mat-card class="stat-card" style="border-left-color:#e65100">
          <mat-card-content>
            <div class="stat-body">
              <div><div class="stat-value">{{ insertionStats.totalInsertions || '—' }}</div><div class="stat-label">Insertions pro.</div></div>
              <mat-icon style="color:#e65100" class="stat-icon">work</mat-icon>
            </div>
          </mat-card-content>
        </mat-card>
        <mat-card class="stat-card" style="border-left-color:#c62828">
          <mat-card-content>
            <div class="stat-body">
              <div><div class="stat-value">{{ insertionStats.totalStages || '—' }}</div><div class="stat-label">Stages</div></div>
              <mat-icon style="color:#c62828" class="stat-icon">business_center</mat-icon>
            </div>
          </mat-card-content>
        </mat-card>
        <mat-card class="stat-card" style="border-left-color:#6a1b9a">
          <mat-card-content>
            <div class="stat-body">
              <div><div class="stat-value">{{ insertionStats.totalPartenaires || '—' }}</div><div class="stat-label">Partenaires</div></div>
              <mat-icon style="color:#6a1b9a" class="stat-icon">handshake</mat-icon>
            </div>
          </mat-card-content>
        </mat-card>
        <mat-card class="stat-card" style="border-left-color:#3949ab">
          <mat-card-content>
            <div class="stat-body">
              <div><div class="stat-value">{{ adminStats.etudiants }}</div><div class="stat-label">Étudiants à suivre</div></div>
              <mat-icon style="color:#3949ab" class="stat-icon">people</mat-icon>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <h3 class="section-title">Accès rapides</h3>
      <div class="quick-access">
        <mat-card class="module-card" routerLink="/insertion">
          <mat-card-content>
            <mat-icon style="color:#e65100" class="module-icon">work</mat-icon>
            <h4>Insertion Pro.</h4><p>Stages, emploi, partenaires</p>
          </mat-card-content>
        </mat-card>
        <mat-card class="module-card" routerLink="/etudiants">
          <mat-card-content>
            <mat-icon style="color:#3949ab" class="module-icon">people</mat-icon>
            <h4>Étudiants</h4><p>Suivi et dossiers</p>
          </mat-card-content>
        </mat-card>
        <mat-card class="module-card" routerLink="/communication">
          <mat-card-content>
            <mat-icon style="color:#1565c0" class="module-icon">forum</mat-icon>
            <h4>Communication</h4><p>Réunions, comptes rendus</p>
          </mat-card-content>
        </mat-card>
      </div>
    }

    <!-- ══════════════════════════════════════════
         ETUDIANT
    ══════════════════════════════════════════ -->
    @if (auth.hasRole('ETUDIANT')) {
      @if (etudiant) {
        <!-- Carte profil étudiant -->
        <mat-card class="profil-card">
          <mat-card-content class="profil-body">
            <mat-icon class="profil-avatar">account_circle</mat-icon>
            <div class="profil-info">
              <h3>{{ etudiant.nom }} {{ etudiant.prenom }}</h3>
              <p><strong>INE :</strong> {{ etudiant.ine }}</p>
              @if (etudiant.formation) {
                <p><strong>Formation :</strong> {{ etudiant.formation.nom }}</p>
              }
              <div class="profil-badges">
                @if (etudiant.promo) { <mat-chip>Promo {{ etudiant.promo }}</mat-chip> }
                @if (etudiant.anneeDebut) { <mat-chip>{{ etudiant.anneeDebut }} → {{ etudiant.anneeSortie }}</mat-chip> }
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Emploi du temps de la formation -->
        @if (etudiantEmplois.length > 0) {
          <h3 class="section-title">Prochaines séances</h3>
          <div class="emplois-list">
            @for (e of etudiantEmplois.slice(0, 5); track e.id) {
              <mat-card class="emploi-card">
                <mat-card-content class="emploi-body">
                  <mat-chip [color]="typeColor(e.type)" highlighted class="type-chip">{{ e.type }}</mat-chip>
                  <div class="emploi-detail">
                    <strong>{{ e.titre }}</strong>
                    <p>{{ e.dateDebut | date:'EEE dd/MM/yyyy HH:mm':'':'fr' }} → {{ e.dateFin | date:'HH:mm' }}</p>
                    @if (e.salle) { <small><mat-icon style="font-size:13px;vertical-align:middle">room</mat-icon> {{ e.salle }}</small> }
                  </div>
                  @if (e.formateur) {
                    <small class="formateur">{{ e.formateur.nom }} {{ e.formateur.prenom }}</small>
                  }
                </mat-card-content>
              </mat-card>
            }
          </div>
        }
      } @else {
        <div class="profil-absent">
          <mat-icon>info</mat-icon>
          <p>Aucun dossier étudiant lié à ce compte. Contactez l'administration.</p>
        </div>
      }

      <h3 class="section-title">Accès rapides</h3>
      <div class="quick-access">
        <mat-card class="module-card" routerLink="/formations">
          <mat-card-content>
            <mat-icon style="color:#00897b" class="module-icon">menu_book</mat-icon>
            <h4>Ma formation</h4><p>Emploi du temps, séances</p>
          </mat-card-content>
        </mat-card>
        <mat-card class="module-card" routerLink="/communication">
          <mat-card-content>
            <mat-icon style="color:#1565c0" class="module-icon">forum</mat-icon>
            <h4>Communication</h4><p>Réunions, annonces</p>
          </mat-card-content>
        </mat-card>
        <mat-card class="module-card" routerLink="/insertion">
          <mat-card-content>
            <mat-icon style="color:#e65100" class="module-icon">work</mat-icon>
            <h4>Insertion Pro.</h4><p>Stages et emplois</p>
          </mat-card-content>
        </mat-card>
      </div>
    }
  `,
  styles: [`
    /* ── Bannière ── */
    .welcome-banner {
      display: flex; justify-content: space-between; align-items: center;
      border-radius: 16px; padding: 28px 32px; margin-bottom: 28px; color: white;
    }
    .role-admin, .role-administratif { background: linear-gradient(135deg, #1a237e, #3949ab); }
    .role-enseignant                 { background: linear-gradient(135deg, #004d40, #00897b); }
    .role-appui_insertion            { background: linear-gradient(135deg, #bf360c, #e64a19); }
    .role-etudiant                   { background: linear-gradient(135deg, #1565c0, #1e88e5); }
    .welcome-banner h2 { margin: 0 0 6px; font-size: 22px; }
    .welcome-banner p  { margin: 0; opacity: 0.85; font-size: 13px; }
    .banner-icon { font-size: 64px; width: 64px; height: 64px; opacity: 0.25; }

    /* ── Stats ── */
    .stats-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px; margin-bottom: 28px;
    }
    .stat-card { border-left: 4px solid; border-radius: 12px !important; }
    .stat-body { display: flex; justify-content: space-between; align-items: center; }
    .stat-value { font-size: 32px; font-weight: 700; color: #1a237e; }
    .stat-label { font-size: 12px; color: #757575; margin-top: 4px; }
    .stat-icon  { font-size: 40px; width: 40px; height: 40px; opacity: 0.35; }

    /* ── Section ── */
    .section-title { font-size: 18px; font-weight: 600; color: #1a237e; margin: 28px 0 16px; }

    /* ── Modules ── */
    .quick-access {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px;
      margin-bottom: 28px;
    }
    .module-card {
      border-radius: 12px !important; cursor: pointer;
      transition: transform .2s, box-shadow .2s; text-align: center;
    }
    .module-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.12) !important; }
    .module-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 12px; }
    .module-card h4 { margin: 0 0 6px; font-size: 15px; color: #1a237e; }
    .module-card p  { margin: 0; font-size: 12px; color: #757575; }

    /* ── Liste formations (ENSEIGNANT) ── */
    .formations-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; }
    .item-card { border-radius: 10px !important; }
    .item-body { display: flex; align-items: center; gap: 16px; }
    .item-body > div { flex: 1; display: flex; flex-direction: column; gap: 4px; }
    .badge { font-size: 11px; color: #757575; }
    .empty { color: #9e9e9e; text-align: center; padding: 24px; }

    /* ── Profil étudiant ── */
    .profil-card   { border-radius: 16px !important; margin-bottom: 24px; }
    .profil-body   { display: flex; align-items: center; gap: 20px; }
    .profil-avatar { font-size: 72px; width: 72px; height: 72px; color: #1e88e5; }
    .profil-info h3 { margin: 0 0 8px; font-size: 20px; color: #1a237e; }
    .profil-info p  { margin: 2px 0; font-size: 13px; color: #555; }
    .profil-badges  { display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
    .profil-absent  { display: flex; align-items: center; gap: 12px; color: #9e9e9e;
                      padding: 24px; background: #f5f5f5; border-radius: 12px; margin-bottom: 24px; }

    /* ── Emploi du temps (ETUDIANT) ── */
    .emplois-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; }
    .emploi-card  { border-radius: 10px !important; }
    .emploi-body  { display: flex; align-items: flex-start; gap: 12px; }
    .type-chip    { flex-shrink: 0; }
    .emploi-detail { flex: 1; }
    .emploi-detail p { margin: 4px 0 0; font-size: 13px; color: #555; }
    .formateur    { color: #757575; font-size: 12px; white-space: nowrap; }

    /* ── Responsive ── */
    @media (max-width: 600px) {
      .welcome-banner { padding: 20px; }
      .welcome-banner h2 { font-size: 18px; }
      .banner-icon { display: none; }
      .profil-body { flex-direction: column; text-align: center; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  etudiant: any = null;
  etudiantEmplois: any[] = [];
  ensFormations: any[] = [];

  adminStats = { etudiants: '—', formations: '—', insertions: '—', partenaires: '—' };
  insertionStats: any = {};

  adminModules = [
    { title: 'Étudiants',      icon: 'people',               color: '#3949ab', route: '/etudiants',     desc: 'Dossiers, INE, diplômes' },
    { title: 'Formations',     icon: 'menu_book',            color: '#00897b', route: '/formations',    desc: 'Emplois du temps, formateurs' },
    { title: 'Communication',  icon: 'forum',                color: '#1565c0', route: '/communication', desc: 'Comptes rendus, réunions' },
    { title: 'Administration', icon: 'admin_panel_settings', color: '#c62828', route: '/administration',desc: 'Documents, courriers, budget' },
    { title: 'Insertion Pro.', icon: 'work',                 color: '#e65100', route: '/insertion',     desc: 'Stages, emploi, partenaires' },
  ];

  constructor(private api: ApiService, public auth: AuthService) {}

  get greeting(): string {
    const h = new Date().getHours();
    const salut = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
    const email = this.auth.currentUser?.email ?? '';
    const name = email.split('@')[0].split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
    return `${salut}, ${name}`;
  }

  get subtitle(): string {
    const map: Record<string, string> = {
      ADMIN:           'Tableau de bord administrateur — Vue globale du système',
      ADMINISTRATIF:   'Tableau de bord administratif — Gestion des étudiants et formations',
      ENSEIGNANT:      'Tableau de bord enseignant — Vos formations et emplois du temps',
      APPUI_INSERTION: 'Tableau de bord insertion — Suivi des stages et insertions professionnelles',
      ETUDIANT:        'Portail étudiant — Université Cheikh Hamidou Kane (Ex UVS)'
    };
    return map[this.auth.role] ?? 'Portail UCHK';
  }

  get roleIcon(): string {
    const map: Record<string, string> = {
      ADMIN: 'admin_panel_settings', ADMINISTRATIF: 'manage_accounts',
      ENSEIGNANT: 'school', APPUI_INSERTION: 'work', ETUDIANT: 'person'
    };
    return map[this.auth.role] ?? 'school';
  }

  typeColor(type: string): 'primary' | 'accent' | 'warn' {
    const m: Record<string, 'primary' | 'accent' | 'warn'> = {
      COURS: 'primary', TD: 'primary', TP: 'accent', DEVOIR: 'accent', EXAMEN: 'warn'
    };
    return m[type] ?? 'primary';
  }

  ngOnInit(): void {
    // Stats communes (admin, administratif, appui)
    if (this.auth.hasRole('ADMIN', 'ADMINISTRATIF', 'APPUI_INSERTION', 'ENSEIGNANT')) {
      this.api.getEtudiantStats().subscribe(s => this.adminStats.etudiants = s.total);
    }
    if (this.auth.hasRole('ADMIN', 'ADMINISTRATIF')) {
      this.api.getFormations().subscribe(f => this.adminStats.formations = f.length.toString());
      this.api.getInsertionStats().subscribe(s => {
        this.adminStats.insertions = s.totalInsertions ?? '—';
        this.adminStats.partenaires = s.totalPartenaires ?? '—';
      });
    }
    if (this.auth.hasRole('APPUI_INSERTION')) {
      this.api.getInsertionStats().subscribe(s => this.insertionStats = s);
    }
    if (this.auth.hasRole('ENSEIGNANT')) {
      this.api.getFormations().subscribe(f => this.ensFormations = f);
    }
    // Profil étudiant
    if (this.auth.hasRole('ETUDIANT')) {
      this.api.getMyProfile().subscribe({
        next: e => {
          this.etudiant = e;
          if (e?.formation?.id) {
            this.api.getEmploisDuTemps(e.formation.id).subscribe(emp => {
              const now = new Date();
              this.etudiantEmplois = emp
                .filter((s: any) => new Date(s.dateDebut) >= now)
                .sort((a: any, b: any) => new Date(a.dateDebut).getTime() - new Date(b.dateDebut).getTime());
            });
          }
        },
        error: () => { this.etudiant = null; }
      });
    }
  }
}
