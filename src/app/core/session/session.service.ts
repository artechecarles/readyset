import { computed, Injectable, signal } from '@angular/core';
import { User, UserRole } from './user';

/** Demo users: one per role. There is no login; the active user is switched from the header. */
const DEMO_USERS: Record<UserRole, User> = {
  worker: { id: 'user-worker', name: 'Laia Puig', role: 'worker' },
  manager: { id: 'user-manager', name: 'Marc Soler', role: 'manager' },
};

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly user = signal<User>(DEMO_USERS.worker);

  readonly currentUser = this.user.asReadonly();
  readonly isManager = computed(() => this.user().role === 'manager');

  switchRole(role: UserRole): void {
    this.user.set(DEMO_USERS[role]);
  }
}
