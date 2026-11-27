import { Routes } from '@angular/router';
import { AppShell } from './core/layout/app-shell/app-shell';
import { AppPath, PageMeta } from './core/navigation/navigation';

export const routes: Routes = [
  {
    path: '',
    component: AppShell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: AppPath.resources },
      {
        path: AppPath.resources,
        title: 'Recursos · ReadySet',
        data: {
          page: {
            heading: 'Recursos',
            description: 'Consulta les sales, equips i altres recursos disponibles per reservar.',
          } satisfies PageMeta,
        },
        loadComponent: () =>
          import('./features/resources/resources-page').then((m) => m.ResourcesPage),
      },
      {
        path: AppPath.myBookings,
        title: 'Les meves reserves · ReadySet',
        data: {
          page: {
            heading: 'Les meves reserves',
            description: 'Consulta l’estat de les teves reserves, cancel·la-les o transfereix-les.',
          } satisfies PageMeta,
        },
        loadComponent: () =>
          import('./features/my-bookings/my-bookings-page').then((m) => m.MyBookingsPage),
      },
      {
        path: AppPath.approvals,
        title: 'Aprovacions · ReadySet',
        data: {
          page: {
            heading: 'Aprovacions',
            description: 'Gestiona les sol·licituds de reserva pendents d’aprovació.',
          } satisfies PageMeta,
        },
        loadComponent: () =>
          import('./features/approvals/approvals-page').then((m) => m.ApprovalsPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
