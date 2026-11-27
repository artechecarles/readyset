import { IconName } from '../../shared/ui/icon/icon';

/** URL segments of the main sections (visible to the user, therefore in Catalan). */
export const AppPath = {
  resources: 'recursos',
  myBookings: 'les-meves-reserves',
  approvals: 'aprovacions',
} as const;

/** Metadata attached to each routed page through `data.page`. */
export interface PageMeta {
  readonly heading: string;
  readonly description: string;
}

export interface NavItem {
  readonly label: string;
  readonly path: string;
  readonly icon: IconName;
  /** Only visible to users with the manager role. */
  readonly managerOnly?: boolean;
  /** Shows the number of pending requests next to the label. */
  readonly showsPendingCount?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Recursos', path: `/${AppPath.resources}`, icon: 'grid' },
  { label: 'Les meves reserves', path: `/${AppPath.myBookings}`, icon: 'calendar-check' },
  {
    label: 'Aprovacions',
    path: `/${AppPath.approvals}`,
    icon: 'check-circle',
    managerOnly: true,
    showsPendingCount: true,
  },
];
