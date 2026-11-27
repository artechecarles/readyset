import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { SessionService } from '../../session/session.service';
import { USER_ROLE_LABELS, UserRole } from '../../session/user';
import { Icon } from '../../../shared/ui/icon/icon';
import { DemoControls } from '../demo-controls/demo-controls';

@Component({
  selector: 'app-header',
  imports: [Icon, DemoControls],
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  readonly pageTitle = input<string | null>(null);
  readonly menuToggled = output<void>();

  protected readonly session = inject(SessionService);
  protected readonly roles: readonly UserRole[] = ['EMPLOYEE', 'MANAGER'];
  protected readonly roleLabels = USER_ROLE_LABELS;
}
