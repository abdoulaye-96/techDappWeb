import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';

const ineValidator = (ctrl: AbstractControl): ValidationErrors | null =>
  /^N0\d{10}$/.test(ctrl.value ?? '') ? null : { ineFormat: true };

@Component({
  selector: 'app-etudiant-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule,
    MatSelectModule, MatDatepickerModule, MatNativeDateModule,
    MatDividerModule, MatSnackBarModule
  ],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'fr-FR' }],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Modifier' : 'Nouvel' }} étudiant</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-grid">

        <!-- ── Informations académiques ── -->
        <mat-form-field appearance="outline">
          <mat-label>INE</mat-label>
          <input matInput formControlName="ine" placeholder="N03831320201"
                 maxlength="12" style="text-transform:uppercase">
          @if (form.get('ine')?.hasError('required')) {
            <mat-error>L'INE est obligatoire</mat-error>
          } @else if (form.get('ine')?.hasError('ineFormat')) {
            <mat-error>Format invalide — N0 suivi de 10 chiffres</mat-error>
          }
          <mat-hint>Exemple : N03831320201</mat-hint>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Date de naissance</mat-label>
          <input matInput [matDatepicker]="picker" formControlName="dateNaissance">
          <mat-datepicker-toggle matSuffix [for]="picker" />
          <mat-datepicker #picker />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Nom</mat-label>
          <input matInput formControlName="nom">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Prénom</mat-label>
          <input matInput formControlName="prenom">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Formation</mat-label>
          <mat-select formControlName="formationId">
            @for (f of formations; track f.id) {
              <mat-option [value]="f.id">{{ f.nom }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Promotion</mat-label>
          <input matInput formControlName="promo" placeholder="P8">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Année de début</mat-label>
          <input matInput type="number" formControlName="anneeDebut">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Année de sortie</mat-label>
          <input matInput type="number" formControlName="anneeSortie">
        </mat-form-field>

        <!-- ── Compte d'accès (création uniquement) ── -->
        @if (!data) {
          <div class="section-divider">
            <mat-divider />
            <span>Compte de connexion</span>
            <mat-divider />
          </div>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email"
                   placeholder="prenom.nom@uchk.edu.sn">
            <mat-icon matSuffix>email</mat-icon>
            @if (form.get('email')?.hasError('required')) {
              <mat-error>Email obligatoire</mat-error>
            } @else if (form.get('email')?.hasError('email')) {
              <mat-error>Email invalide</mat-error>
            }
            <mat-hint>L'étudiant utilisera cet email pour se connecter</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Mot de passe</mat-label>
            <input matInput [type]="showPwd ? 'text' : 'password'" formControlName="password">
            <button mat-icon-button matSuffix type="button" (click)="showPwd = !showPwd">
              <mat-icon>{{ showPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            @if (form.get('password')?.hasError('required')) {
              <mat-error>Mot de passe obligatoire</mat-error>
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
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; min-width: min(560px, 90vw); }
    .full { grid-column: 1 / -1; }
    .section-divider {
      grid-column: 1 / -1; display: flex; align-items: center; gap: 12px;
      margin: 8px 0 4px; color: #1a237e; font-size: 13px; font-weight: 500;
    }
    .section-divider mat-divider { flex: 1; }
  `]
})
export class EtudiantFormComponent implements OnInit {
  formations: any[] = [];
  saving  = false;
  showPwd = false;

  form = this.fb.group({
    ine:             [this.data?.ine || '',    [Validators.required, ineValidator]],
    nom:             [this.data?.nom || '',    Validators.required],
    prenom:          [this.data?.prenom || '', Validators.required],
    dateNaissance:   [null as Date | null],
    formationId:     [this.data?.formation?.id || null],
    promo:           [this.data?.promo || 'P8'],
    anneeDebut:      [this.data?.anneeDebut  || 2025],
    anneeSortie:     [this.data?.anneeSortie || 2026],
    // Champs compte — obligatoires seulement en mode création
    email:           [this.data ? null : '', this.data ? [] : [Validators.required, Validators.email]],
    password:        [this.data ? null : '', this.data ? [] : [Validators.required, Validators.minLength(6)]],
    confirmPassword: [this.data ? null : '']
  }, { validators: this.data ? [] : [passwordMatchValidator] });

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private snack: MatSnackBar,
    public dialogRef: MatDialogRef<EtudiantFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.api.getFormations().subscribe(f => this.formations = f);
    if (this.data) {
      if (this.data.dateNaissance) {
        const [y, m, d] = (this.data.dateNaissance as string).split('-').map(Number);
        this.form.get('dateNaissance')?.setValue(new Date(y, m - 1, d));
      }
    }
  }

  private toDateStr(d: Date | null): string | null {
    if (!d) return null;
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const val = this.form.getRawValue();
    const payload: any = {
      ine:           val.ine,
      nom:           val.nom,
      prenom:        val.prenom,
      dateNaissance: this.toDateStr(val.dateNaissance as Date | null),
      formation:     val.formationId ? { id: val.formationId } : null,
      promo:         val.promo,
      anneeDebut:    val.anneeDebut,
      anneeSortie:   val.anneeSortie
    };
    if (!this.data) {
      payload.email    = val.email;
      payload.password = val.password;
    }

    const op = this.data
      ? this.api.updateEtudiant(this.data.ine, payload)
      : this.api.createEtudiant(payload);

    op.subscribe({
      next: () => {
        this.snack.open('Étudiant enregistré !', 'OK', { duration: 3000 });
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
