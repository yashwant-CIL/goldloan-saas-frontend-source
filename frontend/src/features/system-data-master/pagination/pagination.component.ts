import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { buildPageWindow } from './pagination.utils';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pagination.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  totalItems = input<number>(0);
  pageSize = input<number>(10);
  currentPage = input<number>(1);
  pageSizeOptions = input<number[] | null>(null);
  showPageSizeOptions = input<boolean>(false);
  visiblePageCount = input<number>(5);
  loading = input<boolean>(false);

  pageChange = output<number>();
  pageSizeChange = output<number>();

  effectivePageSize = computed(() => (this.pageSize() > 0 ? this.pageSize() : 10));

  pageSizeSelectOptions = computed(() => {
    const options = this.pageSizeOptions();
    const base = options?.length ? options : [10, 25, 50];
    return Array.from(new Set([this.effectivePageSize(), ...base])).sort((a, b) => a - b);
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.totalItems() / this.effectivePageSize())));

  safeCurrentPage = computed(() => Math.min(Math.max(1, this.currentPage()), this.totalPages()));

  pageStart = computed(() =>
    this.totalItems() === 0 ? 0 : (this.safeCurrentPage() - 1) * this.effectivePageSize() + 1,
  );

  pageEnd = computed(() =>
    Math.min(this.safeCurrentPage() * this.effectivePageSize(), this.totalItems()),
  );

  pageNumbers = computed((): number[] =>
    buildPageWindow({
      currentPage: this.safeCurrentPage(),
      totalPages: this.totalPages(),
      visibleCount: this.visiblePageCount(),
    }),
  );

  isPrevDisabled = computed(() => this.loading() || this.safeCurrentPage() === 1);
  isNextDisabled = computed(() => this.loading() || this.safeCurrentPage() === this.totalPages());

  onGoToPage(page: number): void {
    if (this.loading() || page === this.safeCurrentPage()) return;
    this.pageChange.emit(page);
  }

  onPrev(): void {
    if (this.isPrevDisabled()) return;
    this.pageChange.emit(this.safeCurrentPage() - 1);
  }

  onNext(): void {
    if (this.isNextDisabled()) return;
    this.pageChange.emit(this.safeCurrentPage() + 1);
  }

  /** Angular's ngModel already gives us the option's underlying value — no DOM casting needed. */
  onPageSizeSelect(size: number): void {
    if (this.loading()) return;
    this.pageSizeChange.emit(size > 0 ? size : this.effectivePageSize());
  }
}
