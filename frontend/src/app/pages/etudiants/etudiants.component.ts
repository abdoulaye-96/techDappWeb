import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { EtudiantFormComponent } from './etudiant-form.component';

@Component({
  selector: 'app-etudiants',
  standalone: true,
  imports: [
    CommonModule, RouterLink, ReactiveFormsModule,
    MatCardModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatDialogModule, MatSnackBarModule,
    MatChipsModule, MatTooltipModule
  ],
  template: `
    <div class="page-header">
      <div>
        <h2 class="page-title"><mat-icon>people</mat-icon> Gestion des Étudiants</h2>
        <p class="page-sub">{{ etudiants.length }} étudiant(s) trouvé(s)</p>
      </div>
      @if (auth.hasRole('ADMIN','ADMINISTRATIF')) {
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>person_add</mat-icon> Nouvel étudiant
        </button>
      }
    </div>

    <mat-card class="search-card">
      <mat-card-content>
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Rechercher (nom, prénom, INE…)</mat-label>
          <mat-icon matPrefix>search</mat-icon>
          <input matInput [formControl]="searchCtrl" (input)="search()">
        </mat-form-field>
      </mat-card-content>
    </mat-card>

    <mat-card>
      <mat-card-content>
        <table mat-table [dataSource]="etudiants" class="full-table">
          <ng-container matColumnDef="ine">
            <th mat-header-cell *matHeaderCellDef>INE</th>
            <td mat-cell *matCellDef="let e">
              <code class="ine-badge">{{ e.ine }}</code>
            </td>
          </ng-container>

          <ng-container matColumnDef="nom">
            <th mat-header-cell *matHeaderCellDef>Nom complet</th>
            <td mat-cell *matCellDef="let e">
              <strong>{{ e.nom }} {{ e.prenom }}</strong>
            </td>
          </ng-container>

          <ng-container matColumnDef="formation">
            <th mat-header-cell *matHeaderCellDef>Formation</th>
            <td mat-cell *matCellDef="let e">{{ e.formation?.nom || '—' }}</td>
          </ng-container>

          <ng-container matColumnDef="promo">
            <th mat-header-cell *matHeaderCellDef>Promo</th>
            <td mat-cell *matCellDef="let e">
              <mat-chip [highlighted]="e.promo === 'P8'" color="primary">{{ e.promo }}</mat-chip>
            </td>
          </ng-container>

          <ng-container matColumnDef="annees">
            <th mat-header-cell *matHeaderCellDef>Année</th>
            <td mat-cell *matCellDef="let e">{{ e.anneeDebut }} – {{ e.anneeSortie || '…' }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-header">Actions</th>
            <td mat-cell *matCellDef="let e">
              <div class="actions-cell">
                <button mat-icon-button color="primary" [routerLink]="['/etudiants', e.ine]" matTooltip="Voir le dossier">
                  <mat-icon>visibility</mat-icon>
                </button>
                @if (auth.hasRole('ADMIN','ADMINISTRATIF')) {
                  <button mat-icon-button color="accent" (click)="openForm(e)" matTooltip="Modifier">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" (click)="delete(e.ine)" matTooltip="Supprimer">
                    <mat-icon>delete</mat-icon>
                  </button>
                }
              </div>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
        </table>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
    .page-title { display: flex; align-items: center; gap: 8px; font-size: 22px; color: #1a237e; margin: 0; }
    .page-sub { margin: 4px 0 0; color: #757575; font-size: 13px; }
    .search-card { margin-bottom: 16px; }
    .search-field { width: 400px; }
    .full-table { width: 100%; }
    .ine-badge { background: #e8eaf6; color: #1a237e; padding: 3px 8px; border-radius: 4px; font-size: 13px; }
    .actions-header { width: 130px; }
    .actions-cell { display: flex; align-items: center; gap: 2px; }
  `]
})
export class EtudiantsComponent implements OnInit {
  etudiants: any[] = [];
  columns = ['ine', 'nom', 'formation', 'promo', 'annees', 'actions'];
  searchCtrl = this.fb.control('');

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private dialog: MatDialog,
    private snack: MatSnackBar,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getEtudiants().subscribe(data => this.etudiants = data);
  }

  search(): void {
    const q = this.searchCtrl.value?.trim();
    if (q) {
      this.api.getEtudiants({ q }).subscribe(data => this.etudiants = data);
    } else {
      this.load();
    }
  }

  openForm(etudiant?: any): void {
    const ref = this.dialog.open(EtudiantFormComponent, {
      width: '600px', data: etudiant
    });
    ref.afterClosed().subscribe(saved => { if (saved) this.load(); });
  }

  delete(ine: string): void {
    if (!confirm('Supprimer cet étudiant ?')) return;
    this.api.deleteEtudiant(ine).subscribe({
      next: () => { this.snack.open('Étudiant supprimé', 'OK', { duration: 3000 }); this.load(); },
      error: () => this.snack.open('Erreur lors de la suppression', 'OK', { duration: 3000 })
    });
  }
}
