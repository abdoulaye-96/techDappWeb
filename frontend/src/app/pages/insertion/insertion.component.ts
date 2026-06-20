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
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-insertion',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule,
    MatIconModule, MatTableModule, MatTabsModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatChipsModule, MatSnackBarModule
  ],
  template: `
    <div class="page-header">
      <h2 class="page-title"><mat-icon>work</mat-icon> Module Appui à l'Insertion</h2>
    </div>

    <!-- Stats rapides -->
    @if (stats) {
      <div class="stats-row">
        <mat-card class="mini-stat" style="border-left:4px solid #3949ab">
          <mat-icon>school</mat-icon>
          <div><span class="sv">{{ stats.totalEtudiants }}</span><span class="sl">Étudiants</span></div>
        </mat-card>
        <mat-card class="mini-stat" style="border-left:4px solid #00897b">
          <mat-icon>business_center</mat-icon>
          <div><span class="sv">{{ stats.totalStages }}</span><span class="sl">Stages</span></div>
        </mat-card>
        <mat-card class="mini-stat" style="border-left:4px solid #e65100">
          <mat-icon>work</mat-icon>
          <div><span class="sv">{{ stats.emploiSalarie }}</span><span class="sl">Emplois salariés</span></div>
        </mat-card>
        <mat-card class="mini-stat" style="border-left:4px solid #6a1b9a">
          <mat-icon>store</mat-icon>
          <div><span class="sv">{{ stats.autoEmploi }}</span><span class="sl">Auto-emplois</span></div>
        </mat-card>
        <mat-card class="mini-stat" style="border-left:4px solid #c62828">
          <mat-icon>handshake</mat-icon>
          <div><span class="sv">{{ stats.totalPartenaires }}</span><span class="sl">Partenaires</span></div>
        </mat-card>
      </div>
    }

    <mat-tab-group>
      <!-- Stages -->
      <mat-tab label="Registre de stages ({{ stages.length }})">
        <div class="tab-pad">
          @if (auth.hasRole('ADMIN','APPUI_INSERTION')) {
            <button mat-raised-button color="primary" style="margin-bottom:16px" (click)="showStageForm=true">
              <mat-icon>add</mat-icon> Ajouter un stage
            </button>
          }
          <table mat-table [dataSource]="stages" class="full-table">
            <ng-container matColumnDef="etudiant">
              <th mat-header-cell *matHeaderCellDef>Étudiant (INE)</th>
              <td mat-cell *matCellDef="let s"><code>{{ s.etudiantIne }}</code></td>
            </ng-container>
            <ng-container matColumnDef="entreprise">
              <th mat-header-cell *matHeaderCellDef>Entreprise</th>
              <td mat-cell *matCellDef="let s"><strong>{{ s.entreprise }}</strong></td>
            </ng-container>
            <ng-container matColumnDef="intitule">
              <th mat-header-cell *matHeaderCellDef>Intitulé</th>
              <td mat-cell *matCellDef="let s">{{ s.intitule }}</td>
            </ng-container>
            <ng-container matColumnDef="periode">
              <th mat-header-cell *matHeaderCellDef>Période</th>
              <td mat-cell *matCellDef="let s">{{ s.dateDebut | date:'dd/MM/yy' }} → {{ s.dateFin | date:'dd/MM/yy' }}</td>
            </ng-container>
            <ng-container matColumnDef="note">
              <th mat-header-cell *matHeaderCellDef>Note</th>
              <td mat-cell *matCellDef="let s">{{ s.note ? s.note + '/20' : '—' }}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="stageCols"></tr>
            <tr mat-row *matRowDef="let r; columns: stageCols;"></tr>
          </table>
        </div>
      </mat-tab>

      <!-- Insertions professionnelles -->
      <mat-tab label="Insertion professionnelle">
        <div class="tab-pad">
          @if (auth.hasRole('ADMIN','APPUI_INSERTION')) {
            <button mat-raised-button color="primary" style="margin-bottom:16px" (click)="showInsertionForm=true">
              <mat-icon>add</mat-icon> Enregistrer une insertion
            </button>
          }

          <div class="insertion-tabs">
            <div class="insertion-col">
              <h4 class="col-title"><mat-icon style="color:#e65100">work</mat-icon> Emploi salarié ({{ emploiSalarie.length }})</h4>
              @for (i of emploiSalarie; track i.id) {
                <mat-card class="insertion-card">
                  <mat-card-content>
                    <strong>{{ i.etudiantIne }}</strong>
                    <p>{{ i.poste }} — {{ i.entreprise }}</p>
                    <small>{{ i.dateInsertion | date:'dd/MM/yyyy' }}</small>
                  </mat-card-content>
                </mat-card>
              }
            </div>
            <div class="insertion-col">
              <h4 class="col-title"><mat-icon style="color:#6a1b9a">store</mat-icon> Auto-emploi ({{ autoEmploi.length }})</h4>
              @for (i of autoEmploi; track i.id) {
                <mat-card class="insertion-card">
                  <mat-card-content>
                    <strong>{{ i.etudiantIne }}</strong>
                    <p>{{ i.poste }} — {{ i.entreprise }}</p>
                    <small>{{ i.dateInsertion | date:'dd/MM/yyyy' }}</small>
                  </mat-card-content>
                </mat-card>
              }
            </div>
          </div>
        </div>
      </mat-tab>

      <!-- Partenaires -->
      <mat-tab label="Partenaires ({{ partenaires.length }})">
        <div class="tab-pad">
          @if (auth.hasRole('ADMIN','APPUI_INSERTION')) {
            <button mat-raised-button color="primary" style="margin-bottom:16px" (click)="showPartenaireForm=true">
              <mat-icon>add</mat-icon> Nouveau partenaire
            </button>
          }
          <div class="partenaires-grid">
            @for (p of partenaires; track p.id) {
              <mat-card class="partenaire-card">
                <mat-card-header>
                  <mat-icon mat-card-avatar>handshake</mat-icon>
                  <mat-card-title>{{ p.nom }}</mat-card-title>
                  <mat-card-subtitle>{{ p.type }} — {{ p.domaine }}</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                  @if (p.contact) { <p><mat-icon style="font-size:14px">person</mat-icon> {{ p.contact }}</p> }
                  @if (p.email)   { <p><mat-icon style="font-size:14px">email</mat-icon> {{ p.email }}</p> }
                  @if (p.telephone) { <p><mat-icon style="font-size:14px">phone</mat-icon> {{ p.telephone }}</p> }
                </mat-card-content>
              </mat-card>
            }
          </div>
        </div>
      </mat-tab>
    </mat-tab-group>

    <!-- Form Stage -->
    @if (showStageForm) {
      <div class="overlay" (click)="showStageForm=false">
        <mat-card class="dialog-card" (click)="$event.stopPropagation()">
          <h3>Nouveau stage</h3>
          <form [formGroup]="stageForm" class="form-grid">
            <mat-form-field appearance="outline"><mat-label>INE étudiant</mat-label><input matInput formControlName="etudiantIne"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Entreprise</mat-label><input matInput formControlName="entreprise"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Intitulé</mat-label><input matInput formControlName="intitule"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Note /20</mat-label><input matInput type="number" formControlName="note"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Date début</mat-label><input matInput type="date" formControlName="dateDebut"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Date fin</mat-label><input matInput type="date" formControlName="dateFin"></mat-form-field>
            <mat-form-field appearance="outline" style="grid-column:span 2"><mat-label>Bilan</mat-label><textarea matInput formControlName="bilan" rows="3"></textarea></mat-form-field>
          </form>
          <div class="dialog-actions">
            <button mat-button (click)="showStageForm=false">Annuler</button>
            <button mat-raised-button color="primary" (click)="saveStage()">Enregistrer</button>
          </div>
        </mat-card>
      </div>
    }

    <!-- Form Insertion -->
    @if (showInsertionForm) {
      <div class="overlay" (click)="showInsertionForm=false">
        <mat-card class="dialog-card" (click)="$event.stopPropagation()">
          <h3>Nouvelle insertion professionnelle</h3>
          <form [formGroup]="insertionForm" class="form-grid">
            <mat-form-field appearance="outline"><mat-label>INE étudiant</mat-label><input matInput formControlName="etudiantIne"></mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Type</mat-label>
              <mat-select formControlName="type">
                <mat-option value="EMPLOI_SALARIE">Emploi salarié</mat-option>
                <mat-option value="AUTO_EMPLOI">Auto-emploi</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Entreprise</mat-label><input matInput formControlName="entreprise"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Poste</mat-label><input matInput formControlName="poste"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Date d'insertion</mat-label><input matInput type="date" formControlName="dateInsertion"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Salaire (FCFA)</mat-label><input matInput type="number" formControlName="salaire"></mat-form-field>
          </form>
          <div class="dialog-actions">
            <button mat-button (click)="showInsertionForm=false">Annuler</button>
            <button mat-raised-button color="primary" (click)="saveInsertion()">Enregistrer</button>
          </div>
        </mat-card>
      </div>
    }

    <!-- Form Partenaire -->
    @if (showPartenaireForm) {
      <div class="overlay" (click)="showPartenaireForm=false">
        <mat-card class="dialog-card" (click)="$event.stopPropagation()">
          <h3>Nouveau partenaire</h3>
          <form [formGroup]="partenaireForm" class="form-grid">
            <mat-form-field appearance="outline"><mat-label>Nom</mat-label><input matInput formControlName="nom"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Type</mat-label><input matInput formControlName="type" placeholder="Entreprise, ONG…"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Domaine</mat-label><input matInput formControlName="domaine"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Contact</mat-label><input matInput formControlName="contact"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput formControlName="email"></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Téléphone</mat-label><input matInput formControlName="telephone"></mat-form-field>
          </form>
          <div class="dialog-actions">
            <button mat-button (click)="showPartenaireForm=false">Annuler</button>
            <button mat-raised-button color="primary" (click)="savePartenaire()">Enregistrer</button>
          </div>
        </mat-card>
      </div>
    }
  `,
  styles: [`
    .page-header    { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .page-title     { display: flex; align-items: center; gap: 8px; font-size: 22px; color: #1a237e; margin: 0; }
    .stats-row      { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-bottom: 24px; }
    .mini-stat      { display: flex; align-items: center; gap: 12px; padding: 12px 16px !important; border-radius: 10px !important; }
    .sv             { display: block; font-size: 24px; font-weight: 700; color: #1a237e; }
    .sl             { display: block; font-size: 11px; color: #757575; }
    .tab-pad        { padding: 20px 0; }
    .full-table     { width: 100%; }
    .insertion-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .col-title      { display: flex; align-items: center; gap: 6px; margin-bottom: 12px; }
    .insertion-card { margin-bottom: 8px; border-radius: 8px !important; }
    .insertion-card p { margin: 4px 0; font-size: 13px; }
    .partenaires-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
    .partenaire-card  { border-radius: 12px !important; }
    .partenaire-card p { display: flex; align-items: center; gap: 4px; margin: 4px 0; font-size: 13px; }
    .overlay        { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .dialog-card    { width: 600px; padding: 24px; border-radius: 16px !important; }
    .form-grid      { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .dialog-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; }
  `]
})
export class InsertionComponent implements OnInit {
  stages: any[] = [];
  partenaires: any[] = [];
  insertions: any[] = [];
  stats: any = null;
  stageCols = ['etudiant', 'entreprise', 'intitule', 'periode', 'note'];
  showStageForm = false;
  showInsertionForm = false;
  showPartenaireForm = false;

