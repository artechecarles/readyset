import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Icon } from '../icon/icon';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  imports: [Icon],
  template: `
    <div class="region" role="status" aria-live="polite">
      @if (toast.message(); as message) {
        <div class="toast" [class.toast--error]="message.tone === 'error'">
          <app-icon [name]="message.tone === 'error' ? 'close' : 'check-circle'" [size]="18" />
          <p>{{ message.text }}</p>
          <button type="button" aria-label="Tanca el missatge" (click)="toast.dismiss()">
            <app-icon name="close" [size]="14" />
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .region {
      position: fixed;
      right: var(--space-5);
      bottom: var(--space-5);
      z-index: 60;
    }

    .toast {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      max-width: min(420px, calc(100vw - 2rem));
      padding: var(--space-3) var(--space-4);
      color: var(--color-success);
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-left: 3px solid currentColor;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-md);
      animation: toast-in 200ms ease;
    }

    .toast--error {
      color: var(--color-danger);
    }

    p {
      flex: 1;
      color: var(--color-text);
    }

    button {
      display: grid;
      padding: var(--space-1);
      color: var(--color-text-subtle);
      background: none;
      border: 0;
      cursor: pointer;
    }

    @keyframes toast-in {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
    }

    @media (max-width: 600px) {
      .region {
        right: var(--space-4);
        bottom: var(--space-4);
        left: var(--space-4);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Toast {
  protected readonly toast = inject(ToastService);
}
