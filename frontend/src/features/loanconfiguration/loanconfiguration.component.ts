import { ChangeDetectionStrategy, Component } from '@angular/core';

import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-loanconfiguration',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './loanconfiguration.component.html',
  styleUrl: './loanconfiguration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanconfigurationComponent {}
