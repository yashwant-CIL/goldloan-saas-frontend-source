import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="className || 'bg-white border border-slate-200 rounded-xl p-5 shadow-sm'">
      <ng-content />
    </div>
  `,
})
export class CardComponent {
  @Input() className = '';
}

