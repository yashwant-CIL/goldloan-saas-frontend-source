import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { ToastContainerComponent } from '../../shared/ui/toast/toast-container.component';
import { ToastService } from '../../shared/ui/toast/toast.service';
import {
  NOW,
  needsAttention,
  renewalState,
} from './data/profile.mock';
import {
  enumLabel,
  type HeaderAction,
  type ProfileDataBundle,
  type ProfileRecord,
  type RegistrationRecord,
  type TabId,
  type TenantProfile,
} from './models/profile.models';
import { ProfileStateService } from './services/profile-state.service';
import { CompactBarComponent } from './components/profile-header/compact-bar.component';
import { OnboardingStepperComponent } from './components/profile-header/onboarding-stepper/onboarding-stepper.component';
import { ProfileHeaderComponent } from './components/profile-header/profile-header.component';
import {
  ProfileTabsComponent,
  type ProfileTabDef,
} from './components/profile-header/profile-tabs/profile-tabs.component';
import { SuspensionBannerComponent } from './components/profile-header/suspension-banner.component';
import { OverviewTabComponent } from './components/tabs/overview-tab/overview-tab.component';
import { LegalTabComponent } from './components/tabs/legal-tab/legal-tab.component';
import { RegistrationsTabComponent } from './components/tabs/registrations-tab/registrations-tab.component';
import { AddressesTabComponent } from './components/tabs/addresses-tab/addresses-tab.component';
import { ContactsTabComponent } from './components/tabs/contacts-tab/contacts-tab.component';
import { AccessTabComponent } from './components/tabs/access-tab/access-tab.component';
import { DeclarationTabComponent } from './components/tabs/declaration-tab/declaration-tab.component';
import {
  SuspendDialogComponent,
  type SuspendResult,
} from './components/dialogs/suspend-dialog/suspend-dialog.component';
import { ActivateDialogComponent } from './components/dialogs/activate-dialog/activate-dialog.component';
import {
  VerifyDialogComponent,
  type VerifyResult,
} from './components/dialogs/verify-dialog/verify-dialog.component';
import { RevealDialogComponent } from './components/dialogs/reveal-dialog/reveal-dialog.component';
import { PasswordDialogComponent } from './components/dialogs/password-dialog/password-dialog.component';
import { DecisionDialogComponent } from './components/dialogs/decision-dialog/decision-dialog.component';
import { RemoveContactDialogComponent } from './components/dialogs/remove-contact-dialog/remove-contact-dialog.component';
import { RegistrationFormComponent } from './components/forms/registration-form/registration-form.component';
import { AddressFormComponent } from './components/forms/address-form/address-form.component';
import { ContactFormComponent } from './components/forms/contact-form/contact-form.component';
import {
  addrToDraft,
  contactToDraft,
  draftToAddr,
  draftToContact,
  draftToReg,
  regToDraft,
} from './components/forms/form-mappers';

const iso = (ms: number) => new Date(ms).toISOString();

