import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { MENU_BY_ROLE, MenuItem } from '../../core/models/user.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Desktop sidebar (always visible) / Mobile drawer (toggled) -->
    <aside
      id="sidebar"
      class="sidebar"
      [class.sidebar--open]="isOpen()"
      role="navigation"
      aria-label="Menú principal"
    >
      <!-- Logo section -->
      <div class="sidebar__logo">
        <a href="/" class="logo-link" aria-label="Ir al inicio">
          <span class="logo-vh">VH</span>
        </a>
        <span class="logo-sub">// villa_habitacional</span>
      </div>

      <!-- Navigation menu -->
      <nav class="sidebar__nav">
        <ul class="sidebar__menu" role="list">
          @for (item of menuItems(); track item.route) {
            <li class="sidebar__item">
              <a
                [routerLink]="item.route"
                routerLinkActive="sidebar__link--active"
                class="sidebar__link"
                [attr.aria-current]="isActiveRoute(item.route) ? 'page' : null"
                (click)="closed.emit()"
              >
                <span class="sidebar__icon" aria-hidden="true">
                  @switch (item.icon) {
                    @case ('ticket') {
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>
                    }
                    @case ('wallet') {
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/></svg>
                    }
                    @case ('scan') {
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/></svg>
                    }
                    @case ('layout-dashboard') {
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                    }
                    @case ('credit-card') {
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
                    }
                    @case ('receipt') {
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 2 3 6 3 20 21 20 21 6 18 2 6 2"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M12 2v4"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="15" y2="16"/></svg>
                    }
                    @case ('users') {
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    }
                    @case ('megaphone') {
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l19-9-9 19-2-8-8-2z"/></svg>
                    }
                    @default {
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>
                    }
                  }
                </span>
                <span class="sidebar__label">{{ item.label }}</span>
              </a>
            </li>
          }
        </ul>
      </nav>

      <!-- Footer: user info + logout -->
      <div class="sidebar__footer">
        @if (user()) {
          <div class="sidebar__user">
            <div class="sidebar__user-info">
              <span class="sidebar__user-name">{{ user()!.nombre }} {{ user()!.apellido }}</span>
              <span
                class="sidebar__user-role"
                [class]="'sidebar__user-role--' + user()!.rol"
                aria-label="Rol: {{ user()!.rol }}"
              >
                {{ user()!.rol }}
              </span>
            </div>
            <button
              class="sidebar__logout"
              (click)="onLogout()"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          </div>
        }
      </div>
    </aside>

    <!-- Mobile backdrop -->
    @if (isOpen()) {
      <div
        class="sidebar__backdrop"
        (click)="closed.emit()"
        aria-hidden="true"
      ></div>
    }
  `,
  styles: [`
    .sidebar {
      width: 220px;
      height: 100vh;
      background: var(--bg-page);
      border-right: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      padding: 24px 0;
      transition: transform 0.3s ease;

      @media (max-width: 768px) {
        position: fixed;
        top: 0;
        left: 0;
        z-index: 200;
        transform: translateX(-100%);

        &--open {
          transform: translateX(0);
        }
      }
    }

    /* Logo section */
    .sidebar__logo {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 0 24px 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      margin-bottom: 8px;
    }

    .logo-link {
      text-decoration: none;
    }

    .logo-vh {
      font-family: var(--font-heading);
      font-size: 2rem;
      font-weight: 700;
      color: var(--color-primary);
      letter-spacing: 0.04em;
      line-height: 1;
    }

    .logo-sub {
      font-family: var(--font-body);
      font-size: 0.6875rem;
      color: var(--color-gray);
      letter-spacing: 0.04em;
    }

    /* Navigation */
    .sidebar__nav {
      flex: 1;
      overflow-y: auto;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    .sidebar__menu {
      list-style: none;
      padding: 8px 12px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .sidebar__item {
      width: 100%;
    }

    .sidebar__link {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 8px;
      color: var(--color-gray);
      text-decoration: none;
      font-family: var(--font-body);
      font-size: 0.8125rem;
      font-weight: 400;
      transition: color 0.2s, background 0.2s;
      border-left: 2px solid transparent;

      &:hover {
        color: var(--color-white);
        background: rgba(255, 255, 255, 0.04);
      }

      &--active {
        color: var(--color-white) !important;
        background: rgba(255, 107, 53, 0.1) !important;
        border-left-color: var(--color-primary) !important;
      }
    }

    .sidebar__icon {
      display: flex;
      align-items: center;
      flex-shrink: 0;
    }

    .sidebar__label {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Footer: user + logout */
    .sidebar__footer {
      padding: 16px 12px 0;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      margin-top: 8px;
    }

    .sidebar__user {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 12px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.03);
    }

    .sidebar__user-info {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }

    .sidebar__user-name {
      font-family: var(--font-body);
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--color-white);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .sidebar__user-role {
      font-family: var(--font-body);
      font-size: 0.625rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 2px 6px;
      border-radius: 20px;
      width: fit-content;

      &--habitante {
        background: rgba(0, 212, 170, 0.15);
        color: var(--color-success);
        border: 1px solid rgba(0, 212, 170, 0.3);
      }

      &--vigilante {
        background: rgba(255, 107, 53, 0.15);
        color: var(--color-primary);
        border: 1px solid rgba(255, 107, 53, 0.3);
      }

      &--comite {
        background: rgba(139, 92, 246, 0.15);
        color: #a78bfa;
        border: 1px solid rgba(139, 92, 246, 0.3);
      }
    }

    .sidebar__logout {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 30px;
      height: 30px;
      background: none;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 6px;
      color: var(--color-gray);
      cursor: pointer;
      transition: color 0.2s, border-color 0.2s, background 0.2s;

      &:hover {
        color: #ef4444;
        border-color: rgba(239, 68, 68, 0.4);
        background: rgba(239, 68, 68, 0.08);
      }
    }

    /* Mobile backdrop */
    .sidebar__backdrop {
      display: none;

      @media (max-width: 768px) {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 199;
        backdrop-filter: blur(2px);
      }
    }
  `],
})
export class SidebarComponent {
  private readonly authService = inject(AuthService);

  readonly isOpen = input(false);
  readonly closed = output<void>();

  readonly user = this.authService.currentUser;

  readonly menuItems = computed<MenuItem[]>(() => {
    const user = this.authService.currentUser();
    if (!user) return [];
    return MENU_BY_ROLE[user.rol] ?? [];
  });

  isActiveRoute(route: string): boolean {
    return typeof window !== 'undefined' && window.location.pathname.startsWith(route);
  }

  onLogout(): void {
    this.authService.logout();
  }
}
