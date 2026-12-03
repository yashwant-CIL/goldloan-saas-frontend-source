import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-new-application',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './new-application.component.html',
  styleUrl: './new-application.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewApplicationComponent {}
