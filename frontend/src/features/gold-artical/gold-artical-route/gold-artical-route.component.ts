import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-gold-artical-route',
  standalone: true,
  imports: [RouterModule, RouterOutlet],
  templateUrl: './gold-artical-route.component.html',
  styleUrl: './gold-artical-route.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldArticalRouteComponent {}
