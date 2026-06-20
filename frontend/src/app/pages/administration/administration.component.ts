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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-administration',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule,
    MatIconModule, MatTableModule, MatTabsModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatChipsModule, MatSnackBarModule,
    MatTooltipModule, MatDividerModule
  ],
  template: `
    <div class="page-header">
      <h2 class="page-title"><mat-icon>admin_panel_settings</mat-icon> Administration</h2>
    </div>

    <mat-tab-group>
      <!-- Documents -->
      <mat-tab label="Gestion documentaire">
        <div class="tab-pad">
          <div class="sub-header">
            <div class="filter-row">
              @for (t of docTypes; track t.value) {
                <button mat-stroked-button [color]="activeDocType===t.value?'primary':''"
                        (click)="filterDoc(t.value)">{{ t.label }}</button>
              }
            </div>
            <button mat-raised-button color="primary" (click)="showDocForm=true">
              <mat-icon>add</mat-icon> Nouveau document
            </button>
          </div>

          <table mat-table [dataSource]="documents" class="full-table">
            <ng-container matColumnDef="type">
              <th mat-header-cell *matHeaderCellDef>Type</th>
              <td mat-cell *matCellDef="let d"><mat-chip>{{ d.type }}</mat-chip></td>
            </ng-container>
            <ng-container matColumnDef="titre">
              <th mat-header-cell *matHeaderCellDef>Titre</th>
              <td mat-cell *matCellDef="let d"><strong>{{ d.titre }}</strong></td>
            </ng-container>
            <ng-container matColumnDef="numero">
              <th mat-header-cell *matHeaderCellDef>N°</th>
              <td mat-cell *matCellDef="let d">{{ d.numero || '—' }}</td>
            </ng-container>
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let d">{{ d.dateDoc | date:'dd/MM/yyyy' }}</td>
            </ng-container>
            <ng-container matColumnDef="expediteur">
              <th mat-header-cell *matHeaderCellDef>Expéditeur</th>
              <td mat-cell *matCellDef="let d">{{ d.expediteur || '—' }}</td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let d">
                @if (d.fichierUrl) {
                  <a mat-icon-button [href]="d.fichierUrl" target="_blank"><mat-icon>download</mat-icon></a>
                }
                <button mat-icon-button color="warn" (click)="deleteDoc(d.id)"><mat-icon>delete</mat-icon></button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="docCols"></tr>
            <tr mat-row *matRowDef="let r; columns: docCols;"></tr>
          </table>
        </div>
      </mat-tab>

      <!-- Gestion des comptes -->
      @if (auth.hasRole('ADMIN')) {
        <mat-tab label="Gestion des comptes">
          <div class="tab-pad">
            <div class="sub-header">
              <h3 style="margin:0">Comptes utilisateurs</h3>
              <button mat-raised-button color="primary" (click)="showUserForm=true">
                <mat-icon>person_add</mat-icon> Nouveau compte
              </button>
            </div>
            <table mat-table [dataSource]="users" class="full-table">
              <ng-container matColumnDef="email">
                <th mat-header-cell *matHeaderCellDef>Email</th>
                <td mat-cell *matCellDef="let u"><strong>{{ u.email }}</strong></td>
              </ng-container>
              <ng-container matColumnDef="role">
                <th mat-header-cell *matHeaderCellDef>Rôle</th>
                <td mat-cell *matCellDef="let u">
                  <mat-chip [style.background]="roleColor(u.role)" style="color:white">{{ u.role }}</mat-chip>
                </td>
              </ng-container>
              <ng-container matColumnDef="actif">
                <th mat-header-cell *matHeaderCellDef>Statut</th>
                <td mat-cell *matCellDef="let u">
                  <mat-chip [color]="u.actif !== false ? 'primary' : 'warn'" highlighted>
                    {{ u.actif !== false ? 'Actif' : 'Inactif' }}
                  </mat-chip>
                </td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let u">
                  <button mat-icon-button color="warn"
                          matTooltip="Supprimer"
                          (click)="deleteUser(u.id)">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="userCols"></tr>
              <tr mat-row *matRowDef="let r; columns: userCols;"></tr>
            </table>
          </div>
        </mat-tab>
      }

      <!-- Budgets -->
      <mat-tab label="Budget">
        <div class="tab-pad">
          <div class="sub-header">
            <h3 style="margin:0">Gestion budgétaire</h3>
            <button mat-raised-button color="primary" (click)="showBudgetForm=true">
              <mat-icon>add</mat-icon> Nouveau budget
            </button>
          </div>

          <div class="budget-grid">
            @for (b of budgets; track b.id) {
              <mat-card class="budget-card">
                <mat-card-header>
                  <mat-icon mat-card-avatar [color]="b.type==='REALISE'?'primary':'accent'">account_balance</mat-icon>
                  <mat-card-title>Budget {{ b.annee }}</mat-card-title>
                  <mat-card-subtitle>{{ b.type }}</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                  <p class="budget-montant">{{ b.montantTotal | number }} FCFA</p>
                  @if (b.description) { <p>{{ b.description }}</p> }
                  @if (b.lignes?.length) {
                    <table class="inner-table">
                      <tr><th>Poste</th><th>Prévu</th><th>Réalisé</th></tr>
                      @for (l of b.lignes; track l.id) {
                        <tr>
                          <td>{{ l.poste }}</td>
                          <td>{{ l.montantPrevu | number }}</td>
                          <td>{{ l.montantRealise | number }}</td>
                        </tr>
                      }
                    </table>
                  }
                </mat-card-content>
              </mat-card>
            }
          </div>
        </div>
      </mat-tab>
    </mat-tab-group>

    <!-- Dialog document -->
    @if (showDocForm) {
      <div class="overlay" (click)="showDocForm=false">
        <mat-card class="dialog-card" (click)="$event.stopPropagation()">
          <h3>Nouveau document</h3>
          <form [formGroup]="docForm" class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Type</mat-label>
              <mat-select formControlName="type">
                @for (t of docTypes.slice(1); track t.value) {
                  <mat-option [value]="t.value">{{ t.label }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Titre</mat-label>
              <input matInput formControlName="titre">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Numéro</mat-label>
              <input matInput formControlName="numero">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Date</mat-label>
              <input matInput type="date" formControlName="dateDoc">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Expéditeur</mat-label>
              <input matInput formControlName="expediteur">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Destinataire</mat-label>
              <input matInput formControlName="destinataire">
            </mat-form-field>
            <mat-form-field appearance="outline" style="grid-column:span 2">
              <mat-label>Contenu / Objet</mat-label>
              <textarea matInput formControlName="contenu" rows="3"></textarea>
            </mat-form-field>
          </form>
          <div class="dialog-actions">
            <button mat-button (click)="showDocForm=false">Annuler</button>
            <button mat-raised-button color="primary" (click)="saveDoc()" [disabled]="docForm.invalid">Enregistrer</button>
          </div>
        </mat-card>
      </div>
    }

    <!-- Dialog nouveau compte -->
    @if (showUserForm) {
      <div class="overlay" (click)="showUserForm=false">
        <mat-card class="dialog-card" (click)="$event.stopPropagation()">
          <h3>Nouveau compte utilisateur</h3>
          <form [formGroup]="userForm" class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Nom</mat-label>
              <input matInput formControlName="nom" placeholder="Sène">
              @if (userForm.get('nom')?.hasError('required')) { <mat-error>Obligatoire</mat-error> }
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Prénom</mat-label>
              <input matInput formControlName="prenom" placeholder="Abdoulaye">
              @if (userForm.get('prenom')?.hasError('required')) { <mat-error>Obligatoire</mat-error> }
            </mat-form-field>
            <mat-form-field appearance="outline" style="grid-column:span 2">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email" placeholder="utilisateur@uchk.edu.sn">
              <mat-icon matSuffix>email</mat-icon>
              @if (userForm.get('email')?.hasError('required')) { <mat-error>Obligatoire</mat-error> }
              @else if (userForm.get('email')?.hasError('email')) { <mat-error>Email invalide</mat-error> }
            </mat-form-field>
            <mat-form-field appearance="outline" style="grid-column:span 2">
              <mat-label>Rôle</mat-label>
              <mat-select formControlName="role">
                <mat-option value="ADMINISTRATIF">Administratif</mat-option>
                <mat-option value="APPUI_INSERTION">Appui insertion</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Mot de passe</mat-label>
              <input matInput [type]="showUserPwd ? 'text' : 'password'" formControlName="password">
              <button mat-icon-button matSuffix type="button" (click)="showUserPwd=!showUserPwd">
                <mat-icon>{{ showUserPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (userForm.get('password')?.hasError('required')) { <mat-error>Obligatoire</mat-error> }
              @else if (userForm.get('password')?.hasError('minlength')) { <mat-error>Min. 6 caractères</mat-error> }
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Confirmer le mot de passe</mat-label>
              <input matInput [type]="showUserPwd ? 'text' : 'password'" formControlName="confirmPassword">
              @if (userForm.get('confirmPassword')?.hasError('mismatch')) {
                <mat-error>Les mots de passe ne correspondent pas</mat-error>
              }
            </mat-form-field>
          </form>
          <div class="dialog-actions">
            <button mat-button (click)="showUserForm=false">Annuler</button>
            <button mat-raised-button color="primary" (click)="saveUser()" [disabled]="userForm.invalid">
              Créer le compte
            </button>
          </div>
        </mat-card>
      </div>
    }

    <!-- Dialog budget -->
    @if (showBudgetForm) {
      <div class="overlay" (click)="showBudgetForm=false">
        <mat-card class="dialog-card" (click)="$event.stopPropagation()">
          <h3>Nouveau budget</h3>
          <form [formGroup]="budgetForm" class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Année</mat-label>
              <input matInput type="number" formControlName="annee">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Type</mat-label>
              <mat-select formControlName="type">
                <mat-option value="PROJET">Budget prévisionnel</mat-option>
                <mat-option value="REALISE">Budget réalisé</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Montant total (FCFA)</mat-label>
              <input matInput type="number" formControlName="montantTotal">
            </mat-form-field>
            <mat-form-field appearance="outline" style="grid-column:span 2">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="2"></textarea>
            </mat-form-field>
          </form>
          <div class="dialog-actions">
            <button mat-button (click)="showBudgetForm=false">Annuler</button>
            <button mat-raised-button color="primary" (click)="saveBudget()">Enregistrer</button>
          </div>
        </mat-card>
      </div>
    }
  `,
  styles: [`
    .page-header  { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .page-title   { display: flex; align-items: center; gap: 8px; font-size: 22px; color: #1a237e; margin: 0; }
    .tab-pad      { padding: 20px 0; }
    .sub-header   { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 8px; }
    .filter-row   { display: flex; gap: 6px; flex-wrap: wrap; }
    .full-table   { width: 100%; }
    .budget-grid  { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
    .budget-card  { border-radius: 12px !important; }
    .budget-montant { font-size: 24px; font-weight: 700; color: #1a237e; }
    .inner-table  { width: 100%; font-size: 12px; border-collapse: collapse; }
    .inner-table th, .inner-table td { padding: 4px 8px; border-bottom: 1px solid #eee; }
    .overlay      { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .dialog-card  { width: 600px; padding: 24px; border-radius: 16px !important; }
    .form-grid    { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .dialog-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; }
  `]
})
export class AdministrationComponent implements OnInit {
  documents: any[] = [];
  budgets: any[] = [];
  users: any[] = [];
  docCols  = ['type', 'titre', 'numero', 'date', 'expediteur', 'actions'];
  userCols = ['email', 'role', 'actif', 'actions'];
  activeDocType = '';
  showDocForm   = false;
  showBudgetForm = false;
  showUserForm  = false;
  showUserPwd   = false;

