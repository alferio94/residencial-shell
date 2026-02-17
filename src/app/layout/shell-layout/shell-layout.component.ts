import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MfeEventListenerDirective, MfeEventPayloadMap } from 'common';
import { NavbarComponent } from '../navbar/navbar.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-shell-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, SidebarComponent, MfeEventListenerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shell">
      <!-- Mobile-only top bar (hidden on desktop) -->
      <app-navbar (menuToggled)="sidebarOpen.set(!sidebarOpen())" />

      <div class="shell__body">
        <!-- Sidebar: fixed on desktop, drawer on mobile -->
        <app-sidebar
          [isOpen]="sidebarOpen()"
          (closed)="sidebarOpen.set(false)"
        />

        <!-- Main content area -->
        <main
          class="shell__main"
          id="main-content"
          tabindex="-1"
          aria-label="Contenido principal"
          mfeEventListener="pase:created"
          (mfeEvent)="onPaseCreated($event)"
        >
          <div mfeEventListener="pago:registered" (mfeEvent)="onPagoRegistered($event)"></div>
          <div mfeEventListener="gasto:created" (mfeEvent)="onGastoCreated($event)"></div>
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .shell {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: var(--bg-page);
    }

    .shell__body {
      display: flex;
      flex: 1;
      /* On mobile the shell body sits below the 56px navbar */
      height: calc(100vh - 56px);

      @media (min-width: 769px) {
        /* On desktop there's no top bar - full viewport height */
        height: 100vh;
      }
    }

    .shell__main {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      /* Desktop: generous padding matching VH mockup */
      padding: 40px 48px;
      background: var(--bg-page);
      outline: none;
      scrollbar-width: thin;
      scrollbar-color: var(--bg-elevated) transparent;

      @media (max-width: 1024px) {
        padding: 32px 32px;
      }

      @media (max-width: 768px) {
        padding: 1.25rem 1rem;
      }

      &::-webkit-scrollbar {
        width: 6px;
      }

      &::-webkit-scrollbar-track {
        background: transparent;
      }

      &::-webkit-scrollbar-thumb {
        background: var(--bg-elevated);
        border-radius: 3px;
      }
    }
  `],
})
export class ShellLayoutComponent {
  readonly sidebarOpen = signal(false);

  onPaseCreated(payload: MfeEventPayloadMap['pase:created']): void {
    console.log('[Shell] Pase created:', payload);
  }

  onPagoRegistered(payload: MfeEventPayloadMap['pago:registered']): void {
    console.log('[Shell] Pago registered:', payload);
  }

  onGastoCreated(payload: MfeEventPayloadMap['gasto:created']): void {
    console.log('[Shell] Gasto created:', payload);
  }
}
