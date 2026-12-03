import {
  Component,
  OnInit,
  OnDestroy,
  effect,
  inject,
  input,
  output,
  signal,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { API_ENDPOINTS } from '../../../../app/core/api/api.config';
import { getAppEnv } from '../../../../app/core/config/app-env';
import { IMAGES } from '../../../../utils/images.constants';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';

export interface SectionState {
  id: string;
  isOpen: boolean;
}

@Component({
  selector: 'app-branch-registration',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    IconComponent,
    InputboxComponent,
    ButtonComponent,
    DropdownComponent,
    BreadcrumbComponent,
  ],
  templateUrl: './branch-registration.component.html',
  styleUrl: './branch-registration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BranchRegistrationComponent implements OnInit, OnDestroy {
  protected readonly img = IMAGES;
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private http = inject(HttpClient);

  // Breadcrumbs
  protected readonly breadcrumbs: BreadcrumbItems[] = [
    { title: 'Configuration', url: '/maintenance' },
    { title: 'General Master', url: '/maintenance' },
    { title: 'Branch Registration' },
  ];

  // Accordion state
  protected openSections = signal<Record<string, boolean>>({
    core: true,
    address: true,
    contact: false,
    capability: false,
    vault: false,
  });

  // Chip tags state
  protected coreSupportedLanguages = signal<string[]>(['en-IN', 'hi-IN']);
  protected coreWeeklyClosedDays = signal<string[]>(['Sunday', '2nd Saturday']);
  protected contactSupportedLanguages = signal<string[]>(['en-IN']);
  protected capabilityRegulatoryCodes = signal<string[]>(['RBI-MC-2024']);

  // Temporary input models for adding new chip tags
  protected newCoreLang = '';
  protected newWeeklyClosedDay = '';
  protected newContactLang = '';
  protected newRegulatoryCode = '';

  // Status message & notification
  protected toastMessage = signal<{ text: string; type: 'success' | 'info' | 'error' } | null>(
    null,
  );
  protected lastSavedTime = signal<string>('Just now');
  private autoSaveInterval?: ReturnType<typeof setInterval>;

  // Dropdown Options
  protected readonly branchTypeOptions: DropdownOption<string>[] = [
    { label: 'HEAD_OFFICE', value: 'HEAD_OFFICE' },
    { label: 'FULL_SERVICE_BRANCH', value: 'FULL_SERVICE_BRANCH' },
    { label: 'SATELLITE_BRANCH', value: 'SATELLITE_BRANCH' },
    { label: 'EXTENSION_COUNTER', value: 'EXTENSION_COUNTER' },
    { label: 'MOBILE_UNIT', value: 'MOBILE_UNIT' },
  ];

  protected readonly criticalityTierOptions: DropdownOption<string>[] = [
    { label: 'TIER_1_CRITICAL', value: 'TIER_1_CRITICAL' },
    { label: 'TIER_2_IMPORTANT', value: 'TIER_2_IMPORTANT' },
    { label: 'TIER_3_STANDARD', value: 'TIER_3_STANDARD' },
  ];

  protected readonly riskRatingOptions: DropdownOption<string>[] = [
    { label: 'LOW', value: 'LOW' },
    { label: 'MEDIUM', value: 'MEDIUM' },
    { label: 'HIGH', value: 'HIGH' },
    { label: 'CRITICAL', value: 'CRITICAL' },
  ];

  protected readonly readinessStatusOptions: DropdownOption<string>[] = [
    { label: 'NOT_READY', value: 'NOT_READY' },
    { label: 'IN_PROGRESS', value: 'IN_PROGRESS' },
    { label: 'READY', value: 'READY' },
  ];

  protected readonly operationalStatusOptions: DropdownOption<string>[] = [
    { label: 'ACTIVE', value: 'ACTIVE' },
    { label: 'INACTIVE', value: 'INACTIVE' },
    { label: 'PLANNED', value: 'PLANNED' },
    { label: 'CLOSED', value: 'CLOSED' },
  ];

  protected readonly possessionTypeOptions: DropdownOption<string>[] = [
    { label: 'OWNED', value: 'OWNED' },
    { label: 'LEASED', value: 'LEASED' },
    { label: 'RENTED', value: 'RENTED' },
    { label: 'SHARED', value: 'SHARED' },
  ];

  protected readonly associationStatusOptions: DropdownOption<string>[] = [
    { label: 'ACTIVE', value: 'ACTIVE' },
    { label: 'INACTIVE', value: 'INACTIVE' },
    { label: 'PENDING', value: 'PENDING' },
  ];

  protected readonly contactStatusOptions: DropdownOption<string>[] = [
    { label: 'ACTIVE', value: 'ACTIVE' },
    { label: 'INACTIVE', value: 'INACTIVE' },
    { label: 'PENDING', value: 'PENDING' },
  ];

  protected readonly approvalStatusOptions: DropdownOption<string>[] = [
    { label: 'PENDING', value: 'PENDING' },
    { label: 'APPROVED', value: 'APPROVED' },
    { label: 'REJECTED', value: 'REJECTED' },
  ];

  protected readonly vaultStatusOptions: DropdownOption<string>[] = [
    { label: 'ACTIVE', value: 'ACTIVE' },
    { label: 'INACTIVE', value: 'INACTIVE' },
    { label: 'UNDER_MAINTENANCE', value: 'UNDER_MAINTENANCE' },
    { label: 'DECOMMISSIONED', value: 'DECOMMISSIONED' },
  ];

  // Embedded mode inputs/outputs for BranchManagementComponent integration:
  readonly embedded = input<boolean>(false);
  readonly initialBranch = input<Record<string, any> | null>(null);
  readonly saved = output<void>();
  readonly cancelled = output<void>();

  // Tracks active branch ID when editing an existing branch from Branch Management:
  protected readonly editingBranchId = computed(() => {
    const id = this.initialBranch()?.['id'];
    return id ? String(id) : null;
  });

  // Main Form Group
  public form!: FormGroup;

  constructor() {
    let hadBranch = false;
    effect(() => {
      const branch = this.initialBranch();
      if (!this.form) return;
      if (branch) {
        hadBranch = true;
        this.populateFromBranch(branch);
      } else if (hadBranch) {
        hadBranch = false;
        this.initForm();
      }
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.startAutoSaveTimer();
  }

  ngOnDestroy(): void {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      // Section 1: Core Master
      core: this.fb.group({
        tenantId: [''],
        legalEntityId: [''],
        parentBranchId: [''],
        branchCode: [''],
        externalBranchCode: [''],
        branchName: [''],
        branchShortName: [''],
        rbiBranchReference: [''],
        bankIfscCode: [''],
        bankMicrCode: [''],
        gstRegistrationId: [''],
        alternateBranchId: [''],
        branchType: ['FULL_SERVICE_BRANCH'],
        serviceDeliveryModel: [''],
        premisesControlType: [''],
        operationControlModel: [''],
        populationGroup: [''],
        locationCategory: [''],
        zoneCode: [''],
        regionCode: [''],
        areaCode: [''],
        costCentreCode: [''],
        profitCentreCode: [''],
        stateUtCode: [''],
        districtCode: [''],
        subDistrictCode: [''],
        localBodyCode: [''],
        gstStateCode: [''],
        policeStationCode: [''],
        primaryLanguageTag: ['en-IN'],
        ianaTimezone: ['Asia/Kolkata'],
        holidayCalendarCode: [''],
        standardOpenTime: ['09:30'],
        standardCloseTime: ['17:30'],
        customerCutoffTime: ['16:30'],
        collateralReleaseCutoffTime: ['16:00'],
        plannedOpeningDate: [''],
        branchManagerEmployeeProfileId: [''],
        operationsManagerEmployeeProfileId: [''],
        complianceCoordinatorEmployeeProfileId: [''],
        securityCoordinatorEmployeeProfileId: [''],
        criticalityTier: ['TIER_3_STANDARD'],
        branchRiskRating: ['LOW'],
        riskAssessmentReference: [''],
        nextRiskReviewDate: [''],
        readinessStatus: ['IN_PROGRESS'],
        operationalStatus: ['PLANNED'],
      }),

      // Section 2: Address
      address: this.fb.group({
        // tenantId: [''],
        // legalEntityId: [''],
        // tenantAddressId: [''],
        addressUsage: [''],
        usageReferenceCode: [''],
        premisesZoneReference: [''],
        customerEntryReference: [''],
        latitude: [null],
        longitude: [null],
        geocodeSource: [''],
        geocodeAccuracy: [null],
        attendanceGeofenceRadius: [100],
        serviceAreaRadius: [5],
        stateUtCodeSnapshot: [''],
        districtCodeSnapshot: [''],
        subDistrictCodeSnapshot: [''],
        gstStateCodeSnapshot: [''],
        premisesPossessionType: ['LEASED'],
        possessionValidFrom: [''],
        possessionValidUntil: [''],
        possessionDocumentId: [''],
        localAuthorityApprovalReference: [''],
        effectiveFrom: [''],
        effectiveTo: [''],
        associationStatus: ['ACTIVE'],
        // Usage Flags
        primaryForUsage: [true],
        publicDisplay: [true],
        customerVisitAllowed: [true],
        employeeAttendanceSite: [true],
        collateralHandlingSite: [false],
        collateralStorageSite: [false],
        firstAuctionDistrict: [false],
      }),

      // Section 3: Contact
      contact: this.fb.group({
        // tenantId: [''],
        // legalEntityId: [''],
        // tenantContactId: [''],
        employeeProfileId: [''],
        contactPurpose: [''],
        contactOwnershipType: [''],
        displayName: [''],
        designationLabel: [''],
        landlineCountryCode: ['+91'],
        landlineStdCode: [''],
        landlineNumber: [''],
        extensionNumber: [''],
        tollFreeNumber: [''],
        digitalChannelReference: [''],
        preferredChannel: [''],
        serviceHoursCalendarCode: [''],
        serviceOpenTime: ['09:30'],
        serviceCloseTime: ['18:00'],
        escalationLevel: [''],
        responseSlaMinutes: [30],
        publicationScope: [''],
        processingPurposeCode: [''],
        effectiveFrom: [''],
        effectiveTo: [''],
        contactStatus: ['ACTIVE'],
        // Flags
        afterHours: [false],
        primaryForPurpose: [true],
        publicDisplay: [true],
        personalData: [false],
      }),

      // Section 4: Operational Capability
      capability: this.fb.group({
        // tenantId: [''],
        // legalEntityId: [''],
        capabilityCode: [''],
        capabilityVersion: [''],
        capabilityMode: [''],
        metalScope: [''],
        collateralFormScope: [''],
        customerSegmentScope: [''],
        loanPurposeScope: [''],
        deliveryChannelScope: [''],
        minTotalStaff: [null],
        minQualifiedAssayers: [null],
        minVaultCustodians: [null],
        minAuthorisedApprovers: [null],
        minSecurityStaff: [null],
        minStaffingRule: [''],
        maxSingleTransactionAmount: [null],
        maxDailyTransactionAmount: [null],
        maxDailyTransactionCount: [null],
        maxOutstandingPortfolioAmount: [null],
        maxCollateralPacketCount: [null],
        maxGoldWeightGrams: [null],
        maxSilverWeightGrams: [null],
        maxCashHoldingAmount: [null],
        currencyCode: ['INR'],
        dailyResetTimezone: ['Asia/Kolkata'],
        serviceOpenTime: ['09:30'],
        serviceCloseTime: ['17:30'],
        serviceCutoffTime: ['16:30'],
        minVaultSecurityGrade: [''],
        applicablePolicyCode: [''],
        applicablePolicyVersion: [''],
        registrationEvidenceSetReference: [''],
        readinessAssessmentReference: [''],
        readinessAssessmentDocumentId: [''],
        assessmentOutcome: [''],
        approvalStatus: ['PENDING'],
        effectiveFrom: [''],
        effectiveTo: [''],
        nextReviewDate: [''],
        nextControlTestDueDate: [''],
        conditionsJson: [''],
        // Requirement Flags
        requiresPhysicalBranch: [true],
        requiresEmployeeManned: [true],
        requiresActiveVault: [true],
        requiresDualControl: [true],
        requiresCustomerPresence: [false],
        requiresWitness: [false],
        cctvRequired: [true],
        alarmRequired: [true],
        insuranceRequired: [true],
        fireClearanceRequired: [true],
        businessContinuityRequired: [true],
      }),

      // Section 5: Vault
      vault: this.fb.group({
        // tenantId: [''],
        // legalEntityId: [''],
        vaultCode: [''],
        vaultName: [''],
        vaultType: [''],
        vaultUsageType: [''],
        physicalZoneReference: [''],
        securityClassificationCode: [''],
        assetOwnerType: [''],
        assetRegisterReference: [''],
        manufacturerName: [''],
        modelName: [''],
        manufactureYear: [null],
        installationDate: [''],
        securityGradeCode: [''],
        constructionSpecificationReference: [''],
        certificationType: [''],
        certificationIssuerCode: [''],
        certificationValidFrom: [''],
        certificationValidUntil: [''],
        certificationDocumentId: [''],
        maxPacketCapacity: [null],
        maxGoldWeightGrams: [null],
        maxSilverWeightGrams: [null],
        maxDeclaredValueAmount: [null],
        capacityCurrencyCode: ['INR'],
        operationalReservePercentage: [10],
        minCustodianCount: [2],
        maxConcurrentPersonCount: [3],
        custodyModel: ['DUAL_CUSTODY'],
        accessControlSystemReference: [''],
        accessLogRetentionDays: [365],
        cctvSystemReference: [''],
        cctvRetentionDays: [90],
        alarmSystemReference: [''],
        nextAlarmTestDueDate: [''],
        nextAccessControlTestDueDate: [''],
        nextPreventiveMaintenanceDueDate: [''],
        maintenanceProviderCode: [''],
        nextSecurityInspectionDueDate: [''],
        nextVerificationDueDate: [''],
        vaultStatus: ['ACTIVE'],
        insurerCode: [''],
        insuranceCoverageAmount: [null],
        insuranceCurrencyCode: ['INR'],
        insuranceValidFrom: [''],
        insuranceValidUntil: [''],
        insuranceDocumentId: [''],
        // Security Flags
        fitForGold: [true],
        fitForSilver: [true],
        dualControlRequired: [true],
        timeLockPresent: [true],
        electronicAccessControl: [true],
        cctvCoverage: [true],
        intrusionAlarm: [true],
        panicAlarm: [true],
        tamperSensor: [false],
        fireDetection: [true],
        fireSuppression: [true],
        environmentalMonitoring: [false],
        backupPower: [true],
        insuranceRequired: [true],
      }),
    });
  }

  // Accordion toggle
  protected toggleSection(sectionKey: string): void {
    this.openSections.update((curr) => ({
      ...curr,
      [sectionKey]: !curr[sectionKey],
    }));
  }

  protected expandAll(): void {
    this.openSections.set({
      core: true,
      address: true,
      contact: true,
      capability: true,
      vault: true,
    });
  }

  protected collapseAll(): void {
    this.openSections.set({
      core: false,
      address: false,
      contact: false,
      capability: false,
      vault: false,
    });
  }

  // Section completion calculations
  protected getSectionStatus(
    sectionName: 'core' | 'address' | 'contact' | 'capability' | 'vault',
  ): 'completed' | 'in-progress' | 'pending' {
    if (!this.form) return 'pending';
    const group = this.form.get(sectionName) as FormGroup;
    if (!group) return 'pending';

    const values = group.value;
    const entries = Object.entries(values).filter(([_, val]) => typeof val !== 'boolean');
    const filledCount = entries.filter(
      ([_, val]) => val !== null && val !== undefined && val !== '',
    ).length;

    if (filledCount >= 5) return 'completed';
    if (filledCount > 0 || group.dirty) return 'in-progress';
    return 'pending';
  }

  protected completedCount = computed(() => {
    let count = 0;
    const sections: ('core' | 'address' | 'contact' | 'capability' | 'vault')[] = [
      'core',
      'address',
      'contact',
      'capability',
      'vault',
    ];
    for (const sec of sections) {
      if (this.getSectionStatus(sec) === 'completed') count++;
    }
    return count;
  });

  // Toggle helper for booleans
  protected toggleFlag(groupName: string, controlName: string): void {
    const group = this.form.get(groupName);
    if (!group) return;
    const control = group.get(controlName);
    if (!control) return;
    control.setValue(!control.value);
    control.markAsDirty();
  }

  // Chip Tag Management
  protected addCoreLanguage(): void {
    const tag = this.newCoreLang.trim();
    if (tag && !this.coreSupportedLanguages().includes(tag)) {
      this.coreSupportedLanguages.update((list) => [...list, tag]);
      this.newCoreLang = '';
    }
  }

  protected removeCoreLanguage(tag: string): void {
    this.coreSupportedLanguages.update((list) => list.filter((t) => t !== tag));
  }

  protected addWeeklyClosedDay(): void {
    const day = this.newWeeklyClosedDay.trim();
    if (day && !this.coreWeeklyClosedDays().includes(day)) {
      this.coreWeeklyClosedDays.update((list) => [...list, day]);
      this.newWeeklyClosedDay = '';
    }
  }

  protected removeWeeklyClosedDay(day: string): void {
    this.coreWeeklyClosedDays.update((list) => list.filter((d) => d !== day));
  }

  protected addContactLanguage(): void {
    const tag = this.newContactLang.trim();
    if (tag && !this.contactSupportedLanguages().includes(tag)) {
      this.contactSupportedLanguages.update((list) => [...list, tag]);
      this.newContactLang = '';
    }
  }

  protected removeContactLanguage(tag: string): void {
    this.contactSupportedLanguages.update((list) => list.filter((t) => t !== tag));
  }

  protected addRegulatoryCode(): void {
    const code = this.newRegulatoryCode.trim();
    if (code && !this.capabilityRegulatoryCodes().includes(code)) {
      this.capabilityRegulatoryCodes.update((list) => [...list, code]);
      this.newRegulatoryCode = '';
    }
  }

  protected removeRegulatoryCode(code: string): void {
    this.capabilityRegulatoryCodes.update((list) => list.filter((c) => c !== code));
  }

  // Auto-save simulation
  private startAutoSaveTimer(): void {
    this.autoSaveInterval = setInterval(() => {
      this.lastSavedTime.set(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      );
    }, 60000);
  }

  // Action Buttons
  // Previous standalone-only Cancel handler:
  // protected onCancel(): void {
  //   this.router.navigate(['/maintenance']);
  // }

  // Supports both embedded Cancel callback (for Branch Management) and standalone /maintenance navigation:
  protected onCancel(): void {
    if (this.embedded()) {
      this.cancelled.emit();
      return;
    }
    this.router.navigate(['/maintenance']);
  }

  protected onSaveDraft(): void {
    const payload = this.preparePayload();
    try {
      localStorage.setItem('mulyank_branch_registration_draft', JSON.stringify(payload));
      this.showToast('Branch registration draft saved successfully.', 'success');
      this.lastSavedTime.set('Just now');
    } catch (e) {
      this.showToast('Failed to save draft locally.', 'error');
    }
  }

  // Previous create-only Submit handler:
  // protected onSubmit(): void {
  //   if (this.form.invalid) {
  //     this.form.markAllAsTouched();
  //     this.showToast('Please verify all mandatory fields before submission.', 'error');
  //     return;
  //   }
  //
  //   const payload = this.preparePayload();
  //   this.http
  //     .post<Record<string, any>>(`${getAppEnv().apiBaseUrl}${API_ENDPOINTS.BRANCHES.REGISTER}`, payload)
  //     .subscribe({
  //       next: () => {
  //         localStorage.removeItem('mulyank_branch_registration_draft');
  //         this.showToast('Branch registered and persisted to database successfully!', 'success');
  //         this.lastSavedTime.set('Saved just now');
  //       },
  //       error: (err) => {
  //         this.showToast(
  //           err?.error?.detail || err?.error?.message || 'Failed to register branch.',
  //           'error'
  //         );
  //       },
  //     });
  // }

  // Supports both Create (POST /api/v3/branches/register) and Edit (PUT /api/v3/branches/:id) modes:
  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.showToast('Please verify all mandatory fields before submission.', 'error');
      return;
    }

    const editId = this.editingBranchId();
    const payload = this.preparePayload();

    if (editId) {
      const updatePayload = this.buildUpdatePayload(payload);
      this.http
        .put<Record<string, any>>(`${getAppEnv().apiBaseUrl}${API_ENDPOINTS.BRANCHES.BY_ID(editId)}`, updatePayload)
        .subscribe({
          next: () => {
            this.showToast('Branch updated successfully!', 'success');
            this.lastSavedTime.set('Updated just now');
            this.saved.emit();
          },
          error: (err) => {
            this.showToast(
              err?.error?.detail || err?.error?.message || 'Failed to update branch.',
              'error'
            );
          },
        });
      return;
    }

    this.http
      .post<Record<string, any>>(`${getAppEnv().apiBaseUrl}${API_ENDPOINTS.BRANCHES.REGISTER}`, payload)
      .subscribe({
        next: () => {
          localStorage.removeItem('mulyank_branch_registration_draft');
          this.showToast('Branch registered and persisted to database successfully!', 'success');
          this.lastSavedTime.set('Saved just now');
          this.saved.emit();
        },
        error: (err) => {
          this.showToast(
            err?.error?.detail || err?.error?.message || 'Failed to register branch.',
            'error'
          );
        },
      });
  }

  private populateFromBranch(b: Record<string, any>): void {
    this.initForm();
    const branchTypeMap: Record<string, string> = {
      BRANCH: 'FULL_SERVICE_BRANCH',
      REGIONAL: 'FULL_SERVICE_BRANCH',
      SERVICE_CENTER: 'EXTENSION_COUNTER',
      VIRTUAL: 'MOBILE_UNIT',
    };
    const rawType = String(b['branch_type'] || 'FULL_SERVICE_BRANCH');
    const mappedType = branchTypeMap[rawType] ?? rawType;

    this.form.patchValue({
      core: {
        branchCode: b['branch_code'] ?? '',
        branchName: b['branch_name'] ?? '',
        branchType: mappedType,
        regionCode: b['region_code'] ?? '',
        rbiBranchReference: b['rbi_branch_code'] ?? '',
        bankIfscCode: b['ifsc_code'] ?? '',
        stateUtCode: b['state'] ?? '',
        districtCode: b['city'] ?? '',
        operationalStatus: b['status'] ?? 'ACTIVE',
      },
      address: {
        addressUsage: b['address_line1'] ?? '',
        stateUtCodeSnapshot: b['state'] ?? '',
        districtCodeSnapshot: b['city'] ?? '',
      },
      contact: {
        digitalChannelReference: b['contact_email'] ?? '',
        landlineNumber: b['contact_phone'] ?? '',
      },
      capability: {
        maxCashHoldingAmount: b['daily_cash_limit'] ?? null,
        maxSingleTransactionAmount: b['max_loan_sanction_limit'] ?? null,
        requiresActiveVault: b['has_vault'] ?? true,
        cctvRequired: b['cctv_installed'] ?? true,
      },
      vault: {
        maxGoldWeightGrams:
          b['vault_capacity_kg'] !== undefined && b['vault_capacity_kg'] !== null
            ? Number(b['vault_capacity_kg']) * 1000
            : null,
        cctvCoverage: b['cctv_installed'] ?? true,
      },
    });

    const id = b['id'] ? String(b['id']) : '';
    if (id) {
      this.http
        .get<Record<string, any>>(`${getAppEnv().apiBaseUrl}${API_ENDPOINTS.BRANCHES.FULL(id)}`)
        .pipe(catchError(() => of(null)))
        .subscribe((full) => {
          if (!full) return;
          const payload = full['branch'] ?? full;
          if (payload['core'] || payload['address'] || payload['contact'] || payload['capability'] || payload['vault']) {
            this.form.patchValue({
              ...(payload['core'] ? { core: payload['core'] } : {}),
              ...(payload['address'] ? { address: payload['address'] } : {}),
              ...(payload['contact'] ? { contact: payload['contact'] } : {}),
              ...(payload['capability'] ? { capability: payload['capability'] } : {}),
              ...(payload['vault'] ? { vault: payload['vault'] } : {}),
            });
          }
        });
    }
  }

  private buildUpdatePayload(fullPayload: Record<string, any>): Record<string, any> {
    const core = (fullPayload['core'] ?? {}) as Record<string, any>;
    const address = (fullPayload['address'] ?? {}) as Record<string, any>;
    const contact = (fullPayload['contact'] ?? {}) as Record<string, any>;
    const capability = (fullPayload['capability'] ?? {}) as Record<string, any>;
    const vault = (fullPayload['vault'] ?? {}) as Record<string, any>;

    return {
      ...fullPayload,
      branch_code: core['branchCode'] ?? '',
      branch_name: core['branchName'] ?? '',
      branch_type: core['branchType'] ?? 'FULL_SERVICE_BRANCH',
      region_code: core['regionCode'] ?? '',
      rbi_branch_code: core['rbiBranchReference'] ?? '',
      ifsc_code: core['bankIfscCode'] ?? '',
      address_line1: address['addressUsage'] ?? '',
      city: core['districtCode'] || address['districtCodeSnapshot'] || '',
      state: core['stateUtCode'] || address['stateUtCodeSnapshot'] || '',
      contact_phone: contact['landlineNumber'] ?? '',
      contact_email: contact['digitalChannelReference'] ?? '',
      daily_cash_limit: Number(capability['maxCashHoldingAmount'] ?? 500000),
      max_loan_sanction_limit: Number(capability['maxSingleTransactionAmount'] ?? 2500000),
      vault_capacity_kg: vault['maxGoldWeightGrams'] ? Number(vault['maxGoldWeightGrams']) / 1000 : 0,
      has_vault: Boolean(capability['requiresActiveVault']),
      cctv_installed: Boolean(capability['cctvRequired'] ?? vault['cctvCoverage']),
      xrf_machine: Boolean(this.initialBranch()?.['xrf_machine'] ?? true),
    };
  }

  private preparePayload(): Record<string, unknown> {
    return {
      ...this.form.value,
      coreSupportedLanguages: this.coreSupportedLanguages(),
      coreWeeklyClosedDays: this.coreWeeklyClosedDays(),
      contactSupportedLanguages: this.contactSupportedLanguages(),
      capabilityRegulatoryCodes: this.capabilityRegulatoryCodes(),
      timestamp: new Date().toISOString(),
    };
  }

  private showToast(text: string, type: 'success' | 'info' | 'error'): void {
    this.toastMessage.set({ text, type });
    setTimeout(() => {
      this.toastMessage.set(null);
    }, 4000);
  }
}
