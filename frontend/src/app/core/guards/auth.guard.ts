import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Check if authenticated
  const user = authService.currentUser();
  if (!user) {
    // Redirect to login
    return router.createUrlTree(['/login']);
  }

  // Check route role restrictions
  const requiredRoles = route.data['roles'] as Array<'superadmin' | 'admin' | 'doctor'> | undefined;
  if (requiredRoles && !requiredRoles.includes(user.rol)) {
    // User role is not allowed on this route. Redirect to patient directory by default.
    return router.createUrlTree(['/dashboard/paciente']);
  }

  return true;
};

export const guestGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // If authenticated, redirect to dashboard instead of showing login
  if (authService.currentUser()) {
    return router.createUrlTree(['/dashboard/paciente']);
  }

  return true;
};
