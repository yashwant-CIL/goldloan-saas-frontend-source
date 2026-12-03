import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './icon.component.html',
})
export class IconComponent {
  /** The SVG path, usually from images.constants.ts */
  @Input({ required: true }) src!: string;

  /** A valid HEX color or generic CSS color (e.g. '#3B82F6' or 'red') */
  @Input() color?: string;

  /** Additional classes to apply to the icon (e.g. w-5 h-5) */
  @Input() className: string = 'w-5 h-5';
}
