import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, input, output } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BadgeComponent } from '../../../../../shared/ui/badge/badge.component';
import { FlagComponent } from '../../../../../shared/ui/badge/flag.component';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { IconButtonComponent } from '../../../../../shared/ui/button/icon-button.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { ToastService } from '../../../../../shared/ui/toast/toast.service';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import { COUNTRIES, STATES, addressLines } from '../../../data/profile.mock';
import type { AddressRecord } from '../../../models/profile.models';
import { ProfileStateService } from '../../../services/profile-state.service';
import { EnumValueComponent } from '../../profile-kit/enum-value/enum-value.component';
import { FieldCellComponent } from '../../profile-kit/field-cell/field-cell.component';
import { MapPreviewComponent } from '../shared/map-preview.component';
import { TabEmptyComponent } from '../shared/tab-empty.component';

@Component({
  selector: 'app-addresses-tab',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonComponent,
    EnumValueComponent,
    FieldCellComponent,
    FlagComponent,
    IconButtonComponent,
    IconComponent,
    MapPreviewComponent,
    TabEmptyComponent,
    TooltipComponent,
  ],
  templateUrl: './addresses-tab.component.html',
  styleUrl: './addresses-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddressesTabComponent {
  private readonly platformId = inject(PLATFORM_ID);
  readonly state = inject(ProfileStateService);
  private readonly toast = inject(ToastService);

  readonly addrs = input.required<readonly AddressRecord[]>();

  readonly add = output<void>();
  readonly edit = output<AddressRecord>();
  readonly verify = output<AddressRecord>();

  linesFor(addr: AddressRecord): string[] {
    return addressLines(addr);
  }

  hasGeo(addr: AddressRecord): boolean {
    return typeof addr.latitude === 'number' && typeof addr.longitude === 'number';
  }

  mapsUrl(addr: AddressRecord): string {
    return `https://www.google.com/maps?q=${addr.latitude},${addr.longitude}`;
  }

  stateCountryLabel(addr: AddressRecord): string {
    const st = STATES[addr.state_ut_code] ?? addr.state_ut_code;
    const co = COUNTRIES[addr.country_code] ?? addr.country_code;
    return `${st}, ${co}`;
  }

  copyAddress(addr: AddressRecord): void {
    const txt = addressLines(addr).join('\n');
    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    this.toast.show('Address copied');
  }

  openProof(docId: string): void {
    this.toast.show(`Opening ${docId}`, 'info');
  }
}
