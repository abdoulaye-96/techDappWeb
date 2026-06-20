import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { EmploiFormComponent } from './emploi-form.component';
import { FormateurFormComponent } from './formateur-form.component';

@Component({
  selector: 'app-formations',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule,
    MatIconModule, MatTableModule, MatTabsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatExpansionModule,
    MatChipsModule, MatSnackBarModule, MatDatepickerModule, MatNativeDateModule,
    MatTooltipModule
  ],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'fr-FR' }],
  template: `
    <div class="page-header">
      <h2 class="page-title"><mat-icon>menu_book</mat-icon> Formations</h2>
      @if (auth.hasRole('ADMIN','ADMINISTRATIF')) {
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> Nouvelle formation
        </button>
      }
    </div>

    <mat-tab-group>

      <!-- ── Liste des formations ── -->
      <mat-tab label="Formations ({{ formations.length }})">
        <div class="tab-pad">
          <div class="formations-grid">
            @for (f of formations; track f.id) {
              <mat-card class="formation-card" (click)="selectFormation(f)">
                <mat-card-header>
                  <mat-icon mat-card-avatar style="color:#1a237e">menu_book</mat-icon>
                  <mat-card-title>{{ f.nom }}</mat-card-title>
                  <mat-card-subtitle>{{ f.type }} — {{ f.niveau }}</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                  <p class="f-desc">{{ f.description }}</p>
                  <div class="f-chips">
                    <mat-chip>{{ f.nbFormesHommes || 0 }} H</mat-chip>
                    <mat-chip>{{ f.nbFormesFemmes || 0 }} F</mat-chip>
                    @if (f.montant) { <mat-chip>{{ f.montant | number }} FCFA</mat-chip> }
                  </div>
                  <p class="f-dates">{{ f.dateDebut | date:'dd/MM/yy' }} → {{ f.dateFin | date:'dd/MM/yy' }}</p>
                </mat-card-content>
                <mat-card-actions>
                  @if (auth.hasRole('ADMIN','ADMINISTRATIF')) {
                    <button mat-button color="primary" (click)="openForm(f); $event.stopPropagation()">
                      <mat-icon>edit</mat-icon> Modifier
                    </button>
                  }
                  <button mat-button (click)="viewEmploi(f); $event.stopPropagation()">
                    <mat-icon>schedule</mat-icon> Emploi du temps
                  </button>
                </mat-card-actions>
              </mat-card>
            }
          </div>
        </div>
      </mat-tab>

      <!-- ── Emploi du temps ── -->
      <mat-tab label="Emploi du temps">
        <div class="tab-pad">
          @if (!selectedFormation) {
            <p class="empty">Cliquez sur une formation pour voir son emploi du temps.</p>
          } @else {
            <div class="emploi-header">
              <h3>{{ selectedFormation.nom }}</h3>
              @if (auth.hasRole('ADMIN','ADMINISTRATIF','ENSEIGNANT')) {
                <button mat-raised-button color="accent" (click)="openEmploiForm()">
                  <mat-icon>add</mat-icon> Ajouter une séance
                </button>
              }
            </div>
            @if (emplois.length === 0) {
              <p class="empty">Aucune séance planifiée.</p>
            }
            @for (e of emplois; track e.id) {
              <mat-card class="emploi-card">
                <mat-card-content class="emploi-body">
                  <mat-chip [color]="typeColor(e.type)" highlighted>{{ e.type }}</mat-chip>
                  <div class="emploi-info">
                    <strong>{{ e.titre }}</strong>
                    <p>{{ e.dateDebut | date:'EEE dd/MM/yyyy HH:mm':'':'fr' }} → {{ e.dateFin | date:'HH:mm' }}</p>
                    @if (e.salle) { <small><mat-icon style="font-size:14px;vertical-align:middle">room</mat-icon> {{ e.salle }}</small> }
                  </div>
                  @if (e.formateur) {
                    <div class="emploi-formateur">
                      <mat-icon style="font-size:16px">person</mat-icon>
                      {{ e.formateur.nom }} {{ e.formateur.prenom }}
                    </div>
                  }
                </mat-card-content>
              </mat-card>
            }
          }
        </div>
      </mat-tab>

      <!-- ── Formateurs ── -->
      <mat-tab label="Formateurs ({{ formateurs.length }})">
        <div class="tab-pad">
          @if (auth.hasRole('ADMIN','ADMINISTRATIF')) {
            <button mat-raised-button color="primary" style="margin-bottom:16px" (click)="openFormateurForm()">
              <mat-icon>person_add</mat-icon> Nouveau formateur
            </button>
          }
          <table mat-table [dataSource]="formateurs" class="full-table">
            <ng-container matColumnDef="nom">
              <th mat-header-cell *matHeaderCellDef>Nom</th>
              <td mat-cell *matCellDef="let f"><strong>{{ f.nom }} {{ f.prenom }}</strong></td>
            </ng-container>
            <ng-container matColumnDef="type">
              <th mat-header-cell *matHeaderCellDef>Type</th>
              <td mat-cell *matCellDef="let f"><mat-chip>{{ f.type }}</mat-chip></td>
            </ng-container>
            <ng-container matColumnDef="specialite">
              <th mat-header-cell *matHeaderCellDef>Spécialité</th>
              <td mat-cell *matCellDef="let f">{{ f.specialite || '—' }}</td>
            </ng-container>
            <ng-container matColumnDef="contact">
              <th mat-header-cell *matHeaderCellDef>Contact</th>
              <td mat-cell *matCellDef="let f">{{ f.email || f.telephone || '—' }}</td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let f">
                @if (auth.hasRole('ADMIN','ADMINISTRATIF')) {
                  <button mat-icon-button color="primary" matTooltip="Modifier" (click)="openFormateurForm(f)">
                    <mat-icon>edit</mat-icon>
                  </button>
                }
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="formateurCols"></tr>
            <tr mat-row *matRowDef="let r; columns: formateurCols;"></tr>
          </table>
        </div>
      </mat-tab>

    </mat-tab-group>

    <!-- ── Overlay : formulaire formation ── -->
    @if (showForm) {
      <div class="overlay" (click)="showForm = false">
        <mat-card class="dialog-card" (click)="$event.stopPropagation()">
          <h3>{{ editFormation ? 'Modifier' : 'Nouvelle' }} formation</h3>
          <form [formGroup]="formGroup" class="form-grid">

            <mat-form-field appearance="outline" class="full">
              <mat-label>Nom de la formation</mat-label>
              <input matInput formControlName="nom" placeholder="Master Ingénierie Logicielle">
              @if (formGroup.get('nom')?.hasError('required')) {
                <mat-error>Obligatoire</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Type</mat-label>
              <mat-select formControlName="type">
                <mat-option value="Licence">Licence</mat-option>
                <mat-option value="Master">Master</mat-option>
                <mat-option value="DUT">DUT</mat-option>
                <mat-option value="Certification">Certification</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Niveau</mat-label>
              <input matInput formControlName="niveau" placeholder="M2, L3…">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Date de début</mat-label>
              <input matInput [matDatepicker]="dpDebut" formControlName="dateDebut">
              <mat-datepicker-toggle matSuffix [for]="dpDebut" />
              <mat-datepicker #dpDebut />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Date de fin</mat-label>
              <input matInput [matDatepicker]="dpFin" formControlName="dateFin">
              <mat-datepicker-toggle matSuffix [for]="dpFin" />
              <mat-datepicker #dpFin />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Nb formés (H)</mat-label>
              <input matInput type="number" formControlName="nbFormesHommes" min="0">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Nb formées (F)</mat-label>
              <input matInput type="number" formControlName="nbFormesFemmes" min="0">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Montant (FCFA)</mat-label>
              <input matInput type="number" formControlName="montant" placeholder="0">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Type de financement</mat-label>
              <mat-select formControlName="typeFinancement">
                <mat-option value="">— Non précisé —</mat-option>
                <mat-option value="PUBLIC">Public</mat-option>
                <mat-option value="PRIVE">Privé</mat-option>
                <mat-option value="MIXTE">Mixte</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="3" placeholder="Objectifs, contenu, débouchés…"></textarea>
            </mat-form-field>

          </form>
          <div class="form-actions">
            <button mat-button (click)="showForm = false">Annuler</button>
            <button mat-raised-button color="primary" (click)="saveFormation()" [disabled]="formGroup.invalid || saving">
              {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>
        </mat-card>
      </div>
    }
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .page-title  { display: flex; align-items: center; gap: 8px; font-size: 22px; color: #1a237e; margin: 0; }
    .tab-pad     { padding: 20px 0; }

    .formations-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
    .formation-card  { border-radius: 12px !important; cursor: pointer; transition: box-shadow .2s; }
    .formation-card:hover { box-shadow: 0 6px 20px rgba(0,0,0,0.12) !important; }
    .f-desc  { font-size: 12px; color: #555; margin: 0 0 8px; line-height: 1.4;
               display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .f-chips { display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
    .f-dates { font-size: 12px; color: #757575; margin: 0; }

    .emploi-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
    .emploi-card   { margin-bottom: 10px; border-radius: 10px !important; }
    .emploi-body   { display: flex; align-items: flex-start; gap: 16px; }
    .emploi-info   { flex: 1; }
    .emploi-info p { margin: 4px 0 0; font-size: 13px; color: #555; }
    .emploi-formateur { display: flex; align-items: center; gap: 4px; font-size: 13px; color: #555; }

    .empty { color: #9e9e9e; text-align: center; padding: 40px; }
    .full-table { width: 100%; }

    .overlay     { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex;
                   align-items: center; justify-content: center; z-index: 1000; overflow-y: auto; padding: 24px; }
    .dialog-card { width: min(640px, 95vw); padding: 24px; border-radius: 16px !important; }
    .form-grid   { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .full        { grid-column: 1 / -1; }
    .form-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; }
  `]
})
export class FormationsComponent implements OnInit {
  formations: any[]  = [];
  formateurs: any[]  = [];
  emplois: any[]     = [];
  selectedFormation: any = null;
  formateurCols = ['nom', 'type', 'specialite', 'contact', 'actions'];
  showForm = false;
  editFormation: any = null;
  saving = false;

