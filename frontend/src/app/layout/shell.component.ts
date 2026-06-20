import { Component, ViewChild, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles: string[];
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatSidenavModule, MatListModule,
    MatIconModule, MatButtonModule, MatBadgeModule, MatTooltipModule
  ],
  template: `
    <mat-sidenav-container class="shell-container">

      <!-- Sidenav -->
      <mat-sidenav #sidenav
        [mode]="isMobile ? 'over' : 'side'"
        [opened]="!isMobile"
        class="sidenav">

        <!-- Logo -->
        <div class="logo-area">
          <mat-icon class="logo-icon">school</mat-icon>
          <div class="logo-text">
            <span class="university-name">UCHK</span>
            <span class="university-sub">Ex UVS</span>
          </div>
          @if (isMobile) {
            <button mat-icon-button class="close-btn" (click)="sidenav.close()">
              <mat-icon>close</mat-icon>
            </button>
          }
        </div>

        <!-- Navigation -->
        <mat-nav-list>
          @for (item of visibleNav; track item.route) {
            <a mat-list-item
               [routerLink]="item.route"
               routerLinkActive="active-link"
               [matTooltip]="item.label"
               matTooltipPosition="right"
               (click)="isMobile && sidenav.close()">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>

        <!-- User info -->
        <div class="user-area">
          <mat-icon class="user-avatar">account_circle</mat-icon>
          <div class="user-info">
            <span class="user-email">{{ auth.currentUser?.email }}</span>
            <span class="user-role badge-role">{{ auth.role }}</span>
          </div>
          <button mat-icon-button (click)="auth.logout()" matTooltip="Déconnexion">
            <mat-icon>logout</mat-icon>
          </button>
        </div>
      </mat-sidenav>

      <!-- Main content -->
      <mat-sidenav-content class="main-content">

        <!-- Topbar -->
        <mat-toolbar color="primary" class="topbar">
          @if (isMobile) {
            <button mat-icon-button (click)="sidenav.toggle()">
              <mat-icon>menu</mat-icon>
            </button>
          }
          <mat-icon class="topbar-logo">school</mat-icon>
          <span class="topbar-title">Université Cheikh Hamidou Kane</span>
          <span class="spacer"></span>
          <span class="topbar-role">{{ auth.role }}</span>
          <button mat-icon-button matTooltip="Notifications">
            <mat-icon [matBadge]="unreadCount > 0 ? unreadCount : null" matBadgeColor="warn">
              notifications
            </mat-icon>
          </button>
        </mat-toolbar>

        <!-- Page content -->
        <div class="page-content">
          <router-outlet />
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .shell-container { height: 100vh; }

    /* ── Sidenav ── */
    .sidenav {
      width: 240px;
      background: linear-gradient(180deg, #1A0E08 0%, #2E1508 60%, #3D1F0E 100%);
      color: white;
      display: flex;
      flex-direction: column;
      border-right: none;
    }

    .logo-area {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 20px 16px 16px;
      border-bottom: 1px solid rgba(201,160,116,0.2);
      flex-shrink: 0;
    }
    .logo-icon { font-size: 34px; width: 34px; height: 34px; color: #C9A074; flex-shrink: 0; }
    .logo-text { flex: 1; }
    .university-name { font-size: 17px; font-weight: 700; display: block; letter-spacing: 1px; }
    .university-sub  { font-size: 10px; opacity: 0.5; letter-spacing: 0.5px; }
    .close-btn { color: rgba(255,255,255,0.7) !important; }

    mat-nav-list { flex: 1; overflow-y: auto; padding: 8px 0; }
    mat-nav-list a {
      color: #ffffff !important;
      border-radius: 0 28px 28px 0 !important;
      margin-right: 12px;
      margin-bottom: 2px;
    }
    mat-nav-list a:hover { background: rgba(201,160,116,0.12) !important; color: #ffffff !important; }
    .active-link {
      background: rgba(201,160,116,0.22) !important;
      color: #ffffff !important;
      font-weight: 600;
    }
    .active-link mat-icon { color: #C9A074 !important; }
    mat-icon[matListItemIcon] { color: #ffffff !important; }

    .user-area {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 14px;
      border-top: 1px solid rgba(201,160,116,0.2);
      flex-shrink: 0;
    }
    .user-avatar { color: #C9A074; font-size: 32px; width: 32px; height: 32px; }
    .user-info { flex: 1; overflow: hidden; }
    .user-email {
      font-size: 11px; display: block;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      color: rgba(255,255,255,0.8);
    }
    .badge-role {
      font-size: 10px; color: #C9A074; display: block;
      text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.85;
    }
    .user-area button { color: rgba(255,255,255,0.5) !important; }

    /* ── Topbar ── */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }
    .topbar-logo { margin-right: 8px; font-size: 22px; width: 22px; height: 22px; }
    .topbar-title {
      font-size: 15px;
      font-weight: 500;
      letter-spacing: 0.3px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .spacer { flex: 1; }
    .topbar-role {
      font-size: 11px;
      background: rgba(255,255,255,0.15);
      padding: 2px 10px;
      border-radius: 12px;
      margin-right: 8px;
      letter-spacing: 0.5px;
      white-space: nowrap;
    }

    /* ── Page content ── */
    .main-content { display: flex; flex-direction: column; background: #f5f5f5; }
    .page-content  { padding: 24px; flex: 1; min-height: 0; overflow-y: auto; }

    /* ── Responsive ── */
    @media (max-width: 768px) {
      .topbar-title { font-size: 13px; }
      .topbar-role  { display: none; }
      .page-content { padding: 16px 12px; }
    }
  `]
})
export class ShellComponent implements OnInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;
  isMobile = false;
  unreadCount = 0;

  navItems: NavItem[] = [
    { label: 'Tableau de bord',   icon: 'dashboard',            route: '/dashboard',      roles: ['ADMIN','ADMINISTRATIF','ENSEIGNANT','APPUI_INSERTION','ETUDIANT'] },
    { label: 'Étudiants',         icon: 'people',               route: '/etudiants',      roles: ['ADMIN','ADMINISTRATIF','ENSEIGNANT','APPUI_INSERTION'] },
    { label: 'Formations',        icon: 'menu_book',            route: '/formations',     roles: ['ADMIN','ADMINISTRATIF','ENSEIGNANT','ETUDIANT'] },
    { label: 'Communication',     icon: 'forum',                route: '/communication',  roles: ['ADMIN','ADMINISTRATIF','ENSEIGNANT','ETUDIANT'] },
    { label: 'Administration',    icon: 'admin_panel_settings', route: '/administration', roles: ['ADMIN','ADMINISTRATIF'] },
    { label: 'Insertion Pro.',    icon: 'work',                 route: '/insertion',      roles: ['ADMIN','APPUI_INSERTION','ETUDIANT'] },
  ];

  constructor(public auth: AuthService, private bp: BreakpointObserver) {}

  ngOnInit(): void {
    this.bp.observe([Breakpoints.Handset, '(max-width: 768px)']).subscribe(state => {
      this.isMobile = state.matches;
    });
  }

  get visibleNav(): NavItem[] {
    return this.navItems.filter(n => n.roles.includes(this.auth.role));
  }
}
