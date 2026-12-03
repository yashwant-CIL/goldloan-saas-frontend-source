import { Component, OnInit, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { InputboxComponent } from '../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../shared/components/atomic/dropdowns/dropdown.component';
import { ToggleswitchComponent } from '../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { CardComponent } from '../../../shared/components/molecules/cards/card.component';
import { DateinputComponent } from '../../../shared/components/atomic/dateinput/dateinput.component';
import {
  UploadFile,
  UploadinputComponent,
} from '../../../shared/components/atomic/uploadinput/uploadinput.component';
import { CheckboxComponent } from '../../../shared/components/atomic/checkbox/checkbox.component';
import { ButtonComponent } from '../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../utils/images.constants';
import { PermissionService } from '../../../core/auth/permission.service';
import { ToastService } from '../../../shared/services/toast.service';
import { API_ENDPOINTS } from '../../../app/core/api/api.config';
import { getAppEnv } from '../../../app/core/config/app-env';

interface DropdownOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-employee-registration',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputboxComponent,
    DropdownComponent,
    ToggleswitchComponent,
    CardComponent,
    DateinputComponent,
    UploadinputComponent,
    CheckboxComponent,
    ButtonComponent,
  ],
  templateUrl: './employee-registration.component.html',
  styleUrl: './employee-registration.component.scss',
})
export class EmployeeRegistrationComponent implements OnInit {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);
  private permissionService = inject(PermissionService);
  private toast = inject(ToastService);

  private readonly apiBase = getAppEnv().apiBaseUrl;

  IMAGES = IMAGES;

  // ─── Forms ───
  identityForm!: FormGroup;
  permanentAddressForm!: FormGroup;
  currentAddressForm!: FormGroup;
  contactForm!: FormGroup;
  professionalForm!: FormGroup;
  academicForm!: FormGroup;
  payrollForm!: FormGroup;
  complianceForm!: FormGroup;

  // Embedded mode inputs/outputs for AdminUserManagementComponent (+ Add User) integration:
  readonly embedded = input<boolean>(false);
  readonly saved = output<void>();
  readonly cancelled = output<void>();

  sameAsAbove = false;
  employeeActive = true;
  isSubmitting = false;

  // Verification & Document state
  bankEmailVerified = false;
  panVerified = false;
  aadhaarVerified = false;
  photoUrl = '';
  degreeCertificateName = '';
  criminalDisclosureDocName = '';
  conflictOfInterestDocName = '';

  // ─── Dropdown Options ───
  genders: DropdownOption[] = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
    { label: 'Other', value: 'other' },
  ];

  nationalities: DropdownOption[] = [{ label: 'Indian', value: 'indian' }];

  countries: DropdownOption[] = [
    { label: 'India', value: 'india' },
    { label: 'United States', value: 'us' },
    { label: 'United Kingdom', value: 'uk' },
  ];

  states: DropdownOption[] = [
    { label: 'Maharashtra', value: 'maharashtra' },
    { label: 'Karnataka', value: 'karnataka' },
    { label: 'Delhi', value: 'delhi' },
  ];

  districts: DropdownOption[] = [
    { label: 'Mumbai Suburban', value: 'mumbai_suburban' },
    { label: 'Pune', value: 'pune' },
  ];

  departments: DropdownOption[] = [
    { label: 'Retail Banking', value: 'retail_banking' },
    { label: 'Corporate Loans', value: 'corporate_loans' },
    { label: 'Compliance', value: 'compliance' },
    { label: 'Operations', value: 'operations' },
  ];

  designations: DropdownOption[] = [
    { label: 'Maker', value: 'Maker' },
    { label: 'Checker', value: 'Checker' },
    { label: 'Product Manager', value: 'Product Manager' },
  ];

  reportingManagers: DropdownOption[] = [
    { label: 'Amit Sharma (CEO)', value: 'amit_sharma' },
    { label: 'Priya Patel (CTO)', value: 'priya_patel' },
    { label: 'Rajesh Mehta (CFO)', value: 'rajesh_mehta' },
    { label: 'Deepa Nair (COO)', value: 'deepa_nair' },
  ];

  qualifications: DropdownOption[] = [
    { label: 'Bachelors', value: 'bachelors' },
    { label: 'Masters', value: 'masters' },
    { label: 'PhD', value: 'phd' },
    { label: 'Diploma', value: 'diploma' },
  ];

  taxRegimes: DropdownOption[] = [
    { label: 'New Tax Regime (Default)', value: 'new' },
    { label: 'Old Tax Regime', value: 'old' },
  ];

  isReadOnly = false;

  ngOnInit(): void {
    this.initForms();
    this.applyPermissions();
    this.loadTenantLookups();
  }

  private applyPermissions(): void {
    const canCreate = this.permissionService.hasAction('employee-registration', 'create');
    const canEdit = this.permissionService.hasAction('employee-registration', 'edit');

    if (!canCreate && !canEdit) {
      this.isReadOnly = true;
      const allForms = [
        this.identityForm,
        this.permanentAddressForm,
        this.currentAddressForm,
        this.contactForm,
        this.professionalForm,
        this.academicForm,
        this.payrollForm,
        this.complianceForm,
      ];
      allForms.forEach((form) => form.disable());
    }
  }

  private initForms(): void {
    const randomEmpId = `EMP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    this.identityForm = this.fb.group({
      firstName: ['', Validators.required],
      middleName: [''],
      lastName: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      gender: ['', Validators.required],
      nationality: ['Indian'],
      mailid: ['', [Validators.required, Validators.email]],
      panCard: ['', Validators.required],
      aadhaarNumber: ['', Validators.required],
    });

    this.permanentAddressForm = this.fb.group({
      addressLine1: ['', Validators.required],
      addressLine2: [''],
      city: ['', Validators.required],
      country: ['india'],
      state: ['', Validators.required],
      district: [''],
      pinCode: ['', Validators.required],
      landmark: [''],
    });

    this.currentAddressForm = this.fb.group({
      addressLine1: ['', Validators.required],
      addressLine2: [''],
      city: ['', Validators.required],
      country: ['india'],
      state: ['', Validators.required],
      district: [''],
      pinCode: ['', Validators.required],
      landmark: [''],
    });

    this.contactForm = this.fb.group({
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      personalEmail: ['', [Validators.required, Validators.email]],
    });

    this.professionalForm = this.fb.group({
      employeeId: [{ value: randomEmpId, disabled: true }],
      department: ['', Validators.required],
      designation: ['', Validators.required],
      dateOfJoining: ['', Validators.required],
      reportingManager: [''],
    });

    this.academicForm = this.fb.group({
      highestQualification: [''],
      universityName: [''],
      yearOfGraduation: [''],
      bgvStatus: [false],
    });

    const canEditSalary =
      this.permissionService.hasPermission('employee-registration_edit_salary') ||
      this.permissionService.hasModuleAccess('*');

    this.payrollForm = this.fb.group({
      salaryAccountNumber: [{ value: '', disabled: !canEditSalary }],
      ifscCode: [''],
      pfNumber: [''],
      taxRegime: ['new'],
    });

    this.complianceForm = this.fb.group({
      biometricEnrollment: [true],
      confirmCompliance: [false],
    });
  }

  private loadTenantLookups(): void {
    this.http
      .get<Record<string, any>>(`${this.apiBase}${API_ENDPOINTS.MEMBERS.MANAGERS}`)
      .subscribe({
        next: (res) => {
          const mgrs = Array.isArray(res?.['managers']) ? res['managers'] : [];
          if (mgrs.length > 0) {
            const dynamicOpts: DropdownOption[] = mgrs.map((m: Record<string, any>) => ({
              label: `${m['name'] || m['employeeId']} (${m['designation'] || 'Staff'})`,
              value: String(m['id'] || m['employeeId'] || ''),
            }));
            this.reportingManagers = dynamicOpts;
          }
        },
        error: () => {
          // Keep default fallback reporting managers
        },
      });

    this.loadMasterOptions('country', (opts) => {
      this.countries = this.mergeOptions(this.countries, opts);
    });
    this.loadMasterOptions('state', (opts) => {
      this.states = this.mergeOptions(this.states, opts);
    });
    this.loadMasterOptions('district', (opts) => {
      this.districts = this.mergeOptions(this.districts, opts);
    });
    this.loadMasterOptions('qualification', (opts) => {
      this.qualifications = this.mergeOptions(this.qualifications, opts);
    });
  }

  private loadMasterOptions(masterType: string, apply: (opts: DropdownOption[]) => void): void {
    this.http
      .get<Record<string, any>>(`${this.apiBase}${API_ENDPOINTS.MASTERS.BY_TYPE(masterType)}`)
      .subscribe({
        next: (res) => {
          const items = Array.isArray(res?.['items']) ? res['items'] : [];
          const opts: DropdownOption[] = items
            .filter((it: Record<string, any>) => it['item_name'] || it['itemName'])
            .map((it: Record<string, any>) => {
              const name = String(it['item_name'] || it['itemName'] || '');
              const code = String(it['item_code'] || name.toLowerCase().replace(/\s+/g, '_'));
              return { label: name, value: code };
            });
          if (opts.length > 0) {
            apply(opts);
          }
        },
        error: () => {
          // Retain built-in fallback list
        },
      });
  }

  private mergeOptions(existing: DropdownOption[], incoming: DropdownOption[]): DropdownOption[] {
    const seen = new Set(existing.map((o) => o.label.toLowerCase()));
    const combined = [...existing];
    for (const opt of incoming) {
      if (!seen.has(opt.label.toLowerCase())) {
        seen.add(opt.label.toLowerCase());
        combined.push(opt);
      }
    }
    return combined;
  }

  // ─── Verification & Upload Handlers ───
  verifyBankEmail(): void {
    const mailCtrl = this.identityForm.get('mailid');
    const val = String(mailCtrl?.value || '').trim();
    if (!val || mailCtrl?.invalid) {
      mailCtrl?.markAsTouched();
      this.toast.error('Please enter a valid Bank Mail ID first.');
      return;
    }
    this.bankEmailVerified = true;
    this.toast.success(`Bank Mail ID verified: ${val}`);
  }

  verifyPan(): void {
    const panCtrl = this.identityForm.get('panCard');
    const val = String(panCtrl?.value || '')
      .trim()
      .toUpperCase();
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(val)) {
      panCtrl?.markAsTouched();
      this.toast.error('Enter a valid 10-character PAN (e.g. ABCDE1234F).');
      return;
    }
    panCtrl?.setValue(val);
    this.panVerified = true;
    this.toast.success(`PAN verified: ${val}`);
  }

  verifyAadhaar(): void {
    const aadhaarCtrl = this.identityForm.get('aadhaarNumber');
    const digits = String(aadhaarCtrl?.value || '').replace(/\D/g, '');
    if (!/^\d{12}$/.test(digits)) {
      aadhaarCtrl?.markAsTouched();
      this.toast.error('Enter a valid 12-digit Aadhaar Number.');
      return;
    }
    this.aadhaarVerified = true;
    this.toast.success(`Aadhaar verified (ending ${digits.slice(-4)}).`);
  }

  onPhotoSelected(files: UploadFile[]): void {
    const first = files?.[0];
    this.photoUrl = first?.previewUrl || first?.name || '';
  }

  onDegreeSelected(files: UploadFile[]): void {
    const first = files?.[0];
    this.degreeCertificateName = first?.name || '';
  }

  onComplianceDocSelected(kind: 'criminal' | 'conflict', event: Event): void {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) return;
    if (kind === 'criminal') {
      this.criminalDisclosureDocName = file.name;
      this.toast.success(`Uploaded Criminal Record Disclosure: ${file.name}`);
    } else {
      this.conflictOfInterestDocName = file.name;
      this.toast.success(`Uploaded Conflict of Interest disclosure: ${file.name}`);
    }
  }

  // ─── Helpers ───
  getErrorMessage(form: FormGroup, controlName: string): string {
    const control = form.get(controlName);
    if (!control || !control.touched || !control.invalid) return '';
    if (control.errors?.['required']) return 'This field is required';
    if (control.errors?.['email']) return 'Enter a valid email address';
    if (control.errors?.['pattern']) return 'Enter a valid value';
    return 'Invalid value';
  }

  onSameAsAboveChange(checked: boolean): void {
    this.sameAsAbove = checked;
    if (checked) {
      this.currentAddressForm.patchValue(this.permanentAddressForm.value);
    } else {
      this.currentAddressForm.reset();
      this.currentAddressForm.patchValue({ country: 'india' });
    }
  }

  onEmployeeStatusToggle(active: boolean): void {
    this.employeeActive = active;
  }

  private buildPayload(isDraft: boolean): Record<string, unknown> {
    const identityValues = this.identityForm.getRawValue();
    const contactValues = this.contactForm.getRawValue();
    const profValues = this.professionalForm.getRawValue();
    const selectedMgr = this.reportingManagers.find((m) => m.value === profValues.reportingManager);

    const derivedUsername = String(identityValues.mailid || '')
      .trim()
      .split('@')[0]
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '') ||
      `${identityValues.firstName || ''}.${identityValues.lastName || ''}`
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '.');

    return {
      employeeId: profValues.employeeId,
      username: derivedUsername,
      email: identityValues.mailid,
      personalEmail: contactValues.personalEmail,
      name: `${identityValues.firstName || ''} ${identityValues.lastName || ''}`.trim(),
      fullName: `${identityValues.firstName || ''} ${identityValues.lastName || ''}`.trim(),
      roleCode: profValues.designation || 'MAKER',
      roles: profValues.designation ? [profValues.designation] : [],
      access: {
        roles: profValues.designation ? [profValues.designation] : [],
      },
      sameAsAbove: this.sameAsAbove,
      bankEmailVerified: this.bankEmailVerified,
      panVerified: this.panVerified,
      aadhaarVerified: this.aadhaarVerified,
      photoUrl: this.photoUrl,
      degreeCertificateName: this.degreeCertificateName,
      criminalDisclosureDocName: this.criminalDisclosureDocName,
      conflictOfInterestDocName: this.conflictOfInterestDocName,
      reportingManagerName: selectedMgr?.label || profValues.reportingManager || '',
      identity: identityValues,
      permanentAddress: this.permanentAddressForm.getRawValue(),
      currentAddress: this.currentAddressForm.getRawValue(),
      contact: contactValues,
      professional: profValues,
      academic: this.academicForm.getRawValue(),
      payroll: this.payrollForm.getRawValue(),
      compliance: this.complianceForm.getRawValue(),
      isActive: this.employeeActive,
      isDraft,
    };
  }

  // Previous standalone-only Submit handler (always navigated to access-permission-setup):
  // onSubmit(): void {
  //   const allForms = [
  //     this.identityForm,
  //     this.permanentAddressForm,
  //     this.currentAddressForm,
  //     this.contactForm,
  //     this.professionalForm,
  //     this.academicForm,
  //     this.payrollForm,
  //     this.complianceForm,
  //   ];
  //
  //   const allValid = allForms.every((f) => f.valid);
  //   if (!allValid) {
  //     allForms.forEach((f) => f.markAllAsTouched());
  //     this.toast.error('Please fill all required employee registration fields.');
  //     return;
  //   }
  //
  //   if (this.isSubmitting) return;
  //   this.isSubmitting = true;
  //   const payload = this.buildPayload(false);
  //
  //   this.http
  //     .post<Record<string, any>>(`${this.apiBase}${API_ENDPOINTS.MEMBERS.REGISTER_EMPLOYEE}`, payload)
  //     .subscribe({
  //       next: (response) => {
  //         this.isSubmitting = false;
  //         const empId = response?.['employeeId'] || payload['employeeId'];
  //         this.toast.success(`Employee ${empId} registered successfully.`);
  //         void this.router.navigate(['/staff-management/access-permission-setup'], {
  //           queryParams: { employeeId: empId },
  //         });
  //       },
  //       error: (err) => {
  //         this.isSubmitting = false;
  //         const msg =
  //           err?.error?.message || err?.message || 'Failed to register employee. Please verify fields.';
  //         this.toast.error(msg);
  //       },
  //     });
  // }

  // Supports both embedded mode (emits saved for AdminUserManagementComponent) and standalone mode:
  onSubmit(): void {
    const allForms = [
      this.identityForm,
      this.permanentAddressForm,
      this.currentAddressForm,
      this.contactForm,
      this.professionalForm,
      this.academicForm,
      this.payrollForm,
      this.complianceForm,
    ];

    const allValid = allForms.every((f) => f.valid);
    if (!allValid) {
      allForms.forEach((f) => f.markAllAsTouched());
      this.toast.error('Please fill all required employee registration fields.');
      return;
    }

    if (this.isSubmitting) return;
    this.isSubmitting = true;
    const payload = this.buildPayload(false);

    this.http
      .post<Record<string, any>>(`${this.apiBase}${API_ENDPOINTS.MEMBERS.REGISTER_EMPLOYEE}`, payload)
      .subscribe({
        next: (response) => {
          this.isSubmitting = false;
          const empId = response?.['employeeId'] || payload['employeeId'];
          this.toast.success(`Employee ${empId} registered successfully.`);
          if (this.embedded()) {
            this.saved.emit();
            return;
          }
          void this.router.navigate(['/staff-management/access-permission-setup'], {
            queryParams: { employeeId: empId },
          });
        },
        error: (err) => {
          this.isSubmitting = false;
          const msg =
            err?.error?.message || err?.message || 'Failed to register employee. Please verify fields.';
          this.toast.error(msg);
        },
      });
  }

  onSaveDraft(): void {
    if (this.isSubmitting) return;
    this.isSubmitting = true;
    const payload = this.buildPayload(true);

    this.http
      .post<Record<string, any>>(`${this.apiBase}${API_ENDPOINTS.MEMBERS.REGISTER_EMPLOYEE}`, payload)
      .subscribe({
        next: (response) => {
          this.isSubmitting = false;
          const empId = response?.['employeeId'] || payload['employeeId'];
          this.toast.success(`Employee draft ${empId} saved.`);
        },
        error: (err) => {
          this.isSubmitting = false;
          const msg = err?.error?.message || err?.message || 'Failed to save draft.';
          this.toast.error(msg);
        },
      });
  }

  onDiscard(): void {
    const nextEmpId = `EMP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    this.identityForm.reset({ nationality: 'Indian' });
    this.permanentAddressForm.reset({ country: 'india' });
    this.currentAddressForm.reset({ country: 'india' });
    this.contactForm.reset();
    this.professionalForm.reset({ employeeId: nextEmpId });
    this.academicForm.reset({ bgvStatus: false });
    this.payrollForm.reset({ taxRegime: 'new' });
    this.complianceForm.reset({ biometricEnrollment: true, confirmCompliance: false });
    this.sameAsAbove = false;
    this.employeeActive = true;
    this.bankEmailVerified = false;
    this.panVerified = false;
    this.aadhaarVerified = false;
    this.photoUrl = '';
    this.degreeCertificateName = '';
    this.criminalDisclosureDocName = '';
    this.conflictOfInterestDocName = '';
    if (this.embedded()) {
      this.cancelled.emit();
      return;
    }
    this.toast.success('Changes discarded.');
  }
}
