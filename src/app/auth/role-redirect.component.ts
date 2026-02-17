import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { UserRole } from '../core/models/user.model';

const ROLE_ROUTES: Record<UserRole, string> = {
  comite: '/gastos',
  habitante: '/pases',
  vigilante: '/pases/escanear',
};

@Component({
  selector: 'app-role-redirect',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ``,
})
export class RoleRedirectComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      const destination = ROLE_ROUTES[user.rol] ?? '/pases';
      this.router.navigate([destination], { replaceUrl: true });
    } else {
      this.router.navigate(['/login'], { replaceUrl: true });
    }
  }
}
