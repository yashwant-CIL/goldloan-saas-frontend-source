import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { AvatarComponent } from '../../../../../shared/ui/badge/avatar.component';
import { ChipComponent } from '../../../../../shared/ui/badge/chip.component';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { IconButtonComponent } from '../../../../../shared/ui/button/icon-button.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import type { IconName } from '../../../../../shared/ui/icon/icon.paths';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import { LANGS, formatLandline, initials } from '../../../data/profile.mock';
import { enumLabel, type ContactRecord } from '../../../models/profile.models';
import { ProfileStateService } from '../../../services/profile-state.service';
import { EnumValueComponent } from '../../profile-kit/enum-value/enum-value.component';
import { FieldCellComponent } from '../../profile-kit/field-cell/field-cell.component';
import { MaskedValueComponent } from '../../profile-kit/masked-value/masked-value.component';
import { FilterChipsComponent, type FilterChipItem } from '../shared/filter-chips.component';
import { TabEmptyComponent } from '../shared/tab-empty.component';

const CHANNEL_ICON: Record<string, IconName> = {
  EMAIL: 'mail',
  MOBILE: 'smartphone',
  LANDLINE: 'phone',
  PORTAL: 'app-window',
  POSTAL: 'mailbox',
};

@Component({
  selector: 'app-contacts-tab',
  standalone: true,
  imports: [
    AvatarComponent,
    ButtonComponent,
    ChipComponent,
    EnumValueComponent,
    FieldCellComponent,
    FilterChipsComponent,
    IconButtonComponent,
    IconComponent,
    MaskedValueComponent,
    TabEmptyComponent,
    TooltipComponent,
  ],
  templateUrl: './contacts-tab.component.html',
  styleUrl: './contacts-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactsTabComponent {
  readonly state = inject(ProfileStateService);

  readonly contacts = input.required<readonly ContactRecord[]>();

  readonly add = output<void>();
  readonly edit = output<ContactRecord>();
  readonly remove = output<ContactRecord>();

  readonly roleFilter = signal('ALL');

  readonly chips = computed<FilterChipItem[]>(() => {
    const all = this.contacts();
    const roles = Array.from(new Set(all.map((c) => c.contact_type)));
    return [
      { id: 'ALL', label: 'All roles', count: all.length },
      ...roles.map((r) => ({
        id: r,
        label: enumLabel(r),
        count: all.filter((c) => c.contact_type === r).length,
      })),
    ];
  });

  readonly filteredContacts = computed(() => {
    const f = this.roleFilter();
    const all = this.contacts();
    return f === 'ALL' ? all : all.filter((c) => c.contact_type === f);
  });

  contactInitials(c: ContactRecord): string {
    return initials(c.contact_display_name);
  }

  landline(c: ContactRecord): string | null {
    return formatLandline(c);
  }

  landlineHref(c: ContactRecord): string {
    return (
      'tel:' +
      [c.landline_country_code, c.landline_std_code, c.landline_number]
        .filter(Boolean)
        .join('')
        .replace(/\s/g, '')
    );
  }

  formatMobile(num: string): string {
    return num.replace(/^(\+91)(\d{5})(\d{5})$/, '$1 $2 $3');
  }

  tollFreeHref(num: string): string {
    return 'tel:' + num.replace(/\s/g, '');
  }

  channelIconName(channel: string | null): IconName | null {
    return channel ? (CHANNEL_ICON[channel] ?? null) : null;
  }

  channelLabel(channel: string): string {
    return enumLabel(channel);
  }

  langLabel(tag: string): string {
    return LANGS[tag] ?? '';
  }
}
