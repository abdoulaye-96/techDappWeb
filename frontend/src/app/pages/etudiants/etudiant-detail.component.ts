import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-etudiant-detail',
  standalone: true,
  imports: [
    CommonModule, RouterLink, MatCardModule, MatTabsModule,
    MatIconModule, MatButtonModule, MatTableModule, MatChipsModule, MatDividerModule
  ],
  template: `
    @if (etudiant) {
      <div class="detail-header">
        <button mat-icon-button routerLink="/etudiants"><mat-icon>arrow_back</mat-icon></button>
        <div class="avatar">{{ initials }}</div>
        <div class="header-info">
          <h2>{{ etudiant.nom }} {{ etudiant.prenom }}</h2>
          <code class="ine">INE : {{ etudiant.ine }}</code>
          <div class="chips">
            <mat-chip color="primary" highlighted>{{ etudiant.promo }}</mat-chip>
            <mat-chip>{{ etudiant.formation?.nom }}</mat-chip>
            <mat-chip>{{ etudiant.anneeDebut }} – {{ etudiant.anneeSortie || '…' }}</mat-chip>
          </div>
        </div>
      </div>

      <mat-card class="tabs-card">
        <mat-tab-group>
          <!-- Informations personnelles -->
          <mat-tab label="Informations">
            <div class="tab-content info-grid">
              <div class="info-item"><span class="info-label">INE</span><strong>{{ etudiant.ine }}</strong></div>
              <div class="info-item"><span class="info-label">Nom</span><span>{{ etudiant.nom }}</span></div>
              <div class="info-item"><span class="info-label">Prénom</span><span>{{ etudiant.prenom }}</span></div>
              <div class="info-item"><span class="info-label">Date de naissance</span><span>{{ etudiant.dateNaissance | date:'dd/MM/yyyy' }}</span></div>
              <div class="info-item"><span class="info-label">Formation</span><span>{{ etudiant.formation?.nom || '—' }}</span></div>
              <div class="info-item"><span class="info-label">Promotion</span><span>{{ etudiant.promo }}</span></div>
              <div class="info-item"><span class="info-label">Année début</span><span>{{ etudiant.anneeDebut }}</span></div>
              <div class="info-item"><span class="info-label">Année sortie</span><span>{{ etudiant.anneeSortie || 'En cours' }}</span></div>
            </div>
          </mat-tab>

          <!-- Diplômes -->
          <mat-tab label="Diplômes ({{ diplomes.length }})">
            <div class="tab-content">
              @if (diplomes.length === 0) {
                <p class="empty">Aucun diplôme enregistré.</p>
              }
              <table mat-table [dataSource]="diplomes" class="full-table">
                <ng-container matColumnDef="intitule">
                  <th mat-header-cell *matHeaderCellDef>Intitulé</th>
                  <td mat-cell *matCellDef="let d"><strong>{{ d.intitule }}</strong></td>
                </ng-container>
                <ng-container matColumnDef="etablissement">
                  <th mat-header-cell *matHeaderCellDef>Établissement</th>
                  <td mat-cell *matCellDef="let d">{{ d.etablissement }}</td>
                </ng-container>
                <ng-container matColumnDef="type">
                  <th mat-header-cell *matHeaderCellDef>Type</th>
                  <td mat-cell *matCellDef="let d">{{ d.type }}</td>
                </ng-container>
                <ng-container matColumnDef="annee">
                  <th mat-header-cell *matHeaderCellDef>Année</th>
                  <td mat-cell *matCellDef="let d">{{ d.annee }}</td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="diplomeColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: diplomeColumns;"></tr>
              </table>
            </div>
          </mat-tab>

          <!-- Stages -->
          <mat-tab label="Stages ({{ stages.length }})">
            <div class="tab-content">
              @if (stages.length === 0) {
                <p class="empty">Aucun stage enregistré.</p>
              }
              @for (s of stages; track s.id) {
                <mat-card class="stage-card">
                  <mat-card-header>
                    <mat-icon mat-card-avatar>business</mat-icon>
                    <mat-card-title>{{ s.intitule }}</mat-card-title>
                    <mat-card-subtitle>{{ s.entreprise }}</mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content>
                    <p>Du {{ s.dateDebut | date:'dd/MM/yyyy' }} au {{ s.dateFin | date:'dd/MM/yyyy' }}</p>
                    @if (s.note) { <p><strong>Note :</strong> {{ s.note }}/20</p> }
                    @if (s.bilan) { <p>{{ s.bilan }}</p> }
                  </mat-card-content>
                </mat-card>
              }
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-card>
    } @else {
      <p>Chargement…</p>
    }
  `,
  styles: [`
    .detail-header {
      display: flex; align-items: center; gap: 20px;
      background: linear-gradient(135deg, #1a237e, #3949ab);
      color: white; border-radius: 16px; padding: 24px 28px; margin-bottom: 24px;
    }
    .avatar {
      width: 72px; height: 72px; border-radius: 50%;
      background: rgba(255,255,255,0.2); display: flex; align-items: center;
      justify-content: center; font-size: 26px; font-weight: 700;
    }
    .header-info h2 { margin: 0 0 6px; font-size: 24px; }
    .ine { background: rgba(255,255,255,0.15); padding: 3px 10px; border-radius: 4px; font-size: 13px; }
    .chips { margin-top: 10px; display: flex; gap: 8px; flex-wrap: wrap; }
    .tabs-card { border-radius: 12px !important; }
    .tab-content { padding: 20px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .info-item { display: flex; flex-direction: column; gap: 4px; }
    .info-label { font-size: 11px; color: #757575; text-transform: uppercase; letter-spacing: 0.5px; }
    .full-table { width: 100%; }
    .stage-card { margin-bottom: 12px; border-radius: 10px !important; }
    .empty { color: #9e9e9e; text-align: center; padding: 32px; }
  `]
})
export class EtudiantDetailComponent implements OnInit {
  etudiant: any = null;
  diplomes: any[] = [];
  stages: any[] = [];
  diplomeColumns = ['intitule', 'etablissement', 'type', 'annee'];

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  get initials(): string {
    if (!this.etudiant) return '';
    return `${this.etudiant.nom[0]}${this.etudiant.prenom[0]}`.toUpperCase();
  }

  ngOnInit(): void {
    const ine = this.route.snapshot.paramMap.get('ine')!;
    this.api.getEtudiant(ine).subscribe(e => this.etudiant = e);
    this.api.getEtudiantDiplomes(ine).subscribe(d => this.diplomes = d);
    this.api.getEtudiants({ ine }).subscribe();
  }
}
