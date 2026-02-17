import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { UserRole } from '../core/models/user.model';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const user = authService.currentUser();

  if (!user) {
    return router.createUrlTree(['/login']);
  }

  const allowedRoles: UserRole[] = route.data['roles'] ?? [];

  if (allowedRoles.length === 0 || allowedRoles.includes(user.rol)) {
    return true;
  }

  return router.createUrlTree(['/']);
};
