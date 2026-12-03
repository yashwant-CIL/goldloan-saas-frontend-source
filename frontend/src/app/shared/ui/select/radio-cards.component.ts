import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { cn } from '../../utils/cn';

export interface RadioCardOption<T extends string = string> {
  value: T;
  title: string;
  desc?: string;
  tone?: 'bad';
  disabled?: boolean;
}

@Component({
  selector: 'app-radio-cards',
  standalone: true,
  templateUrl: './radio-cards.component.html',
  styleUrl: './radio-cards.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioCardsComponent<T extends string = string> {
  readonly name = input.required<string>();
  readonly value = input.required<T>();
  readonly options = input.required<readonly RadioCardOption<T>[]>();
  readonly columns = input<1 | 2 | 3>(2);

  readonly valueChange = output<T>();

  readonly gridClass = computed(() =>
    cn(
      'grid gap-2',
      this.columns() === 2 ? 'grid-cols-2' : this.columns() === 3 ? 'grid-cols-3' : 'grid-cols-1',
    ),
  );

  cardClass(opt: RadioCardOption<T>): string {
    const on = opt.value === this.value();
    return cn(
      'flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand',
      on
        ? opt.tone === 'bad'
          ? 'border-bad/50 bg-bad-soft'
          : 'border-brand/50 bg-brand-soft'
        : 'border-line hover:border-line-strong',
      opt.disabled && 'cursor-not-allowed opacity-50',
    );
  }

  ringClass(opt: RadioCardOption<T>): string {
    const on = opt.value === this.value();
    return cn(
      'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border',
      on ? (opt.tone === 'bad' ? 'border-bad' : 'border-brand') : 'border-line-strong bg-surface',
    );
  }

  dotClass(opt: RadioCardOption<T>): string {
    return cn('size-2 rounded-full', opt.tone === 'bad' ? 'bg-bad' : 'bg-brand');
  }

  titleClass(opt: RadioCardOption<T>): string {
    const on = opt.value === this.value();
    return cn(
      'block text-[13px] font-semibold',
      on && opt.tone === 'bad' ? 'text-bad-fg' : 'text-fg',
    );
  }
}
