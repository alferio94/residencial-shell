import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Wait for session restoration to complete before checking auth state
  if (!authService.sessionReady()) {
    await firstValueFrom(
      toObservable(authService.sessionReady).pipe(filter((ready) => ready))
    );
  }

  if (authService.isAuthenticated()) return true;
  return router.createUrlTree(['/login']);
};
