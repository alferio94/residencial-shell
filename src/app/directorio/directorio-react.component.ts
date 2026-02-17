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
  selector: 'app-directorio-react',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="directorio-page" role="main">
      <div class="directorio-page__header">
        <span></span>
        <span class="directorio-page__framework-badge" aria-label="Framework del componente">
          <span class="directorio-page__dot"></span>
          React 19
        </span>
      </div>

      @if (loading()) {
        <div class="directorio-page__loading" role="status" aria-live="polite">
          <div class="directorio-page__spinner" aria-hidden="true"></div>
          <span>Cargando componente React...</span>
        </div>
      }

      @if (error()) {
        <div class="directorio-page__error" role="alert">
          <p>No se pudo cargar el componente React.</p>
          <p class="directorio-page__error-hint">
            Asegurate de que el MFE Directorio este corriendo en
            <code>http://localhost:4204</code>
          </p>
          <button class="directorio-page__retry-btn" (click)="loadReactComponent()">
            Reintentar
          </button>
        </div>
      }

      <!-- Container where React mounts — hidden while loading/error -->
      <div
        #reactContainer
        class="directorio-page__widget-wrapper"
        [class.directorio-page__widget-wrapper--hidden]="loading() || error()"
        aria-live="polite"
      ></div>
    </div>
  `,
  styles: [
    `
      .directorio-page {
        padding: 0;
      }

      .directorio-page__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 1.5rem;
        flex-wrap: wrap;
        gap: 0.75rem;
      }

      .directorio-page__title {
        font-family: var(--font-heading);
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--color-white);
        margin: 0;
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }

      .directorio-page__framework-badge {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.375rem 0.875rem;
        background: rgba(97, 218, 251, 0.1);
        border: 1px solid rgba(97, 218, 251, 0.3);
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 700;
        color: #61dafb;
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }

      .directorio-page__dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #61dafb;
        animation: pulse 2s infinite;
      }

      @keyframes pulse {
        0%,
        100% {
          opacity: 1;
          transform: scale(1);
        }
        50% {
          opacity: 0.5;
          transform: scale(0.85);
        }
      }

      .directorio-page__loading {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        color: var(--color-gray);
        font-size: 0.875rem;
        padding: 2rem 0;
      }

      .directorio-page__spinner {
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

      .directorio-page__error {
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

      .directorio-page__error-hint {
        color: var(--color-gray);
        font-size: 0.8rem;
      }

      .directorio-page__error-hint code {
        color: var(--color-success);
        background: rgba(0, 212, 170, 0.1);
        padding: 0.1rem 0.3rem;
        border-radius: 4px;
      }

      .directorio-page__retry-btn {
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

      .directorio-page__widget-wrapper {
        display: block;

        &--hidden {
          display: none;
        }
      }
    `,
  ],
})
export class DirectorioReactComponent implements AfterViewInit, OnDestroy {
  @ViewChild('reactContainer', { static: true })
  private containerRef!: ElementRef<HTMLDivElement>;

  readonly loading = signal(true);
  readonly error = signal(false);

  private readonly cdr = inject(ChangeDetectorRef);

  /**
   * Holds the unmount callback returned by the remote's mount(el) function.
   * Called in ngOnDestroy to cleanly unmount the React tree.
   */
  private unmount: (() => void) | null = null;

  ngAfterViewInit(): void {
    this.loadReactComponent();
  }

  async loadReactComponent(): Promise<void> {
    this.loading.set(true);
    this.error.set(false);

    // Tear down any previously mounted React tree before re-mounting
    this.unmount?.();
    this.unmount = null;
    this.containerRef.nativeElement.innerHTML = '';

    try {
      // Load the remote module via Native Federation.
      // The remote's './Component' entry (bootstrap.tsx) exports as default:
      //   mount(element: HTMLElement): () => void
      const remoteModule = await loadRemoteModule<{
        default: (element: HTMLElement) => () => void;
        mount?: (element: HTMLElement) => () => void;
      }>({
        remoteName: 'mfe-directorio',
        exposedModule: './Component',
      });

      // Prefer the default export (mount function); fall back to named export
      const mountFn = remoteModule.default ?? remoteModule.mount;

      if (typeof mountFn !== 'function') {
        throw new Error(
          `mfe-directorio: './Component' must export a default mount function. ` +
            `Got: ${typeof mountFn}`,
        );
      }

      // Mount the React app into the host element.
      // The mount function handles createRoot internally — no React dep needed here.
      this.unmount = mountFn(this.containerRef.nativeElement);

      this.loading.set(false);
      this.cdr.markForCheck();
    } catch (err) {
      console.error('[DirectorioReactComponent] Failed to load remote module:', err);
      this.loading.set(false);
      this.error.set(true);
      this.cdr.markForCheck();
    }
  }

  ngOnDestroy(): void {
    this.unmount?.();
    this.unmount = null;
  }
}
