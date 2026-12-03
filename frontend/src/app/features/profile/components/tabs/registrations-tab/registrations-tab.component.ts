import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { RelTimePipe } from '../../../../../shared/pipes/rel-time.pipe';
import { BadgeComponent } from '../../../../../shared/ui/badge/badge.component';
import { ChipComponent } from '../../../../../shared/ui/badge/chip.component';
import { FlagComponent } from '../../../../../shared/ui/badge/flag.component';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import { cn } from '../../../../../shared/utils/cn';
import {
  COUNTRIES,
  STATES,
  fmtDate,
  needsAttention,
  renewalState,
} from '../../../data/profile.mock';
import { enumLabel, type RegistrationRecord } from '../../../models/profile.models';
import { ProfileStateService } from '../../../services/profile-state.service';
import { EnumValueComponent } from '../../profile-kit/enum-value/enum-value.component';
import { FieldCellComponent } from '../../profile-kit/field-cell/field-cell.component';
import { MaskedValueComponent } from '../../profile-kit/masked-value/masked-value.component';
import { FilterChipsComponent, type FilterChipItem } from '../shared/filter-chips.component';
import { SearchBoxComponent } from '../shared/search-box.component';
import { TabEmptyComponent } from '../shared/tab-empty.component';

@Component({
  selector: 'app-registrations-tab',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonComponent,
    ChipComponent,
    EnumValueComponent,
    FieldCellComponent,
    FilterChipsComponent,
    FlagComponent,
    IconComponent,
    MaskedValueComponent,
    RelTimePipe,
    SearchBoxComponent,
    TabEmptyComponent,
    TooltipComponent,
  ],
  templateUrl: './registrations-tab.component.html',
  styleUrl: './registrations-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationsTabComponent {
  readonly state = inject(ProfileStateService);

  readonly regs = input.required<readonly RegistrationRecord[]>();
  readonly initialFilter = input<string | null>(null);

  readonly add = output<void>();
  readonly edit = output<RegistrationRecord>();
  readonly verify = output<RegistrationRecord>();
  readonly history = output<RegistrationRecord>();

  readonly query = signal('');
  readonly filter = signal('ALL');

  constructor() {
    effect(() => {
      const init = this.initialFilter();
      if (init) this.filter.set(init);
    });
  }

  readonly chips = computed<FilterChipItem[]>(() => {
    const all = this.regs();
    const types = Array.from(new Set(all.map((r) => r.registration_type)));
    const attention = all.filter(needsAttention).length;
    const out: FilterChipItem[] = [{ id: 'ALL', label: 'All', count: all.length }];
    if (attention > 0) {
      out.push({ id: 'ATTENTION', label: 'Needs attention', count: attention, tone: 'warn' });
    }
    for (const t of types) {
      out.push({
        id: t,
        label: enumLabel(t),
        count: all.filter((r) => r.registration_type === t).length,
      });
    }
    return out;
  });

  readonly filteredRegs = computed(() => {
    const f = this.filter();
    const needle = this.query().trim().toLowerCase();
    return this.regs().filter((r) => {
      if (f === 'ATTENTION' ? !needsAttention(r) : f !== 'ALL' && r.registration_type !== f) {
        return false;
      }
      if (!needle) return true;
      return [
        r.registration_label,
        enumLabel(r.registration_type),
        r.registration_type,
        r.issuing_authority_name,
        r.issuing_authority_code,
        r.registration_number_public,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  });

  clearFilters(): void {
    this.query.set('');
    this.filter.set('ALL');
  }

  attentionTone(reg: RegistrationRecord): 'bad' | 'warn' | null {
    const att = renewalState(reg);
    if (reg.registration_status === 'EXPIRED' || att?.tone === 'bad') return 'bad';
    if (att?.tone === 'warn') return 'warn';
    return null;
  }

  cardClass(reg: RegistrationRecord): string {
    const att = this.attentionTone(reg);
    return cn(
      '@container/card flex min-w-0 flex-col overflow-hidden rounded-xl border bg-surface',
      att === 'bad' ? 'border-bad/40' : att === 'warn' ? 'border-warn/40' : 'border-line',
    );
  }

  shownNumber(reg: RegistrationRecord): string | null {
    if (reg.data_classification === 'PUBLIC') return reg.registration_number_public ?? null;
    if (this.state.revealedIds().has(reg.id)) return reg.registration_number_revealed ?? null;
    return null;
  }

  renewalInfo(reg: RegistrationRecord) {
    return renewalState(reg);
  }

  bannerText(reg: RegistrationRecord): string {
    const att = renewalState(reg);
    const expired =
      reg.registration_status === 'EXPIRED' && reg.effective_to
        ? `Expired on ${fmtDate(reg.effective_to)}. `
        : '';
    const renew =
      att && reg.renewal_due_date
        ? `Renewal ${att.text.toLowerCase()} · ${fmtDate(reg.renewal_due_date)}`
        : '';
    return `${expired}${renew}`;
  }

  typeLabel(type: string): string {
    return enumLabel(type);
  }

  countryName(code: string): string {
    return COUNTRIES[code] ?? code;
  }

  stateName(code: string): string {
    return STATES[code] ?? code;
  }

  formatDate(iso: string): string {
    return fmtDate(iso);
  }

  attrEntries(reg: RegistrationRecord): [string, string][] {
    return Object.entries(reg.registration_attributes ?? {});
  }
}
