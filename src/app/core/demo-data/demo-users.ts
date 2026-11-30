import { User, UserRole } from '../session/user';

const WORKER_1: User = { id: 'user-1', name: 'Treballador 1', role: 'EMPLOYEE' };
const WORKER_2: User = { id: 'user-2', name: 'Treballador 2', role: 'EMPLOYEE' };
const WORKER_3: User = { id: 'user-3', name: 'Treballador 3', role: 'EMPLOYEE' };
const MANAGER: User = { id: 'user-4', name: 'Responsable 1', role: 'MANAGER' };

export const DEMO_USERS: readonly User[] = [WORKER_1, WORKER_2, WORKER_3, MANAGER];

/** User that becomes active when switching to each role from the header. */
export const DEFAULT_USER_BY_ROLE: Record<UserRole, User> = {
  EMPLOYEE: WORKER_1,
  MANAGER,
};
