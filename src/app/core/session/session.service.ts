import { computed, Injectable, signal } from '@angular/core';
import { DEFAULT_USER_BY_ROLE, DEMO_USERS } from '../demo-data/demo-users';
import { User, UserRole } from './user';

/** Active user. There is no login: role and user are switched from the header for live demos. */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly user = signal<User>(DEFAULT_USER_BY_ROLE.EMPLOYEE);

  readonly users: readonly User[] = DEMO_USERS;
  readonly currentUser = this.user.asReadonly();
  readonly isManager = computed(() => this.user().role === 'MANAGER');
  /** Users sharing the active user's role (e.g. the three employees). */
  readonly usersWithCurrentRole = computed(() =>
    DEMO_USERS.filter((user) => user.role === this.user().role),
  );

  switchRole(role: UserRole): void {
    this.user.set(DEFAULT_USER_BY_ROLE[role]);
  }

  switchUser(userId: string): void {
    const user = DEMO_USERS.find((candidate) => candidate.id === userId);
    if (user) {
      this.user.set(user);
    }
  }
}
