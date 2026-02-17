import {
  ChangeDetectionStrategy,
  Component,
  output,
} from '@angular/core';

/**
 * Mobile-only top bar with hamburger toggle and VH logo.
 * Hidden on desktop (>=769px) — the sidebar handles branding there.
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="navbar" role="banner" aria-label="Barra de navegación móvil">
      <button
        class="navbar__hamburger"
        (click)="menuToggled.emit()"
        aria-label="Abrir menú de navegación"
        aria-controls="sidebar"
        aria-haspopup="true"
      >
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
      </button>

      <a href="/" class="navbar__logo" aria-label="VH - Ir al inicio">
        <span class="logo-vh">VH</span>
      </a>
    </header>
  `,
  styles: [`
    .navbar {
      display: none;
      align-items: center;
      justify-content: space-between;
      height: 56px;
      padding: 0 1rem;
      background: var(--bg-page);
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      position: sticky;
      top: 0;
      z-index: 100;

      @media (max-width: 768px) {
        display: flex;
      }
    }

    .navbar__hamburger {
      display: flex;
      flex-direction: column;
      gap: 5px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 0.375rem;
      border-radius: 6px;
      transition: background 0.2s;

      &:hover {
        background: var(--bg-elevated);
      }
    }

    .hamburger-line {
      display: block;
      width: 22px;
      height: 2px;
      background: var(--color-white);
      border-radius: 2px;
    }

    .navbar__logo {
      text-decoration: none;
    }

    .logo-vh {
      font-family: var(--font-heading);
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--color-primary);
      letter-spacing: 0.04em;
    }
  `],
})
export class NavbarComponent {
  readonly menuToggled = output<void>();
}
