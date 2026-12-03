import { Component, Input, Output, EventEmitter, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IconComponent } from '../../atomic/icon/icon.component';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss',
})
export class CardComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() icon: string = '';
  @Input() iconClassName: string = '';
  @Input() iconColor?: string;
  @Input() hoverable: boolean = false;
  @Input() loading: boolean = false;
  @Input() compact: boolean = false;
  @Input() expandable: boolean = false;
  @Input() expanded: boolean = true;
  @Input() className: string = '';
  @Input() headerClassName: string = '';
  @Input() bodyClassName: string = '';
  @Input() customCard?: boolean = false;

  // New: option to change wrapper tag (div by default, but semantic sections useful)
  // Angular doesn't easily support dynamic tags without complex structural directives or rendering manual Elements.
  // Sticking to div for now for simplicity, but using roles/attrs is possible.

  @Output() cardClick = new EventEmitter<Event>();
  @Output() expandedChange = new EventEmitter<boolean>();

  toggleExpand(event?: Event) {
    if (event) event.stopPropagation();
    if (this.expandable) {
      this.expanded = !this.expanded;
      this.expandedChange.emit(this.expanded);
    }
  }

  onCardClick(event: Event) {
    if (this.hoverable) {
      this.cardClick.emit(event);
    }
  }
}
