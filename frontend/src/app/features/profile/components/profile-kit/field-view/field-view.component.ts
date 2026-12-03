import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RelTimePipe } from '../../../../../shared/pipes/rel-time.pipe';
import { AvatarComponent } from '../../../../../shared/ui/badge/avatar.component';
import { ChipComponent } from '../../../../../shared/ui/badge/chip.component';
import { FlagComponent } from '../../../../../shared/ui/badge/flag.component';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { ToastService } from '../../../../../shared/ui/toast/toast.service';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import {
  COUNTRIES,
  CURRENCIES,
  LANGS,
  STATES,
  TIMEZONES,
  USERS,
  fmtDate,
  fmtDateTime,
} from '../../../data/profile.mock';
import type { FieldSpec, ProfileRecord } from '../../../models/profile.models';
import { ProfileStateService } from '../../../services/profile-state.service';
import { BrandLogoComponent } from '../brand-logo/brand-logo.component';
import { EnumValueComponent } from '../enum-value/enum-value.component';
import { FieldCellComponent } from '../field-cell/field-cell.component';
import { isFieldEmpty } from '../field-helpers';

const ENTITY_BLURB: Record<string, string> = {
  NBFC: 'Non-Banking Financial Company',
  COMMERCIAL_BANK: 'Scheduled commercial bank',
  SMALL_FINANCE_BANK: 'Small finance bank',
  HFC: 'Housing finance company',
  UCB: 'Urban co-operative bank',
  STCB: 'State co-operative bank',
  CCB: 'Central co-operative bank',
  RRB: 'Regional rural bank',
  LOCAL_AREA_BANK: 'Local area bank',
  OTHER_REGULATED_ENTITY: 'Other regulated entity',
};

@Component({
  selector: 'app-field-view',
  standalone: true,
  imports: [
    AvatarComponent,
    BrandLogoComponent,
    ButtonComponent,
    ChipComponent,
    EnumValueComponent,
    FieldCellComponent,
    FlagComponent,
    IconComponent,
    RelTimePipe,
    TooltipComponent,
  ],
  templateUrl: './field-view.component.html',
  styleUrl: './field-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldViewComponent {
  readonly state = inject(ProfileStateService);
  private readonly toast = inject(ToastService);

  readonly spec = input.required<FieldSpec>();
  readonly rec = input.required<object>();
  readonly small = input<boolean>(false);

  readonly rawVal = computed(() => (this.rec() as ProfileRecord)[this.spec().key]);
  readonly strVal = computed(() => {
    const v = this.rawVal();
    return v === null || v === undefined ? '' : String(v);
  });
  readonly isEmpty = computed(() => {
    const s = this.spec();
    if (s.customKind === 'brand_logo') return false;
    return isFieldEmpty(this.rawVal());
  });
  readonly copyVal = computed(() => {
    const s = this.spec();
    const v = this.rawVal();
    return s.copy && !isFieldEmpty(v) ? String(v) : null;
  });

  readonly formattedDate = computed(() => {
    const v = this.strVal();
    return this.spec().kind === 'datetime' ? fmtDateTime(v) : fmtDate(v);
  });

  readonly countryName = computed(() => COUNTRIES[this.strVal()] ?? this.strVal());
  readonly stateName = computed(() => STATES[this.strVal()] ?? this.strVal());
  readonly currencySymbol = computed(() => CURRENCIES[this.strVal()] ?? this.strVal());
  readonly langName = computed(() => LANGS[this.strVal()] ?? this.strVal());
  readonly timezoneOffset = computed(() => TIMEZONES[this.strVal()] ?? '');
  readonly cleanUrl = computed(() => this.strVal().replace(/^https?:\/\//, ''));
  readonly telHref = computed(() => `tel:${this.strVal().replace(/\s/g, '')}`);
  readonly entityBlurbText = computed(() => ENTITY_BLURB[this.strVal()] ?? '');
  readonly userInfo = computed(() => USERS[this.strVal()]);
  readonly userInitials = computed(() => {
    const name = this.userInfo()?.name ?? this.strVal();
    return name
      .split(' ')
      .map((w) => w[0] ?? '')
      .join('')
      .slice(0, 2);
  });

  replaceLogo(): void {
    this.toast.show('Logo upload opens the file picker', 'info');
  }
}
