import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  readonly text: string;
  readonly tone: 'success' | 'error';
}

/** Short feedback messages ("Reserva cancel·lada"), shown by the Toast component in the layout. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly current = signal<ToastMessage | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;

  readonly message = this.current.asReadonly();

  show(text: string, tone: ToastMessage['tone'] = 'success'): void {
    clearTimeout(this.timer);
    this.current.set({ text, tone });
    this.timer = setTimeout(() => this.dismiss(), 4000);
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this.current.set(null);
  }
}
