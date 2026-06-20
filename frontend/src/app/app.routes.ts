import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    loadComponent: () => import('./layout/shell.component').then(m => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'etudiants',
        loadComponent: () => import('./pages/etudiants/etudiants.component').then(m => m.EtudiantsComponent)
      },
      {
        path: 'etudiants/:ine',
        loadComponent: () => import('./pages/etudiants/etudiant-detail.component').then(m => m.EtudiantDetailComponent)
      },
      {
        path: 'formations',
        loadComponent: () => import('./pages/formations/formations.component').then(m => m.FormationsComponent)
      },
      {
        path: 'communication',
        loadComponent: () => import('./pages/communication/communication.component').then(m => m.CommunicationComponent)
      },
      {
        path: 'administration',
        loadComponent: () => import('./pages/administration/administration.component').then(m => m.AdministrationComponent)
      },
      {
        path: 'insertion',
        loadComponent: () => import('./pages/insertion/insertion.component').then(m => m.InsertionComponent)
      }
    ]
  },
  { path: '**', redirectTo: '/dashboard' }
];
