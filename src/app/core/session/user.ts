export type UserRole = 'EMPLOYEE' | 'MANAGER';

export interface User {
  readonly id: string;
  readonly name: string;
  readonly role: UserRole;
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  EMPLOYEE: 'Treballador',
  MANAGER: 'Responsable',
};
