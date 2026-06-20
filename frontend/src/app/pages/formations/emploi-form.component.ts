import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-emploi-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatSelectModule, MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>Nouvelle séance — {{ data.formation.nom }}</h2>

    <mat-dialog-content>
      <form [formGroup]="form" class="form-grid">

        <mat-form-field appearance="outline" class="full">
          <mat-label>Titre</mat-label>
          <input matInput formControlName="titre" placeholder="Algorithmique avancée">
          @if (form.get('titre')?.hasError('required')) {
            <mat-error>Titre obligatoire</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Type de séance</mat-label>
          <mat-select formControlName="type">
            <mat-option value="COURS">Cours</mat-option>
            <mat-option value="TD">TD</mat-option>
            <mat-option value="TP">TP</mat-option>
            <mat-option value="DEVOIR">Devoir</mat-option>
            <mat-option value="EXAMEN">Examen</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Salle</mat-label>
          <input matInput formControlName="salle" placeholder="Salle A101">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Début</mat-label>
          <input matInput type="datetime-local" formControlName="dateDebut">
          @if (form.get('dateDebut')?.hasError('required')) {
            <mat-error>Date de début obligatoire</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Fin</mat-label>
          <input matInput type="datetime-local" formControlName="dateFin">
          @if (form.get('dateFin')?.hasError('required')) {
            <mat-error>Date de fin obligatoire</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Formateur</mat-label>
          <mat-select formControlName="formateurId">
            <mat-option [value]="null">— Aucun —</mat-option>
            @for (f of data.formateurs; track f.id) {
              <mat-option [value]="f.id">{{ f.nom }} {{ f.prenom }} · {{ f.type }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="2" placeholder="Contenu, objectifs…"></textarea>
        </mat-form-field>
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
  `]
})
export class EmploiFormComponent {
  saving = false;

  form = this.fb.group({
    titre:       ['', Validators.required],
    type:        ['COURS', Validators.required],
    salle:       [''],
    dateDebut:   ['', Validators.required],
    dateFin:     ['', Validators.required],
    formateurId: [null as number | null],
    description: ['']
  });

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private snack: MatSnackBar,
    public dialogRef: MatDialogRef<EmploiFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { formation: any; formateurs: any[] }
  ) {}

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const val = this.form.getRawValue();
    // datetime-local retourne "YYYY-MM-DDTHH:MM" — on ajoute ":00" pour LocalDateTime
    const payload = {
      titre:       val.titre,
      type:        val.type,
      salle:       val.salle || null,
      dateDebut:   val.dateDebut ? `${val.dateDebut}:00` : null,
      dateFin:     val.dateFin   ? `${val.dateFin}:00`   : null,
      formateur:   val.formateurId ? { id: val.formateurId } : null,
      description: val.description || null
    };
    this.api.addEmploiDuTemps(this.data.formation.id, payload).subscribe({
      next: () => {
        this.snack.open('Séance ajoutée !', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: () => {
        this.saving = false;
        this.snack.open('Erreur lors de l\'enregistrement', 'OK', { duration: 3000 });
      }
    });
  }
}
