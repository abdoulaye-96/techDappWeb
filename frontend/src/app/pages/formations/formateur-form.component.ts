import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-formateur-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule,
    MatSelectModule, MatDividerModule, MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Modifier' : 'Nouveau' }} formateur</h2>

    <mat-dialog-content>
      <form [formGroup]="form" class="form-grid">

        <mat-form-field appearance="outline">
          <mat-label>Nom</mat-label>
          <input matInput formControlName="nom">
          @if (form.get('nom')?.hasError('required')) { <mat-error>Obligatoire</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Prénom</mat-label>
          <input matInput formControlName="prenom">
          @if (form.get('prenom')?.hasError('required')) { <mat-error>Obligatoire</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Type</mat-label>
          <mat-select formControlName="type">
            <mat-option value="ENSEIGNANT">Enseignant</mat-option>
            <mat-option value="ENSEIGNANT_ASSOCIE">Enseignant associé</mat-option>
            <mat-option value="RESPONSABLE_FORMATION">Responsable de formation</mat-option>
            <mat-option value="TUTEUR">Tuteur</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Spécialité</mat-label>
          <input matInput formControlName="specialite" placeholder="Informatique, Gestion…">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Téléphone</mat-label>
          <input matInput formControlName="telephone" placeholder="77 000 00 00">
        </mat-form-field>

        <!-- ── Compte de connexion (création uniquement) ── -->
        @if (!data) {
          <div class="section-divider">
            <mat-divider />
            <span>Compte de connexion (rôle Enseignant)</span>
            <mat-divider />
          </div>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" placeholder="prof@uchk.edu.sn">
            <mat-icon matSuffix>email</mat-icon>
            @if (form.get('email')?.hasError('required')) {
              <mat-error>Email obligatoire</mat-error>
            } @else if (form.get('email')?.hasError('email')) {
              <mat-error>Email invalide</mat-error>
            }
            <mat-hint>Le formateur utilisera cet email pour se connecter</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Mot de passe</mat-label>
            <input matInput [type]="showPwd ? 'text' : 'password'" formControlName="password">
            <button mat-icon-button matSuffix type="button" (click)="showPwd = !showPwd">
              <mat-icon>{{ showPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            @if (form.get('password')?.hasError('required')) {
              <mat-error>Obligatoire</mat-error>
            } @else if (form.get('password')?.hasError('minlength')) {
              <mat-error>Minimum 6 caractères</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Confirmer le mot de passe</mat-label>
            <input matInput [type]="showPwd ? 'text' : 'password'" formControlName="confirmPassword">
            @if (form.get('confirmPassword')?.hasError('mismatch')) {
              <mat-error>Les mots de passe ne correspondent pas</mat-error>
            }
          </mat-form-field>
        } @else {
          <mat-form-field appearance="outline" class="full">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" placeholder="prof@uchk.edu.sn">
            @if (form.get('email')?.hasError('email')) { <mat-error>Email invalide</mat-error> }
          </mat-form-field>
        }

      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Annuler</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid || saving">
        {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; min-width: min(520px, 90vw); }
    .full { grid-column: 1 / -1; }
    .section-divider {
      grid-column: 1 / -1; display: flex; align-items: center; gap: 12px;
      margin: 8px 0 4px; color: #1a237e; font-size: 13px; font-weight: 500;
    }
    .section-divider mat-divider { flex: 1; }
  `]
})
export class FormateurFormComponent {
  saving  = false;
  showPwd = false;

  form = this.fb.group({
    nom:             [this.data?.nom        || '', Validators.required],
    prenom:          [this.data?.prenom     || '', Validators.required],
    type:            [this.data?.type       || 'ENSEIGNANT', Validators.required],
    specialite:      [this.data?.specialite || ''],
    telephone:       [this.data?.telephone  || ''],
    email:           [this.data?.email      || '', this.data ? [Validators.email] : [Validators.required, Validators.email]],
    password:        [this.data ? null : '', this.data ? [] : [Validators.required, Validators.minLength(6)]],
    confirmPassword: [this.data ? null : '']
  }, { validators: this.data ? [] : [passwordMatchValidator] });

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private snack: MatSnackBar,
    public dialogRef: MatDialogRef<FormateurFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const val = this.form.getRawValue();
    const payload: any = {
      nom: val.nom, prenom: val.prenom, type: val.type,
      specialite: val.specialite, telephone: val.telephone, email: val.email
    };
    if (!this.data) payload.password = val.password;

    const op = this.data
      ? this.api.updateFormateur(this.data.id, payload)
      : this.api.createFormateur(payload);

    op.subscribe({
      next: () => {
        this.snack.open('Formateur enregistré !', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving = false;
        const msg = err?.error?.message || 'Erreur lors de l\'enregistrement';
        this.snack.open(msg, 'OK', { duration: 4000 });
      }
    });
  }
}

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pwd  = group.get('password')?.value;
  const conf = group.get('confirmPassword')?.value;
  if (pwd && conf && pwd !== conf) {
    group.get('confirmPassword')?.setErrors({ mismatch: true });
    return { mismatch: true };
  }
  return null;
}
