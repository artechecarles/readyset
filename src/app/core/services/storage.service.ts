import { Injectable } from '@angular/core';

/** Single access point to localStorage. Values are stored as JSON under a `readyset.` prefix. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly prefix = 'readyset.';

  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null; // Storage unavailable or corrupted value: behave as empty.
    }
  }

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable (e.g. private mode): data stays in memory only.
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(this.prefix + key);
    } catch {
      // Nothing to do.
    }
  }
}
