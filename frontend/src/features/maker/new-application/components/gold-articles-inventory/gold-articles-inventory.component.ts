import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface GoldArticle {
  id: number;
  name: string;
  pieces?: number;
  design: string;
  purityKarat: string | number; // e.g., '22K'
  grossWeight: string | number; // e.g., '15.50g'
  impurityWeight: string | number; // e.g., '0.50g'
  netWeight: string | number; // e.g., '15.00g'
  value: string | number; // e.g., '₹88,000'
  expanded: boolean;
  description?: string;
  valuerNotes?: string;
  images?: { label: string; src: string }[];
}

@Component({
  selector: 'app-gold-articles-inventory',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gold-articles-inventory.component.html',
  styleUrl: './gold-articles-inventory.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldArticlesInventoryComponent {
  articles = input.required<GoldArticle[]>();
  toggleDetailsEvent = output<number>();

  toggleDetails(index: number) {
    this.toggleDetailsEvent.emit(index);
  }
}
