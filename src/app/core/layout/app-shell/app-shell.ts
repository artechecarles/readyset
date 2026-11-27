import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Toast } from '../../../shared/ui/toast/toast';
import { PageMeta } from '../../navigation/navigation';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';

/**
 * Main application layout: sidebar + header + routed content area.
 * Reads the active page metadata (`data.page`) from the router to render the page heading.
 */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Header, Sidebar, Toast],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShell {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly navigationEnd$ = this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
  );

  protected readonly sidebarOpen = signal(false);

  protected readonly page = toSignal(this.navigationEnd$.pipe(map(() => this.resolvePageMeta())), {
    initialValue: this.resolvePageMeta(),
  });

  constructor() {
    // Close the mobile drawer after every navigation.
    this.navigationEnd$.pipe(takeUntilDestroyed()).subscribe(() => this.closeSidebar());
  }

  protected toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  protected closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  private resolvePageMeta(): PageMeta | null {
    let snapshot = this.route.snapshot;
    while (snapshot.firstChild) {
      snapshot = snapshot.firstChild;
    }
    return (snapshot.data['page'] as PageMeta | undefined) ?? null;
  }
}
