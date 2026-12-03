import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  viewChildren,
} from '@angular/core';
import { cn } from '../../../../../shared/utils/cn';
import type { TabId } from '../../../models/profile.models';

export interface ProfileTabDef {
  id: TabId;
  label: string;
  count?: number;
  tone?: 'warn' | 'bad';
}

@Component({
  selector: 'app-profile-tabs',
  standalone: true,
  templateUrl: './profile-tabs.component.html',
  styleUrl: './profile-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileTabsComponent {
  readonly tabs = input.required<readonly ProfileTabDef[]>();
  readonly value = input.required<TabId>();
  readonly pills = input<boolean>(false);

  readonly valueChange = output<TabId>();

  readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');

  readonly listClass = computed(() =>
    cn('scrollbar-thin flex overflow-x-auto', this.pills() ? 'gap-2 py-2.5' : '-mb-px gap-6'),
  );

  tabClass(tab: ProfileTabDef): string {
    const on = tab.id === this.value();
    return cn(
      'flex shrink-0 items-center gap-2 text-[13px] font-medium whitespace-nowrap transition-colors',
      this.pills()
        ? cn(
            'h-8 rounded-full border px-3.5',
            on ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-fg-muted',
          )
        : cn(
            'border-b-2 pt-3 pb-3',
            on ? 'border-brand text-fg' : 'border-transparent text-fg-subtle hover:text-fg',
          ),
    );
  }

  countClass(tab: ProfileTabDef): string {
    const on = tab.id === this.value();
    if (this.pills() && on) {
      return 'tnum inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/25 px-1.5 text-[11px] font-semibold text-white';
    }
    const tone =
      tab.tone === 'warn'
        ? 'bg-warn-soft text-warn-fg'
        : tab.tone === 'bad'
          ? 'bg-bad-soft text-bad-fg'
          : on
            ? 'bg-brand-soft text-brand-fg'
            : 'bg-subtle text-fg-muted';
    return cn(
      'tnum inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold',
      tone,
    );
  }

  onKeydown(event: KeyboardEvent, index: number): void {
    const all = this.tabs();
    let nextIdx = index;
    if (event.key === 'ArrowRight') nextIdx = (index + 1) % all.length;
    else if (event.key === 'ArrowLeft') nextIdx = (index - 1 + all.length) % all.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = all.length - 1;
    else return;

    event.preventDefault();
    const target = all[nextIdx];
    if (target) {
      this.valueChange.emit(target.id);
      this.tabButtons()[nextIdx]?.nativeElement.focus();
    }
  }
}
