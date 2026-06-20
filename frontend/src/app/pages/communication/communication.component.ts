import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-communication',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule,
    MatIconModule, MatTableModule, MatTabsModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatChipsModule, MatDividerModule, MatSnackBarModule
  ],
  template: `
    <div class="page-header">
      <h2 class="page-title"><mat-icon>forum</mat-icon> Communication</h2>
      @if (auth.hasRole('ADMIN','ADMINISTRATIF')) {
        <button mat-raised-button color="primary" (click)="showForm=true">
          <mat-icon>add</mat-icon> Nouveau compte rendu
        </button>
      }
    </div>

    <mat-tab-group>
      <!-- Comptes rendus -->
      <mat-tab label="Comptes rendus">
        <div class="tab-pad">
          <div class="filter-row">
            @for (t of types; track t.value) {
              <button mat-stroked-button [color]="activeType===t.value ? 'primary' : ''"
                      (click)="filterType(t.value)">{{ t.label }}</button>
            }
          </div>

          @if (compteRendus.length === 0) {
            <p class="empty">Aucun compte rendu disponible.</p>
          }
          @for (cr of compteRendus; track cr.id) {
            <mat-card class="cr-card" (click)="selected=cr">
              <mat-card-content class="cr-body">
                <div class="cr-left">
                  <mat-chip [color]="typeColor(cr.type)" highlighted>{{ cr.type }}</mat-chip>
                  <h4>{{ cr.titre }}</h4>
                  <p class="cr-meta">
                    <mat-icon style="font-size:14px">calendar_today</mat-icon>
                    {{ cr.dateSeance | date:'dd/MM/yyyy' }}
                    @if (cr.lieu) { | {{ cr.lieu }} }
                  </p>
                </div>
                <div class="cr-actions">
                  @if (cr.fichierUrl) {
                    <a mat-icon-button [href]="cr.fichierUrl" target="_blank">
                      <mat-icon>attach_file</mat-icon>
                    </a>
                  }
                  @if (auth.hasRole('ADMIN','ADMINISTRATIF')) {
                    <button mat-icon-button color="warn" (click)="deleteCR(cr.id); $event.stopPropagation()">
                      <mat-icon>delete</mat-icon>
                    </button>
                  }
                </div>
              </mat-card-content>
            </mat-card>
          }
        </div>
      </mat-tab>

      <!-- Détail compte rendu -->
      <mat-tab label="Détail" [disabled]="!selected">
        @if (selected) {
          <div class="tab-pad">
            <mat-card>
              <mat-card-header>
                <mat-chip mat-card-avatar [color]="typeColor(selected.type)" highlighted>{{ selected.type }}</mat-chip>
                <mat-card-title>{{ selected.titre }}</mat-card-title>
                <mat-card-subtitle>{{ selected.dateSeance | date:'EEEE dd MMMM yyyy':'':'fr' }} — {{ selected.lieu }}</mat-card-subtitle>
              </mat-card-header>
              <mat-divider />
              <mat-card-content style="padding-top: 16px; white-space: pre-wrap;">{{ selected.contenu }}</mat-card-content>
            </mat-card>
          </div>
        }
      </mat-tab>

      <!-- Notifications -->
      <mat-tab label="Notifications">
        <div class="tab-pad">
          @if (notifications.length === 0) {
            <p class="empty">Aucune notification.</p>
          }
          @for (n of notifications; track n.id) {
            <mat-card class="notif-card" [class.unread]="!n.lu" (click)="markRead(n)">
              <mat-card-content class="notif-body">
                <mat-icon [color]="n.lu ? '' : 'primary'">notifications</mat-icon>
                <div>
                  <strong>{{ n.titre }}</strong>
                  <p>{{ n.message }}</p>
                  <small>{{ n.createdAt | date:'dd/MM/yyyy HH:mm' }}</small>
                </div>
              </mat-card-content>
            </mat-card>
          }
        </div>
      </mat-tab>
    </mat-tab-group>

    <!-- Formulaire création (overlay) -->
    @if (showForm) {
      <div class="overlay" (click)="showForm=false">
        <mat-card class="dialog-card" (click)="$event.stopPropagation()">
          <h3>Nouveau compte rendu</h3>
          <form [formGroup]="crForm" class="cr-form">
            <mat-form-field appearance="outline">
              <mat-label>Type</mat-label>
              <mat-select formControlName="type">
                @for (t of types; track t.value) {
                  <mat-option [value]="t.value">{{ t.label }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Titre</mat-label>
              <input matInput formControlName="titre">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Date</mat-label>
              <input matInput type="date" formControlName="dateSeance">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Lieu</mat-label>
              <input matInput formControlName="lieu">
            </mat-form-field>
            <mat-form-field appearance="outline" style="grid-column: span 2">
              <mat-label>Contenu</mat-label>
              <textarea matInput formControlName="contenu" rows="5"></textarea>
            </mat-form-field>
            <mat-form-field appearance="outline" style="grid-column: span 2">
              <mat-label>Rôles ayant accès (séparés par virgule)</mat-label>
              <input matInput formControlName="rolesAcces" placeholder="ROLE_ENSEIGNANT,ROLE_ETUDIANT">
            </mat-form-field>
          </form>
          <div class="dialog-actions">
            <button mat-button (click)="showForm=false">Annuler</button>
            <button mat-raised-button color="primary" (click)="saveCR()" [disabled]="crForm.invalid">Enregistrer</button>
          </div>
        </mat-card>
      </div>
    }
  `,
  styles: [`
    .page-header  { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .page-title   { display: flex; align-items: center; gap: 8px; font-size: 22px; color: #1a237e; margin: 0; }
    .tab-pad      { padding: 20px 0; }
    .filter-row   { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .cr-card      { margin-bottom: 10px; border-radius: 10px !important; cursor: pointer; transition: box-shadow .2s; }
    .cr-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,.1) !important; }
    .cr-body      { display: flex; justify-content: space-between; align-items: flex-start; }
    .cr-left h4   { margin: 8px 0 4px; }
    .cr-meta      { display: flex; align-items: center; gap: 4px; color: #757575; font-size: 12px; margin: 0; }
    .cr-actions   { display: flex; }
    .notif-card   { margin-bottom: 8px; border-radius: 10px !important; cursor: pointer; }
    .notif-card.unread { border-left: 4px solid #3949ab; }
    .notif-body   { display: flex; gap: 12px; align-items: flex-start; }
    .notif-body p { margin: 4px 0; font-size: 13px; }
    .empty        { color: #9e9e9e; text-align: center; padding: 40px; }
    .overlay      { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .dialog-card  { width: 600px; padding: 24px; border-radius: 16px !important; }
    .cr-form      { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .dialog-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; }
  `]
})
export class CommunicationComponent implements OnInit {
  compteRendus: any[] = [];
  notifications: any[] = [];
  selected: any = null;
  showForm = false;
  activeType = '';

