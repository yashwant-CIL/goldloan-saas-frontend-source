import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BadgeComponent, type BadgeTone } from '../../../../../shared/ui/badge/badge.component';
import { ChipComponent } from '../../../../../shared/ui/badge/chip.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import type { IconName } from '../../../../../shared/ui/icon/icon.paths';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import {
  ENUM_ICONS,
  ENUM_STYLE,
  TONES,
  TONE_ICON,
  enumLabel,
  type EnumName,
} from '../../../models/profile.models';

@Component({
  selector: 'app-enum-value',
  standalone: true,
  imports: [BadgeComponent, ChipComponent, IconComponent, TooltipComponent],
  templateUrl: './enum-value.component.html',
  styleUrl: './enum-value.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnumValueComponent {
  readonly name = input.required<EnumName>();
  readonly value = input<string | null | undefined>(null);
  readonly size = input<'md' | 'lg'>('md');
  readonly noTip = input<boolean>(false);
  readonly text = input<string | null>(null);

  readonly styleKind = computed(() => ENUM_STYLE[this.name()] ?? 'plain');
  readonly label = computed(() => this.text() ?? enumLabel(this.value()));

  readonly tone = computed<BadgeTone | null>(() => {
    const val = this.value();
    if (!val) return null;
    return TONES[this.name()]?.[val] ?? null;
  });

  readonly iconName = computed<IconName | null>(() => {
    const val = this.value();
    const nm = this.name();
    if (!val) return null;
    const explicit = ENUM_ICONS[nm]?.[val];
    if (explicit) return explicit;
    const t = this.tone();
    if (t && nm in ENUM_ICONS) {
      return TONE_ICON[t];
    }
    return null;
  });
}
