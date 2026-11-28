import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { map } from 'rxjs';
import { NAV_ITEMS } from '../../navigation/navigation';
import { BookingService } from '../../services/booking.service';
import { SessionService } from '../../session/session.service';
import { USER_ROLE_LABELS } from '../../session/user';
import { Icon } from '../../../shared/ui/icon/icon';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, Icon],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-open]': 'open()',
  },
})
export class Sidebar {
  readonly open = input(false);
  readonly closeRequested = output<void>();

  private readonly session = inject(SessionService);
  private readonly bookingService = inject(BookingService);

  protected readonly pendingCount = toSignal(
    this.bookingService.getReviewableRequests().pipe(map((bookings) => bookings.length)),
    { initialValue: 0 },
  );
  protected readonly user = this.session.currentUser;
  protected readonly roleLabels = USER_ROLE_LABELS;
  protected readonly navItems = computed(() =>
    NAV_ITEMS.filter((item) => !item.managerOnly || this.session.isManager()),
  );
  protected readonly initials = computed(() =>
    this.user()
      .name.split(' ')
      .map((word) => word.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  );
}
