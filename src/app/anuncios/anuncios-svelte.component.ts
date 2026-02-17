import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { loadRemoteModule } from '@softarc/native-federation-runtime';

@Component({
  selector: 'app-anuncios-svelte',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="anuncios-page" role="main">
      @if (loading()) {
        <div class="anuncios-page__loading" role="status" aria-live="polite">
          <div class="anuncios-page__spinner" aria-hidden="true"></div>
          <span>Cargando componente Svelte...</span>
        </div>
      }

      @if (error()) {
        <div class="anuncios-page__error" role="alert">
          <p>No se pudo cargar el componente Svelte.</p>
          <p class="anuncios-page__error-hint">
            Asegurate de que el MFE Svelte PoC esté corriendo en
            <code>http://localhost:4205</code>
          </p>
          <button class="anuncios-page__retry-btn" (click)="loadSvelteComponent()">
            Reintentar
          </button>
        </div>
      }

      <!-- Container where Svelte mounts — hidden while loading/error -->
      <div
        #svelteContainer
        class="anuncios-page__widget-wrapper"
        [class.anuncios-page__widget-wrapper--hidden]="loading() || error()"
        aria-live="polite"
      ></div>
    </div>
  `,
  styles: [
    `
      .anuncios-page {
        padding: 0;
      }

      .anuncios-page__loading {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        color: var(--color-gray);
        font-size: 0.875rem;
        padding: 2rem 0;
      }

      .anuncios-page__spinner {
        width: 20px;
        height: 20px;
        border: 2px solid var(--bg-elevated);
        border-top-color: var(--color-primary);
        border-radius: 50%;
        animation: spin 0.7s linear infinite;
        flex-shrink: 0;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      .anuncios-page__error {
        padding: 1.5rem;
        background: rgba(239, 68, 68, 0.08);
        border: 1px solid rgba(239, 68, 68, 0.25);
        border-radius: var(--radius);
        color: #f87171;
        font-size: 0.875rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .anuncios-page__error-hint {
        color: var(--color-gray);
        font-size: 0.8rem;
      }

      .anuncios-page__error-hint code {
        color: var(--color-success);
        background: rgba(0, 212, 170, 0.1);
        padding: 0.1rem 0.3rem;
        border-radius: 4px;
      }

      .anuncios-page__retry-btn {
        align-self: flex-start;
        margin-top: 0.5rem;
        padding: 0.5rem 1rem;
        background: none;
        border: 1px solid rgba(239, 68, 68, 0.4);
        border-radius: 8px;
        color: #f87171;
        font-family: var(--font-body);
        font-size: 0.8125rem;
        cursor: pointer;
        transition: background 0.2s;

        &:hover {
          background: rgba(239, 68, 68, 0.12);
        }
      }

      .anuncios-page__widget-wrapper {
        width: 100%;
        display: block;

        &--hidden {
          display: none;
        }
      }
    `,
  ],
})
export class AnunciosSvelteComponent implements AfterViewInit, OnDestroy {
  @ViewChild('svelteContainer', { static: true })
  private containerRef!: ElementRef<HTMLDivElement>;

  readonly loading = signal(true);
  readonly error = signal(false);

  private readonly cdr = inject(ChangeDetectorRef);

  /**
   * Holds the cleanup / destroy callback returned by the Svelte mount
   * function so we can tear down the component tree on destroy.
   */
  private destroy: (() => void) | null = null;

  ngAfterViewInit(): void {
    this.loadSvelteComponent();
  }

  async loadSvelteComponent(): Promise<void> {
    this.loading.set(true);
    this.error.set(false);

    // Tear down any previous mount before retrying
    this.destroy?.();
    this.destroy = null;
    this.containerRef.nativeElement.innerHTML = '';

    try {
      const remoteModule = await loadRemoteModule<{ default: unknown }>({
        remoteName: 'mfe-svelte',
        exposedModule: './Component',
      });

      const mountFn = remoteModule.default;

      if (typeof mountFn !== 'function') {
        throw new Error(
          `mfe-svelte: './Component' does not export a default mount function. Got: ${typeof mountFn}`,
        );
      }

      // Svelte 5 mount functions accept (target: HTMLElement, options?) and
      // return a component instance with an optional $destroy() method, or
      // some remotes expose a plain function returning a cleanup callback.
      const instance = (mountFn as (el: HTMLElement) => unknown)(this.containerRef.nativeElement);

      // Handle both Svelte 4 component instances ($destroy) and plain cleanup fns
      if (instance && typeof (instance as { $destroy?: () => void }).$destroy === 'function') {
        this.destroy = () => (instance as { $destroy: () => void }).$destroy();
      } else if (typeof instance === 'function') {
        this.destroy = instance as () => void;
      }

      this.loading.set(false);
      this.cdr.markForCheck();
    } catch (err) {
      console.error('[AnunciosSvelteComponent] Failed to load remote module:', err);
      this.loading.set(false);
      this.error.set(true);
      this.cdr.markForCheck();
    }
  }

  ngOnDestroy(): void {
    this.destroy?.();
    this.destroy = null;
  }
}
