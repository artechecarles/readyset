import { User, UserRole } from '../session/user';

const LAIA: User = { id: 'user-1', name: 'Laia Puig', role: 'EMPLOYEE' };
const JORDI: User = { id: 'user-2', name: 'Jordi Vidal', role: 'EMPLOYEE' };
const NURIA: User = { id: 'user-3', name: 'Núria Ferrer', role: 'EMPLOYEE' };
const MARC: User = { id: 'user-4', name: 'Marc Soler', role: 'MANAGER' };

export const DEMO_USERS: readonly User[] = [LAIA, JORDI, NURIA, MARC];

/** User that becomes active when switching to each role from the header. */
export const DEFAULT_USER_BY_ROLE: Record<UserRole, User> = {
  EMPLOYEE: LAIA,
  MANAGER: MARC,
};
