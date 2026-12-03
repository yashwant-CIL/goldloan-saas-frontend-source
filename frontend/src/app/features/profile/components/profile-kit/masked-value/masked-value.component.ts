import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import { enumLabel } from '../../../models/profile.models';
import { ProfileStateService } from '../../../services/profile-state.service';
import { cn } from '../../../../../shared/utils/cn';

@Component({
  selector: 'app-masked-value',
  standalone: true,
  imports: [IconComponent, TooltipComponent],
  templateUrl: './masked-value.component.html',
  styleUrl: './masked-value.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MaskedValueComponent {
  readonly state = inject(ProfileStateService);

  readonly rid = input.required<string>();
  readonly masked = input.required<string>();
  readonly revealed = input<string | undefined>(undefined);
  readonly label = input.required<string>();
  readonly classification = input<string>('RESTRICTED');
  readonly mono = input<boolean>(true);
  readonly linkPrefix = input<'mailto' | 'tel' | null>(null);

  readonly isRevealed = computed(() => this.state.revealedIds().has(this.rid()));
  readonly textCls = computed(() => (this.mono() ? 'font-mono text-[13px] break-all' : 'break-all'));
  readonly linkCls = computed(() => cn(this.textCls(), 'text-brand-fg underline-offset-4 hover:underline'));
  readonly classLabel = computed(() => enumLabel(this.classification()));

  reveal(): void {
    this.state.requestReveal(this.rid(), this.label());
  }

  hide(): void {
    this.state.hideReveal(this.rid());
  }
}
