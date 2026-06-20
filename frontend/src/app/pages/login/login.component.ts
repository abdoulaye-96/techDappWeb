import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="login-page">

      <!-- ══ Panneau gauche — Branding ══ -->
      <div class="panel-left">
        <div class="ring r1"></div>
        <div class="ring r2"></div>
        <div class="ring r3"></div>

        <div class="brand-top">
          <div class="brand-badge">U</div>
          <div>
            <div class="brand-name">UCHK</div>
            <div class="brand-sub">Université Cheikh Hamidou Kane</div>
          </div>
        </div>

        <div class="brand-hero">
          <h2 class="hero-title">Votre portail<br><em>académique</em></h2>
          <p class="hero-desc">Gérez vos formations, suivez vos étudiants<br>et pilotez l'insertion professionnelle.</p>
        </div>

        <div class="features">
          <div class="feat">
            <span class="feat-n">01</span>
            <div>
              <strong>Gestion des étudiants</strong>
              <p>Dossiers, INE, diplômes et suivi académique</p>
            </div>
          </div>
          <div class="feat-divider"></div>
          <div class="feat">
            <span class="feat-n">02</span>
            <div>
              <strong>Formations & Emploi du temps</strong>
              <p>Calendrier, formateurs et séances de cours</p>
            </div>
          </div>
          <div class="feat-divider"></div>
          <div class="feat">
            <span class="feat-n">03</span>
            <div>
              <strong>Insertion professionnelle</strong>
              <p>Stages, partenaires et accompagnement</p>
            </div>
          </div>
        </div>

        <div class="panel-foot">Université Cheikh Hamidou Kane · Dakar, Sénégal</div>
      </div>

      <!-- ══ Panneau droit — Formulaire ══ -->
      <div class="panel-right">
        <div class="form-card">
          <div class="eyebrow">
            <div class="gold-bar"></div>
            <span>Portail de connexion</span>
          </div>

          <h1 class="form-title">Bienvenue</h1>
          <p class="form-sub">Connectez-vous à votre espace personnel</p>

          <form [formGroup]="form" (ngSubmit)="login()">
            <div class="field">
              <label>Adresse email</label>
              <div class="input-box" [class.focused]="emailFocus">
                <mat-icon>email</mat-icon>
                <input type="email" formControlName="email"
                       placeholder="vous@uchk.edu.sn"
                       (focus)="emailFocus=true" (blur)="emailFocus=false">
              </div>
            </div>

            <div class="field">
              <label>Mot de passe</label>
              <div class="input-box" [class.focused]="pwdFocus">
                <mat-icon>lock</mat-icon>
                <input [type]="hide ? 'password' : 'text'" formControlName="password"
                       placeholder="••••••••"
                       (focus)="pwdFocus=true" (blur)="pwdFocus=false">
                <button type="button" class="eye" (click)="hide=!hide">
                  <mat-icon>{{ hide ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
            </div>

            @if (error) {
              <div class="error-box">
                <mat-icon>error_outline</mat-icon>
                {{ error }}
              </div>
            }

            <button type="submit" class="submit-btn" [disabled]="loading || form.invalid">
              @if (loading) {
                <mat-spinner diameter="20" />
              } @else {
                Se connecter
              }
            </button>
          </form>

          <p class="form-foot">Pour obtenir vos accès, contactez l'administration</p>
        </div>
      </div>

    </div>
  `,
  styles: [`
    /* ── Variables ── */
    :host {
      --cream:     #FAF6F0;
      --blush:     #F2E8DE;
      --gold:      #C9A074;
      --gold-dk:   #8B6340;
      --dk1:       #1A0E08;
      --dk2:       #3A1F10;
      --dk3:       #5C3420;
      --txt:       #1A0E08;
      --txt-mid:   #7A6A5E;
    }

    /* ── Page ── */
    .login-page {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 58% 42%;
    }

    /* ══════════════════════════════════
       PANNEAU GAUCHE
    ══════════════════════════════════ */
    .panel-left {
      background: linear-gradient(150deg, var(--dk1) 0%, var(--dk2) 55%, var(--dk3) 100%);
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 52px 60px;
      color: white;
    }

    /* Anneaux décoratifs — évoque les cristaux de l'image */
    .ring {
      position: absolute;
      border-radius: 50%;
      border: 1px solid rgba(201, 160, 116, 0.2);
      pointer-events: none;
    }
    .r1 { width: 560px; height: 560px; top: -180px; right: -220px; }
    .r2 { width: 340px; height: 340px; top: -60px;  right: -50px;  border-color: rgba(201,160,116,0.12); }
    .r3 { width: 300px; height: 300px; bottom: -100px; left: -120px; }

    /* Logo */
    .brand-top { display: flex; align-items: center; gap: 14px; position: relative; z-index: 1; }
    .brand-badge {
      width: 50px; height: 50px;
      background: linear-gradient(135deg, var(--gold), #E8C99A);
      border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      font-size: 22px; font-weight: 800; color: white;
      box-shadow: 0 8px 20px rgba(201,160,116,0.45);
      flex-shrink: 0;
    }
    .brand-name { font-size: 20px; font-weight: 700; letter-spacing: 3px; }
    .brand-sub  { font-size: 10px; color: rgba(255,255,255,0.45); letter-spacing: 0.5px; margin-top: 2px; }

    /* Titre héros */
    .brand-hero { position: relative; z-index: 1; }
    .hero-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 48px; line-height: 1.15;
      font-weight: 700; color: white; margin: 0 0 16px;
    }
    .hero-title em { font-style: italic; color: var(--gold); }
    .hero-desc {
      font-size: 13px; line-height: 1.8;
      color: rgba(255,255,255,0.55); margin: 0;
    }

    /* Features 01 / 02 / 03 */
    .features { position: relative; z-index: 1; }
    .feat { display: flex; gap: 18px; align-items: flex-start; padding: 14px 0; }
    .feat-divider { height: 1px; background: linear-gradient(90deg, rgba(201,160,116,0.35), transparent); }
    .feat-n {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 30px; font-weight: 700; color: var(--gold);
      line-height: 1; min-width: 46px;
    }
    .feat strong { font-size: 13px; color: white; display: block; margin-bottom: 3px; }
    .feat p      { font-size: 11px; color: rgba(255,255,255,0.5); margin: 0; line-height: 1.55; }

    .panel-foot {
      font-size: 10px; color: rgba(255,255,255,0.3);
      letter-spacing: 1.5px; position: relative; z-index: 1;
    }

    /* ══════════════════════════════════
       PANNEAU DROIT
    ══════════════════════════════════ */
    .panel-right {
      background: var(--cream);
      display: flex; align-items: center; justify-content: center;
      padding: 40px 52px;
    }

    .form-card { width: 100%; max-width: 360px; }

    /* Eyebrow */
    .eyebrow { display: flex; align-items: center; gap: 10px; margin-bottom: 28px; }
    .gold-bar { width: 30px; height: 3px; background: var(--gold); border-radius: 2px; }
    .eyebrow span {
      font-size: 10px; letter-spacing: 2.5px;
      text-transform: uppercase; color: var(--gold-dk); font-weight: 600;
    }

    .form-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 38px; font-weight: 700;
      color: var(--txt); margin: 0 0 6px;
    }
    .form-sub { font-size: 13px; color: var(--txt-mid); margin: 0 0 36px; }

    /* Champs */
    .field { margin-bottom: 16px; }
    .field label {
      display: block; font-size: 10px; letter-spacing: 1.5px;
      text-transform: uppercase; color: var(--txt-mid);
      font-weight: 600; margin-bottom: 7px;
    }
    .input-box {
      display: flex; align-items: center;
      background: white;
      border: 1.5px solid #E8DED5;
      border-radius: 10px;
      padding: 0 14px;
      transition: border-color 0.25s, box-shadow 0.25s;
    }
    .input-box.focused {
      border-color: var(--gold);
      box-shadow: 0 0 0 3px rgba(201,160,116,0.12);
    }
    .input-box mat-icon {
      color: var(--gold); font-size: 17px; width: 17px; height: 17px;
      margin-right: 10px; flex-shrink: 0;
    }
    .input-box input {
      flex: 1; border: none; outline: none;
      background: transparent; height: 50px;
      font-size: 14px; color: var(--txt);
      font-family: 'Roboto', sans-serif;
    }
    .input-box input::placeholder { color: #C4B5A8; }
    .eye {
      background: none; border: none; cursor: pointer; padding: 0;
      display: flex; align-items: center; color: #C4B5A8;
      transition: color 0.2s;
    }
    .eye:hover { color: var(--gold); }
    .eye mat-icon { font-size: 18px; width: 18px; height: 18px; }

    /* Erreur */
    .error-box {
      display: flex; align-items: center; gap: 8px;
      background: #FFF0EE; color: #C62828;
      border-radius: 8px; padding: 10px 12px;
      font-size: 13px; margin-bottom: 4px;
    }
    .error-box mat-icon { font-size: 16px; width: 16px; height: 16px; }

    /* Bouton */
    .submit-btn {
      height: 52px; width: 100%;
      background: linear-gradient(135deg, var(--gold), var(--gold-dk));
      color: white; border: none; border-radius: 12px;
      font-size: 15px; font-weight: 600; letter-spacing: 0.5px;
      cursor: pointer; margin-top: 10px;
      transition: transform 0.2s, box-shadow 0.2s;
      display: flex; align-items: center; justify-content: center;
      font-family: 'Roboto', sans-serif;
    }
    .submit-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 10px 28px rgba(201,160,116,0.45);
    }
    .submit-btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }

    .form-foot { margin-top: 28px; text-align: center; color: var(--txt-mid); font-size: 12px; }

    /* ── Responsive ── */
    @media (max-width: 768px) {
      .login-page { grid-template-columns: 1fr; }
      .panel-left  { display: none; }
      .panel-right { padding: 40px 24px; }
    }
  `]
})
export class LoginComponent {
  form = this.fb.group({
    email:    ['admin@uchk.edu.sn', [Validators.required, Validators.email]],
    password: ['admin123', Validators.required]
  });
  hide    = true;
  loading = false;
  error   = '';
  emailFocus = false;
  pwdFocus   = false;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  login(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error   = '';
    const { email, password } = this.form.value;
    this.auth.login(email!, password!).subscribe({
      next:  () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Email ou mot de passe incorrect';
      }
    });
  }
}
