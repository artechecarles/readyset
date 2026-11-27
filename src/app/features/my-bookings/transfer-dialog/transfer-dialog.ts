import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { User, USER_ROLE_LABELS } from '../../../core/session/user';
import { Icon } from '../../../shared/ui/icon/icon';

/**
 * Small modal to transfer a booking: pick a user, then confirm.
 * It only collects the choice; BookingService validates and performs the transfer.
 */
@Component({
  selector: 'app-transfer-dialog',
  imports: [Icon],
  templateUrl: './transfer-dialog.html',
  styleUrl: './transfer-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closed.emit()',
  },
})
export class TransferDialog {
  readonly resourceName = input.required<string>();
  readonly when = input.required<string>();
  /** Possible recipients (every user except the current owner). */
  readonly users = input.required<readonly User[]>();
  readonly busy = input(false);

  readonly confirmed = output<string>();
  readonly closed = output<void>();

  protected readonly roleLabels = USER_ROLE_LABELS;
  protected readonly selectedUserId = signal('');
  protected readonly step = signal<'select' | 'confirm'>('select');
  protected readonly selectedUser = computed(() =>
    this.users().find((user) => user.id === this.selectedUserId()),
  );
}