  docTypes = [
    { value: '',                      label: 'Tous' },
    { value: 'COURRIER_ARRIVE',       label: 'Courrier arrivé' },
    { value: 'COURRIER_DEPART',       label: 'Courrier départ' },
    { value: 'NOTE_SERVICE_INTERNE',  label: 'Note de service' },
    { value: 'NOTE_ADMINISTRATIVE',   label: 'Note administrative' },
    { value: 'CIRCULAIRE',            label: 'Circulaire' },
  ];

  docForm = this.fb.group({
    type:         ['COURRIER_ARRIVE', Validators.required],
    titre:        ['', Validators.required],
    numero:       [''],
    dateDoc:      [''],
    expediteur:   [''],
    destinataire: [''],
    contenu:      ['']
  });

  budgetForm = this.fb.group({
    annee:        [2026, Validators.required],
    type:         ['PROJET', Validators.required],
    montantTotal: [0],
    description:  ['']
  });

  userForm = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    role:     ['ADMINISTRATIF', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  constructor(private api: ApiService, public auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar) {}

  ngOnInit(): void {
    this.loadDocs();
    this.api.getBudgets().subscribe(b => this.budgets = b);
    if (this.auth.hasRole('ADMIN')) this.api.getUsers().subscribe(u => this.users = u);
  }

  loadDocs(): void {
    const params: any = {};
    if (this.activeDocType) params.type = this.activeDocType;
    this.api.getDocuments(params).subscribe(d => this.documents = d);
  }

  filterDoc(type: string): void { this.activeDocType = type; this.loadDocs(); }

  saveDoc(): void {
    this.api.createDocument(this.docForm.value).subscribe({
      next: () => { this.snack.open('Document enregistré', 'OK', { duration: 3000 }); this.showDocForm = false; this.loadDocs(); }
    });
  }

  deleteDoc(id: number): void {
    if (!confirm('Supprimer ?')) return;
    this.api.deleteDocument(id).subscribe(() => { this.snack.open('Supprimé', 'OK', { duration: 2000 }); this.loadDocs(); });
  }

  saveBudget(): void {
    this.api.createBudget(this.budgetForm.value).subscribe({
      next: () => { this.snack.open('Budget enregistré', 'OK', { duration: 3000 }); this.showBudgetForm = false; this.api.getBudgets().subscribe(b => this.budgets = b); }
    });
  }

  saveUser(): void {
    if (this.userForm.invalid) return;
    this.api.createUser(this.userForm.value).subscribe({
      next: () => {
        this.snack.open('Compte créé avec succès !', 'OK', { duration: 3000 });
        this.showUserForm = false;
        this.userForm.reset({ role: 'ADMINISTRATIF' });
        this.api.getUsers().subscribe(u => this.users = u);
      },
      error: (err) => {
        const msg = err?.error?.message || 'Erreur lors de la création';
        this.snack.open(msg, 'OK', { duration: 4000 });
      }
    });
  }

  deleteUser(id: number): void {
    if (!confirm('Supprimer ce compte ?')) return;
    this.api.deleteUser(id).subscribe({
      next: () => { this.snack.open('Compte supprimé', 'OK', { duration: 2000 }); this.api.getUsers().subscribe(u => this.users = u); }
    });
  }

  roleColor(role: string): string {
    const map: Record<string, string> = {
      ADMIN: '#c62828', ADMINISTRATIF: '#1565c0',
      ENSEIGNANT: '#2e7d32', APPUI_INSERTION: '#e65100', ETUDIANT: '#6a1b9a'
    };
    return map[role] ?? '#757575';
  }
}