@Component({
  selector: 'app-tenant-profile',
  standalone: true,
  providers: [ProfileStateService],
  imports: [
    AccessTabComponent,
    ActivateDialogComponent,
    AddressFormComponent,
    AddressesTabComponent,
    ButtonComponent,
    CompactBarComponent,
    ContactFormComponent,
    ContactsTabComponent,
    DecisionDialogComponent,
    DeclarationTabComponent,
    IconComponent,
    LegalTabComponent,
    OnboardingStepperComponent,
    OverviewTabComponent,
    PasswordDialogComponent,
    ProfileHeaderComponent,
    ProfileTabsComponent,
    RegistrationFormComponent,
    RegistrationsTabComponent,
    RemoveContactDialogComponent,
    RevealDialogComponent,
    SkeletonComponent,
    SuspendDialogComponent,
    SuspensionBannerComponent,
    ToastContainerComponent,
    VerifyDialogComponent,
  ],
  templateUrl: './tenant-profile.component.html',
  styleUrl: './tenant-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TenantProfileComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router, { optional: true });
  private readonly route = inject(ActivatedRoute, { optional: true });
  readonly state = inject(ProfileStateService);

  readonly tenantId = input<string | null>(null);
  readonly initialData = input<ProfileDataBundle | null>(null);
  readonly initialTab = input<TabId>('overview');
  readonly readOnly = input<boolean>(false);
  readonly mobile = input<boolean>(false);
  readonly viewState = input<'ready' | 'loading' | 'error'>('ready');
  readonly regFilter = input<string | null>(null);
  readonly declOpen = input<boolean>(false);
  readonly includeToastContainer = input<boolean>(true);

  readonly back = output<void>();
  readonly tenantUpdated = output<TenantProfile>();
  readonly statusChanged = output<{ status: string; reason?: string }>();
  readonly headerAction = output<HeaderAction>();

  readonly rootEl = viewChild<ElementRef<HTMLDivElement>>('rootRef');
  readonly headerWrapEl = viewChild<ElementRef<HTMLDivElement>>('headerWrapRef');

  readonly localViewState = signal<'ready' | 'loading' | 'error'>('ready');
  readonly scrolled = signal(false);

  readonly loadingBadgeWidths = [88, 112, 96, 104, 150, 130];
  readonly loadingStepCols = [0, 1, 2, 3, 4];
  readonly loadingTabWidths = [64, 88, 150, 80, 80, 56, 80];
  readonly loadingCardCounts = [
    Array.from({ length: 6 }),
    Array.from({ length: 4 }),
    Array.from({ length: 5 }),
  ];
  readonly loadingSideCounts = [Array.from({ length: 4 }), Array.from({ length: 5 })];

  readonly tabs = computed<ProfileTabDef[]>(() => {
    const regs = this.state.registrations();
    const hasExpired = regs.some(
      (r) => r.registration_status === 'EXPIRED' || renewalState(r)?.tone === 'bad',
    );
    const hasWarn = regs.some(needsAttention);
    return [
      { id: 'overview', label: 'Overview' },
      { id: 'legal', label: 'Legal entity' },
      {
        id: 'registrations',
        label: 'Registrations and licences',
        count: regs.length,
        tone: hasExpired ? 'bad' : hasWarn ? 'warn' : undefined,
      },
      { id: 'addresses', label: 'Addresses', count: this.state.addresses().length },
      { id: 'contacts', label: 'Contacts', count: this.state.contacts().length },
      { id: 'access', label: 'Access' },
      { id: 'declaration', label: 'Declaration' },
    ];
  });

  readonly verifyTitle = computed(() => {
    const d = this.state.dialog();
    if (d?.kind !== 'verify') return '';
    return d.type === 'entity'
      ? 'Verify legal entity'
      : d.type === 'reg'
        ? 'Verify registration'
        : 'Verify address';
  });

  readonly verifySubjectLabel = computed(() => {
    const d = this.state.dialog();
    if (d?.kind !== 'verify') return '';
    if (d.type === 'entity') return this.state.legal().legal_name;
    if (d.type === 'reg') return this.state.verifyReg()?.registration_label ?? '';
    return this.state.verifyAddr()?.address_label ?? '';
  });

  readonly verifySubjectSub = computed(() => {
    const d = this.state.dialog();
    if (d?.kind !== 'verify' || d.type !== 'reg') return null;
    const reg = this.state.verifyReg();
    if (!reg) return null;
    return reg.data_classification === 'PUBLIC'
      ? (reg.registration_number_public ?? null)
      : reg.registration_number_masked;
  });

  readonly verifyHint = computed(() => {
    const d = this.state.dialog();
    if (d?.kind !== 'verify') return null;
    if (d.type === 'entity') {
      return 'Match the legal name, CIN and incorporation date against MCA21.';
    }
    const reg = this.state.verifyReg();
    if (d.type === 'reg' && reg) {
      return `Look up ${enumLabel(reg.registration_type)} on the ${reg.issuing_authority_name} registry.`;
    }
    return null;
  });

  readonly regSlideInitial = computed(() => {
    const sl = this.state.slide();
    const reg = this.state.slideReg();
    const revealed = !!reg && this.state.revealedIds().has(reg.id);
    return { ...regToDraft(reg, revealed), ...(sl?.preset ?? {}) };
  });

  readonly regNumberLocked = computed(() => {
    const reg = this.state.slideReg();
    return !!reg && reg.data_classification !== 'PUBLIC' && !this.state.revealedIds().has(reg.id);
  });

  readonly addrSlideInitial = computed(() => {
    const sl = this.state.slide();
    const addr = this.state.slideAddr();
    return { ...addrToDraft(addr), ...(sl?.preset ?? {}) };
  });

  readonly contactSlideInitial = computed(() => {
    const sl = this.state.slide();
    const ct = this.state.slideContact();
    const revealed = !!ct && this.state.revealedIds().has(ct.id);
    return { ...contactToDraft(ct, revealed), ...(sl?.preset ?? {}) };
  });

  readonly contactPiiLocked = computed(() => {
    const ct = this.state.slideContact();
    return !!ct && ct.data_classification !== 'PUBLIC' && !this.state.revealedIds().has(ct.id);
  });

  constructor() {
    effect(() => {
      this.state.readOnly.set(this.readOnly());
    });

    effect(() => {
      this.localViewState.set(this.viewState());
    });

    effect(() => {
      this.state.activeTab.set(this.initialTab());
    });

    effect(() => {
      const bundle = this.initialData();
      if (bundle) {
        this.state.hydrate(bundle);
      }
    });

    // Sync active horizontal tab with child route data / query param when mounted under /admin-console/organization-setup
    const validTabs: readonly TabId[] = [
      'overview',
      'legal',
      'registrations',
      'addresses',
      'contacts',
      'access',
      'declaration',
    ];
    this.route?.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((d) => {
      const routeTab = d?.['tab'] as TabId | undefined;
      if (routeTab && validTabs.includes(routeTab)) {
        this.state.changeTab(routeTab);
      }
    });
    this.route?.queryParams.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((q) => {
      const queryTab = q?.['tab'] as TabId | undefined;
      if (queryTab && validTabs.includes(queryTab)) {
        this.state.changeTab(queryTab);
      }
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const root = this.rootEl()?.nativeElement;
      // Previous scroll container lookup (standalone TMS shell used #main-scroll):
      // const scroller = root?.closest<HTMLElement>('#main-scroll') ?? window;
      // Support both #main-scroll and MainLayoutComponent's scrollable <main> container:
      const scroller = root?.closest<HTMLElement>('#main-scroll, main') ?? window;
      const onScroll = () => {
        const headerEl = this.headerWrapEl()?.nativeElement;
        if (!headerEl) {
          this.scrolled.set(false);
          return;
        }
        const topOffset =
          scroller instanceof Window ? 0 : scroller.getBoundingClientRect().top;
        this.scrolled.set(headerEl.getBoundingClientRect().bottom - topOffset < 72);
      };

      scroller.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      this.destroyRef.onDestroy(() => scroller.removeEventListener('scroll', onScroll));
    });
  }

  onTabChange(tab: TabId): void {
    this.state.changeTab(tab);
    if (this.router && this.router.url.includes('/admin-console/organization-setup')) {
      void this.router.navigate(['/admin-console/organization-setup', tab]);
    }
  }

  onBackToList(): void {
    this.back.emit();
    if (this.router && this.router.url.includes('/admin-console/organization-setup')) {
      void this.router.navigateByUrl('/admin-console');
    }
  }

  onHeaderAction(action: HeaderAction): void {
    this.headerAction.emit(action);
    const t = this.state.tenant();
    switch (action) {
      case 'edit':
        this.state.activeTab.set('overview');
        this.state.editingCard.set('identity');
        if (isPlatformBrowser(this.platformId)) {
          this.state.scheduleTimer(
            'scroll_edit',
            () =>
              document
                .querySelector('[data-card=identity]')
                ?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
            80,
          );
        }
        return;
      case 'suspend':
        this.state.dialog.set({ kind: 'suspend' });
        return;
      case 'activate':
        this.state.dialog.set({ kind: 'activate', reactivate: t.tenant_status === 'SUSPENDED' });
        return;
      case 'approve':
        this.state.dialog.set({ kind: 'decision', decision: 'approve' });
        return;
      case 'reject':
        this.state.dialog.set({ kind: 'decision', decision: 'reject' });
        return;
      case 'plan':
        this.toast.show('Change plan opens the plan dialog from the tenant list', 'info');
        return;
      case 'runtime':
        this.toast.show(
          `${t.tenant_status === 'ACTIVE' ? 'Disable' : 'Enable'} runtime opens the runtime dialog from the tenant list`,
          'info',
        );
        return;
      case 'notify':
        this.toast.show('Notification composer opens in the full console', 'info');
        return;
      case 'pdf':
        this.toast.show('Preparing profile PDF…', 'info');
        this.state.scheduleTimer(
          'pdf_export',
          () => this.toast.show(`${t.tenant_code}-profile.pdf is ready`),
          1400,
        );
        return;
      case 'audit':
        this.toast.show('Audit log opens in the full console', 'info');
        return;
    }
  }

  retryLoad(): void {
    this.localViewState.set('loading');
    this.state.scheduleTimer('retry', () => this.localViewState.set('ready'), 1100);
  }

  onSaveTenant(patch: ProfileRecord): void {
    const next = this.state.saveTenantPatch(patch);
    this.tenantUpdated.emit(next);
  }

  onSaveLegal(patch: ProfileRecord): void {
    this.state.saveLegalPatch(patch);
  }

  onSuspendConfirm(res: SuspendResult): void {
    const t = this.state.tenant();
    this.state.dialog.set(null);
    const next = this.state.applyLifecycleChange(
      {
        tenant_status: 'SUSPENDED',
        suspended_at: iso(NOW.getTime() - 60000),
        suspension_reason_code: res.reason,
      },
      `Tenant suspended · ${enumLabel(res.reason)}`,
      `${t.short_name} suspended`,
    );
    this.tenantUpdated.emit(next);
    this.statusChanged.emit({ status: 'SUSPENDED', reason: res.reason });
  }

  onActivateConfirm(reactivate: boolean): void {
    const t = this.state.tenant();
    this.state.dialog.set(null);
    const next = this.state.applyLifecycleChange(
      {
        tenant_status: 'ACTIVE',
        suspended_at: null,
        suspension_reason_code: null,
        onboarding_status: 'COMPLETED',
        go_live_at: t.go_live_at ?? iso(NOW.getTime() - 60000),
      },
      reactivate ? 'Tenant reactivated' : 'Tenant activated',
      `${t.short_name} ${reactivate ? 'reactivated' : 'activated'}`,
    );
    this.tenantUpdated.emit(next);
    this.statusChanged.emit({ status: 'ACTIVE' });
  }

  onDecisionConfirm(decision: 'approve' | 'reject'): void {
    this.state.dialog.set(null);
    const next =
      decision === 'approve'
        ? this.state.applyLifecycleChange(
            { onboarding_status: 'APPROVED' },
            'Onboarding approved',
            'Onboarding approved',
          )
        : this.state.applyLifecycleChange(
            { onboarding_status: 'REJECTED' },
            'Onboarding rejected',
            'Onboarding rejected',
          );
    this.tenantUpdated.emit(next);
  }

  onVerifyConfirm(res: VerifyResult): void {
    const d = this.state.dialog();
    if (d?.kind !== 'verify') return;
    const label =
      d.type === 'entity'
        ? 'Legal entity'
        : d.type === 'reg'
          ? (this.state.verifyReg()?.registration_label ?? 'Registration')
          : (this.state.verifyAddr()?.address_label ?? 'Address');
    this.state.dialog.set(null);
    this.state.applyVerification(d.type, d.id, res.result, label);
  }

  onPasswordConfirm(mode: 'change' | 'reset'): void {
    this.state.dialog.set(null);
    this.toast.show(
      mode === 'change'
        ? 'Super Admin password updated'
        : `Reset link sent to ${this.state.admin().email_masked}`,
    );
  }

  onRegHistory(reg: RegistrationRecord): void {
    this.toast.show(
      `History for ${enumLabel(reg.registration_type)} opens in the audit log`,
      'info',
    );
  }

  onSaveReg(draft: ProfileRecord): void {
    const prev = this.state.slideReg();
    const revealed = !!prev && this.state.revealedIds().has(prev.id);
    const next = draftToReg(draft, prev, revealed);
    this.state.upsertRegistration(next, prev?.id);
  }

  onSaveAddr(draft: ProfileRecord): void {
    const prev = this.state.slideAddr();
    const next = draftToAddr(draft, prev);
    this.state.upsertAddress(next, prev?.id);
  }

  onSaveContact(draft: ProfileRecord): void {
    const prev = this.state.slideContact();
    const revealed = !!prev && this.state.revealedIds().has(prev.id);
    const next = draftToContact(draft, prev, revealed);
    this.state.upsertContact(next, prev?.id);
  }
}
