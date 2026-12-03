import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterModule, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-all-recovery-route',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './all-recovery-route.component.html',
  styleUrl: './all-recovery-route.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AllRecoveryRouteComponent {
  tabs: {
    label: string;
    route: string;
    accessId: string;
    icon?: string;
  }[] = [
    {
      label: 'All Cases',
      route: 'all-cases',
      accessId: 'all-cases',
    },
    {
      label: 'Pending Cases',
      route: 'pending-cases',
      accessId: 'pending-case',
    },
    {
      label: 'Assigned Cases',
      route: 'assigned-cases',
      accessId: 'assigned-cases',
    },
    {
      label: 'Escalated Cases',
      route: 'escalated-cases',
      accessId: 'escalated-cases',
    },
    {
      label: 'Closed Cases',
      route: 'closed-cases',
      accessId: 'closed-cases',
    },
  ];
}