  types = [
    { value: '',                    label: 'Tous' },
    { value: 'REUNION',             label: 'Réunion' },
    { value: 'RENCONTRE',           label: 'Rencontre' },
    { value: 'SEMINAIRE',           label: 'Séminaire' },
    { value: 'WEBINAIRE',           label: 'Webinaire' },
    { value: 'CONSEIL_UNIVERSITE',  label: 'Conseil Université' },
    { value: 'TUTORAT',             label: 'Tutorat' },
    { value: 'EVALUATION',          label: 'Évaluation' },
  ];

  crForm = this.fb.group({
    type:       ['REUNION', Validators.required],
    titre:      ['', Validators.required],
    dateSeance: ['', Validators.required],
    lieu:       [''],
    contenu:    [''],
    rolesAcces: ['ROLE_ADMIN,ROLE_ADMINISTRATIF,ROLE_ENSEIGNANT,ROLE_ETUDIANT']
  });

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar) {}

  ngOnInit(): void {
    this.load();
    this.api.getNotifications().subscribe(n => this.notifications = n);
  }

  load(): void {
    const params: any = {};
    if (this.activeType) params.type = this.activeType;
    this.api.getComptesRendus(params).subscribe(cr => this.compteRendus = cr);
  }

  filterType(type: string): void { this.activeType = type; this.load(); }

  saveCR(): void {
    const val = this.crForm.value;
    const payload = {
      ...val,
      rolesAcces: (val.rolesAcces as string).split(',').map(r => r.trim())
    };
    this.api.createCompteRendu(payload).subscribe({
      next: () => { this.snack.open('Compte rendu créé !', 'OK', { duration: 3000 }); this.showForm = false; this.load(); }
    });
  }

  deleteCR(id: number): void {
    if (!confirm('Supprimer ce compte rendu ?')) return;
    this.api.deleteCompteRendu(id).subscribe(() => { this.snack.open('Supprimé', 'OK', { duration: 2000 }); this.load(); });
  }

  markRead(n: any): void {
    if (!n.lu) this.api.markNotifRead(n.id).subscribe(() => n.lu = true);
  }

  typeColor(type: string): 'primary' | 'accent' | 'warn' {
    const map: any = { REUNION: 'primary', CONSEIL_UNIVERSITE: 'warn', TUTORAT: 'accent' };
    return map[type] || 'primary';
  }
}
