import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(c => c.LoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard-layout.component').then(c => c.DashboardLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'paciente',
        pathMatch: 'full'
      },
      {
        path: 'paciente',
        loadComponent: () => import('./features/patients/paciente-list/paciente-list.component').then(c => c.PacienteListComponent)
      },
      {
        path: 'paciente/new',
        loadComponent: () => import('./features/patients/paciente-form/paciente-form.component').then(c => c.PacienteFormComponent),
        canActivate: [authGuard],
        data: { roles: ['superadmin', 'admin'] }
      },
      {
        path: 'paciente/edit/:dni',
        loadComponent: () => import('./features/patients/paciente-form/paciente-form.component').then(c => c.PacienteFormComponent),
        canActivate: [authGuard],
        data: { roles: ['superadmin', 'admin', 'doctor'] }
      },
      {
        path: 'paciente/view/:dni',
        loadComponent: () => import('./features/patients/paciente-detail/paciente-detail.component').then(c => c.PacienteDetailComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/users/user-management.component').then(c => c.UserManagementComponent),
        canActivate: [authGuard],
        data: { roles: ['superadmin'] }
      },

      {
        path: 'profile',
        loadComponent: () => import('./features/profile/user-profile.component').then(c => c.UserProfileComponent),
        canActivate: [authGuard]
      },
      {
        path: 'notificaciones',
        loadComponent: () => import('./features/notificaciones/notificaciones-history.component').then(c => c.NotificacionesHistoryComponent),
        canActivate: [authGuard]
      }
    ]
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];