  get emploiSalarie() { return this.insertions.filter(i => i.type === 'EMPLOI_SALARIE'); }
  get autoEmploi()    { return this.insertions.filter(i => i.type === 'AUTO_EMPLOI'); }

  stageForm = this.fb.group({
    etudiantIne: ['', Validators.required],
    entreprise:  ['', Validators.required],
    intitule:    [''],
    dateDebut:   [''],
    dateFin:     [''],
    bilan:       [''],
    note:        [null]
  });

  insertionForm = this.fb.group({
    etudiantIne:   ['', Validators.required],
    type:          ['EMPLOI_SALARIE', Validators.required],
    entreprise:    [''],
    poste:         [''],
    dateInsertion: [''],
    salaire:       [null]
  });

  partenaireForm = this.fb.group({
    nom:       ['', Validators.required],
    type:      ['Entreprise'],
    domaine:   [''],
    contact:   [''],
    email:     [''],
    telephone: ['']
  });

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar) {}

  ngOnInit(): void {
    this.api.getStages().subscribe(s => this.stages = s);
    this.api.getPartenaires().subscribe(p => this.partenaires = p);
    this.api.getInsertions().subscribe(i => this.insertions = i);
    this.api.getInsertionStats().subscribe(s => this.stats = s);
  }

  saveStage(): void {
    this.api.createStage(this.stageForm.value).subscribe({
      next: () => { this.snack.open('Stage enregistré !', 'OK', { duration: 3000 }); this.showStageForm = false; this.api.getStages().subscribe(s => this.stages = s); }
    });
  }

  saveInsertion(): void {
    this.api.createInsertion(this.insertionForm.value).subscribe({
      next: () => { this.snack.open('Insertion enregistrée !', 'OK', { duration: 3000 }); this.showInsertionForm = false; this.api.getInsertions().subscribe(i => this.insertions = i); }
    });
  }

  savePartenaire(): void {
    this.api.createPartenaire(this.partenaireForm.value).subscribe({
      next: () => { this.snack.open('Partenaire enregistré !', 'OK', { duration: 3000 }); this.showPartenaireForm = false; this.api.getPartenaires().subscribe(p => this.partenaires = p); }
    });
  }
}
