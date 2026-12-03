import { DestroyRef, Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import {
  enumLabel,
  type AddressRecord,
  type AdminAccount,
  type ContactRecord,
  type DeclarationRecord,
  type DialogState,
  type LegalEntity,
  type ProfileActivity,
  type ProfileDataBundle,
  type ProfileRecord,
  type RegistrationRecord,
  type SlideState,
  type TabId,
  type TenantProfile,
  type VerificationStatus,
} from '../models/profile.models';
import {
  ACTIVITY_MOCK,
  ADDRS_MOCK,
  ADMIN_MOCK,
  CONTACTS_MOCK,
  DECLARATION_MOCK,
  LEGAL_MOCK,
  NOW,
  REGS_MOCK,
  TENANT_MOCK,
} from '../data/profile.mock';

const iso = (ms: number) => new Date(ms).toISOString();

@Injectable()
export class ProfileStateService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toast = inject(ToastService);
  private readonly timers = new Map<string, number>();

  readonly readOnly = signal<boolean>(false);
  readonly tenant = signal<TenantProfile>({ ...TENANT_MOCK });
  readonly legal = signal<LegalEntity>({ ...LEGAL_MOCK });
  readonly registrations = signal<RegistrationRecord[]>([...REGS_MOCK]);
  readonly addresses = signal<AddressRecord[]>([...ADDRS_MOCK]);
  readonly contacts = signal<ContactRecord[]>([...CONTACTS_MOCK]);
  readonly admin = signal<AdminAccount>({ ...ADMIN_MOCK });
  readonly declaration = signal<DeclarationRecord>({ ...DECLARATION_MOCK });
  readonly activity = signal<ProfileActivity[]>([...ACTIVITY_MOCK]);

  readonly activeTab = signal<TabId>('overview');
  readonly editingCard = signal<string | null>(null);
  readonly revealedIds = signal<ReadonlySet<string>>(new Set());
  readonly dialog = signal<DialogState | null>(null);
  readonly slide = signal<SlideState | null>(null);

  readonly verifyReg = computed(() => {
    const d = this.dialog();
    if (d?.kind !== 'verify' || d.type !== 'reg') return null;
    return this.registrations().find((r) => r.id === d.id) ?? null;
  });

  readonly verifyAddr = computed(() => {
    const d = this.dialog();
    if (d?.kind !== 'verify' || d.type !== 'addr') return null;
    return this.addresses().find((a) => a.id === d.id) ?? null;
  });

  readonly removeContactTarget = computed(() => {
    const d = this.dialog();
    if (d?.kind !== 'remove') return null;
    return this.contacts().find((c) => c.id === d.id) ?? null;
  });

  readonly slideReg = computed(() => {
    const sl = this.slide();
    if (sl?.kind !== 'reg' || !sl.id) return null;
    return this.registrations().find((r) => r.id === sl.id) ?? null;
  });

  readonly slideAddr = computed(() => {
    const sl = this.slide();
    if (sl?.kind !== 'addr' || !sl.id) return null;
    return this.addresses().find((a) => a.id === sl.id) ?? null;
  });

  readonly slideContact = computed(() => {
    const sl = this.slide();
    if (sl?.kind !== 'contact' || !sl.id) return null;
    return this.contacts().find((c) => c.id === sl.id) ?? null;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (isPlatformBrowser(this.platformId)) {
        for (const handle of this.timers.values()) {
          window.clearTimeout(handle);
        }
      }
      this.timers.clear();
    });
  }

  hydrate(bundle: ProfileDataBundle): void {
    if (bundle.tenant) this.tenant.set({ ...TENANT_MOCK, ...bundle.tenant });
    if (bundle.legal) this.legal.set({ ...LEGAL_MOCK, ...bundle.legal });
    if (bundle.registrations) this.registrations.set([...bundle.registrations]);
    if (bundle.addresses) this.addresses.set([...bundle.addresses]);
    if (bundle.contacts) this.contacts.set([...bundle.contacts]);
    if (bundle.admin) this.admin.set({ ...bundle.admin });
    if (bundle.declaration) this.declaration.set({ ...bundle.declaration });
    if (bundle.activity) this.activity.set([...bundle.activity]);
  }

  changeTab(tab: TabId): void {
    this.activeTab.set(tab);
    this.editingCard.set(null);
  }

  requestReveal(id: string, label: string): void {
    this.dialog.set({ kind: 'reveal', id, label });
  }

  confirmReveal(id: string): void {
    this.dialog.set(null);
    this.revealedIds.update((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });

    if (isPlatformBrowser(this.platformId)) {
      const key = `r_${id}`;
      const existing = this.timers.get(key);
      if (existing !== undefined) window.clearTimeout(existing);
      const handle = window.setTimeout(() => this.hideReveal(id), 5 * 60 * 1000);
      this.timers.set(key, handle);
    }
    this.toast.show('Access logged. Visible for 5 minutes', 'info');
  }

  hideReveal(id: string): void {
    this.revealedIds.update((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  logActivity(text: string, kind: ProfileActivity['kind'] = 'edit'): void {
    this.activity.update((list) => [
      {
        id: `n${Date.now()}`,
        text,
        actor: 'Anita Rao',
        at: iso(NOW.getTime() - 60000),
        kind,
      },
      ...list,
    ]);
  }

  private touchTenant(t: TenantProfile): TenantProfile {
    return {
      ...t,
      updated_at: iso(NOW.getTime() - 60000),
      updated_by_user_id: 'usr_3b7d9a',
    };
  }

  saveTenantPatch(patch: ProfileRecord): TenantProfile {
    const next = this.touchTenant({ ...this.tenant(), ...(patch as Partial<TenantProfile>) });
    this.tenant.set(next);
    this.logActivity('Tenant profile updated');
    return next;
  }

  saveLegalPatch(patch: ProfileRecord): LegalEntity {
    const next = { ...this.legal(), ...(patch as Partial<LegalEntity>) };
    this.legal.set(next);
    this.logActivity('Legal entity updated');
    return next;
  }

  applyLifecycleChange(
    patch: Partial<TenantProfile>,
    activityText: string,
    toastMsg: string,
  ): TenantProfile {
    const prev = this.tenant();
    const next = this.touchTenant({ ...prev, ...patch });
    this.tenant.set(next);
    this.logActivity(activityText);
    this.toast.show(toastMsg, 'ok', {
      label: 'Undo',
      onClick: () => this.tenant.set(prev),
    });
    return next;
  }

  applyVerification(
    type: 'entity' | 'reg' | 'addr',
    id: string | undefined,
    result: VerificationStatus,
    label: string,
  ): void {
    if (type === 'entity') {
      this.legal.update((l) => ({ ...l, verification_status: result }));
    } else if (type === 'reg' && id) {
      this.registrations.update((list) =>
        list.map((r) => (r.id === id ? { ...r, verification_status: result } : r)),
      );
    } else if (type === 'addr' && id) {
      this.addresses.update((list) =>
        list.map((a) => (a.id === id ? { ...a, verification_status: result } : a)),
      );
    }
    this.logActivity(`${label} marked ${enumLabel(result)}`, 'verify');
    this.toast.show(`${label} marked ${enumLabel(result)}`);
  }

  upsertRegistration(next: RegistrationRecord, existingId?: string): void {
    this.registrations.update((list) =>
      existingId ? list.map((r) => (r.id === existingId ? next : r)) : [...list, next],
    );
    this.logActivity(
      `Registration ${existingId ? 'updated' : 'added'}: ${enumLabel(next.registration_type)}`,
      'verify',
    );
    this.toast.show(
      `${enumLabel(next.registration_type)} registration ${existingId ? 'saved' : 'added'}`,
    );
    this.slide.set(null);
  }

  upsertAddress(next: AddressRecord, existingId?: string): void {
    this.addresses.update((list) =>
      existingId ? list.map((a) => (a.id === existingId ? next : a)) : [...list, next],
    );
    this.logActivity(`Address ${existingId ? 'updated' : 'added'}: ${next.address_label}`);
    this.toast.show(`${next.address_label} ${existingId ? 'saved' : 'added'}`);
    this.slide.set(null);
  }

  upsertContact(next: ContactRecord, existingId?: string): void {
    this.contacts.update((list) =>
      existingId ? list.map((c) => (c.id === existingId ? next : c)) : [...list, next],
    );
    this.logActivity(`Contact ${existingId ? 'updated' : 'added'}: ${next.contact_display_name}`);
    this.toast.show(`${next.contact_display_name} ${existingId ? 'saved' : 'added'}`);
    this.slide.set(null);
  }

  removeContact(id: string): void {
    const prev = this.contacts();
    const target = prev.find((c) => c.id === id);
    if (!target) return;
    this.dialog.set(null);
    this.contacts.set(prev.filter((c) => c.id !== id));
    this.logActivity(`Contact ${target.contact_display_name} removed`);
    this.toast.show(`${target.contact_display_name} removed`, 'ok', {
      label: 'Undo',
      onClick: () => this.contacts.set(prev),
    });
  }

  scheduleTimer(key: string, fn: () => void, ms: number): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const prev = this.timers.get(key);
    if (prev !== undefined) window.clearTimeout(prev);
    const handle = window.setTimeout(() => {
      this.timers.delete(key);
      fn();
    }, ms);
    this.timers.set(key, handle);
  }
}
