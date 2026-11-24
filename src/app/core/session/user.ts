export type UserRole = 'worker' | 'manager';

export interface User {
  readonly id: string;
  readonly name: string;
  readonly role: UserRole;
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  worker: 'Treballador',
  manager: 'Responsable',
};
