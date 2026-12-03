import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface InfoItem {
  text: string;
  link?: {
    label: string;
    url: string;
    target?: '_blank' | '_self';
  };
  suffix?: string;
}

type InfoVariant = 'info' | 'warning' | 'success' | 'error';

@Component({
  selector: 'app-info-box',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './info-box.component.html',
  styleUrl: './info-box.component.css',
})
export class InfoBoxComponent {
  @Input() title = '';
  @Input() titleClasses?: string;
  @Input() icon = '';
  @Input() items: InfoItem[] = [];
  @Input() variant?: InfoVariant;
  @Input() containerClass = ' border rounded-md ';
  @Input() listClass? = 'text-slate-500';
  variantClasses: Record<InfoVariant, string> = {
    info: 'border-blue-200 bg-blue-50 text-blue-900',
    warning: 'border-yellow-200 bg-yellow-50 text-yellow-900',
    success: 'border-green-200 bg-green-50 text-green-900',
    error: 'border-red-200 bg-red-50 text-red-900',
  };

  get appliedClasses(): string {
    return this.variant
      ? `${this.variantClasses[this.variant]} ${this.containerClass}`
      : this.containerClass;
  }
}
