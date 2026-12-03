import { ChangeDetectionStrategy, Component } from '@angular/core';

import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-schemeconfiguration',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './schemeconfiguration.component.html',
  styleUrl: './schemeconfiguration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchemeconfigurationComponent {}
