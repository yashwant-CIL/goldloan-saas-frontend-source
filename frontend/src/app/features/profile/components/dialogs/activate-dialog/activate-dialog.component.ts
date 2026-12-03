import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { DialogComponent } from '../../../../../shared/ui/dialog/dialog.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { cn } from '../../../../../shared/utils/cn';
import {
  enumLabel,
  type LegalEntity,
  type RegistrationRecord,
  type TabId,
  type TenantProfile,
} from '../../../models/profile.models';
import { InlineNoteComponent } from '../../profile-kit/inline-note/inline-note.component';

interface CheckItem {
  id: string;
  title: string;
  detail: string;
  level: 'pass' | 'warn' | 'fail';
  goto?: TabId;
}

export function buildActivationChecks(
  tenant: TenantProfile,
  legal: LegalEntity,
  regs: readonly RegistrationRecord[],
): CheckItem[] {
  const approved = ['APPROVED', 'COMPLETED'].includes(tenant.onboarding_status);
  const rbi = regs.find((r) => r.registration_type === 'RBI_COR');
  const bad = regs.filter((r) => ['EXPIRED', 'REVOKED'].includes(r.registration_status));
  const soon = regs.filter(
    (r) => r.renewal_due_date && r.registration_status === 'ACTIVE' && r.renewal_required_flag,
  );

  const licence: CheckItem =
    !rbi || rbi.registration_status !== 'ACTIVE'
      ? {
          id: 'lic',
          title: 'Licences valid',
          detail: rbi
            ? `RBI CoR is ${enumLabel(rbi.registration_status)}.`
            : 'No RBI Certificate of Registration on file.',
          level: 'fail',
          goto: 'registrations',
        }
      : bad.length
        ? {
            id: 'lic',
            title: 'Licences valid',
            detail: `${bad.map((b) => enumLabel(b.registration_type)).join(', ')} ${bad.length > 1 ? 'are' : 'is'} expired. Renew before activating.`,
            level: 'fail',
            goto: 'registrations',
          }
        : soon.length
          ? {
              id: 'lic',
              title: 'Licences valid',
              detail: `RBI CoR is active. ${soon.map((s) => enumLabel(s.registration_type)).join(', ')} renewal is coming up (not blocking).`,
              level: 'warn',
              goto: 'registrations',
            }
          : {
              id: 'lic',
              title: 'Licences valid',
              detail: 'RBI CoR NBFC-ICC is active with no expiry.',
              level: 'pass',
            };

  return [
    {
      id: 'onb',
      title: 'Onboarding approved',
      detail: approved
        ? `Onboarding is ${enumLabel(tenant.onboarding_status)}.`
        : `Onboarding is ${enumLabel(tenant.onboarding_status)}. Approve it first.`,
      level: approved ? 'pass' : 'fail',
    },
    {
      id: 'ver',
      title: 'Verification status',
      detail:
        legal.verification_status === 'VERIFIED'
          ? 'Legal entity is verified.'
          : `Legal entity is ${enumLabel(legal.verification_status)}. Verify it first.`,
      level: legal.verification_status === 'VERIFIED' ? 'pass' : 'fail',
      goto: 'legal',
    },
    licence,
    {
      id: 'con',
      title: 'Contract reference present',
      detail: tenant.contract_reference
        ? `Contract ${tenant.contract_reference} is linked.`
        : 'No contract reference. Add one on the Overview tab.',
      level: tenant.contract_reference ? 'pass' : 'fail',
      goto: 'overview',
    },
  ];
}

@Component({
  selector: 'app-activate-dialog',
  standalone: true,
  imports: [ButtonComponent, DialogComponent, IconComponent, InlineNoteComponent],
  templateUrl: './activate-dialog.component.html',
  styleUrl: './activate-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivateDialogComponent {
  readonly tenant = input.required<TenantProfile>();
  readonly legal = input.required<LegalEntity>();
  readonly regs = input.required<readonly RegistrationRecord[]>();
  readonly reactivate = input<boolean>(false);

  readonly closed = output<void>();
  readonly confirmed = output<boolean>();
  readonly navigateTab = output<TabId>();

  readonly notify = signal(true);

  readonly checks = computed(() =>
    buildActivationChecks(this.tenant(), this.legal(), this.regs()),
  );
  readonly failCount = computed(() => this.checks().filter((c) => c.level === 'fail').length);
  readonly verb = computed(() => (this.reactivate() ? 'Reactivate' : 'Activate'));

  badgeClass(level: CheckItem['level']): string {
    return cn(
      'rounded-md px-1.5 py-0.5 text-[11px] font-semibold',
      level === 'pass'
        ? 'bg-ok-soft text-ok-fg'
        : level === 'warn'
          ? 'bg-warn-soft text-warn-fg'
          : 'bg-bad-soft text-bad-fg',
    );
  }

  toggleNotify(event: Event): void {
    this.notify.set((event.target as HTMLInputElement).checked);
  }

  reviewTab(tab: TabId): void {
    this.closed.emit();
    this.navigateTab.emit(tab);
  }
}