  private dialog = inject(MatDialog);

  formGroup = this.fb.group({
    nom:             ['', Validators.required],
    type:            ['Master'],
    niveau:          ['M2'],
    dateDebut:       [null as Date | null],
    dateFin:         [null as Date | null],
    nbFormesHommes:  [0],
    nbFormesFemmes:  [0],
    montant:         [null as number | null],
    typeFinancement: [''],
    description:     ['']
  });

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private fb: FormBuilder,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getFormations().subscribe(f => this.formations = f);
    this.api.getFormateurs().subscribe(f => this.formateurs = f);
  }

  selectFormation(f: any): void {
    this.selectedFormation = f;
    this.api.getEmploisDuTemps(f.id).subscribe(e => this.emplois = e);
  }

  viewEmploi(f: any): void {
    this.selectFormation(f);
  }

  // ── Formation form ──

  openForm(f?: any): void {
    this.editFormation = f || null;
    this.saving = false;
    if (f) {
      this.formGroup.patchValue({
        ...f,
        dateDebut: f.dateDebut ? this.parseLocalDate(f.dateDebut) : null,
        dateFin:   f.dateFin   ? this.parseLocalDate(f.dateFin)   : null
      });
    } else {
      this.formGroup.reset({ type: 'Master', niveau: 'M2', nbFormesHommes: 0, nbFormesFemmes: 0 });
    }
    this.showForm = true;
  }

  saveFormation(): void {
    if (this.formGroup.invalid) return;
    this.saving = true;
    const val = this.formGroup.getRawValue();
    const payload = {
      ...val,
      dateDebut: this.toDateStr(val.dateDebut),
      dateFin:   this.toDateStr(val.dateFin)
    };
    const op = this.editFormation
      ? this.api.updateFormation(this.editFormation.id, payload)
      : this.api.createFormation(payload);
    op.subscribe({
      next: () => {
        this.snack.open('Formation enregistrée !', 'OK', { duration: 3000 });
        this.showForm = false;
        this.saving = false;
        this.load();
      },
      error: () => {
        this.saving = false;
        this.snack.open('Erreur lors de l\'enregistrement', 'OK', { duration: 3000 });
      }
    });
  }

  // ── Emploi du temps dialog ──

  openEmploiForm(): void {
    if (!this.selectedFormation) return;
    const ref = this.dialog.open(EmploiFormComponent, {
      data: { formation: this.selectedFormation, formateurs: this.formateurs },
      maxWidth: '95vw'
    });
    ref.afterClosed().subscribe(saved => {
      if (saved) this.selectFormation(this.selectedFormation);
    });
  }

  // ── Formateur dialog ──

  openFormateurForm(f?: any): void {
    const ref = this.dialog.open(FormateurFormComponent, {
      data: f || null,
      maxWidth: '95vw'
    });
    ref.afterClosed().subscribe(saved => {
      if (saved) this.api.getFormateurs().subscribe(list => this.formateurs = list);
    });
  }

  // ── Helpers ──

  private toDateStr(d: Date | null): string | null {
    if (!d) return null;
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0')
    ].join('-');
  }

  private parseLocalDate(s: string): Date {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  typeColor(type: string): 'primary' | 'accent' | 'warn' {
    const map: Record<string, 'primary' | 'accent' | 'warn'> = {
      COURS: 'primary', TD: 'primary', TP: 'accent', DEVOIR: 'accent', EXAMEN: 'warn'
    };
    return map[type] ?? 'primary';
  }
}
