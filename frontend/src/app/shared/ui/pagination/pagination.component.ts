import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [ButtonComponent],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  readonly page = input.required<number>();
  readonly pages = input.required<number>();
  readonly total = input.required<number>();
  readonly perPage = input.required<number>();

  readonly pageChange = output<number>();

  readonly from = computed(() => (this.page() - 1) * this.perPage() + 1);
  readonly to = computed(() => Math.min(this.total(), this.page() * this.perPage()));
  readonly pageNumbers = computed(() => Array.from({ length: this.pages() }, (_, i) => i + 1));
}
