import { Component, inject, Input, OnInit } from '@angular/core';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import {
  ControlContainer,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  FormControl,
} from '@angular/forms';

@Component({
  selector: 'app-employee-info',
  standalone: true,
  imports: [InputboxComponent, DropdownComponent, ReactiveFormsModule],
  templateUrl: './employee-info.component.html',
  styleUrl: './employee-info.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
})
export class EmployeeInfoComponent implements OnInit {
  // ================= INJECTION =================
  private controlContainer = inject(ControlContainer, { optional: true, skipSelf: true });

  // ================= INPUTS =================
  @Input() formGroupKey: string = 'employmentInformation';
  @Input() mode: 'create' | 'edit' | 'view' = 'edit';
  @Input() initialData?: {
    occupation_type?: string | null;
    occupation?: string | null;
    company_name?: string | null;
    designation?: string | null;
    total_experience?: string | null;
    education_qualification?: string | null;
  };

  // ================= FALLBACK FORM =================
  private fallbackForm = new FormGroup({
    employmentInformation: new FormGroup({
      occupation_type: new FormControl<string | null>(null),
      occupation: new FormControl<string | null>(null),
      company_name: new FormControl<string | null>(null),
      designation: new FormControl<string | null>(null),
      total_experience: new FormControl<string | null>(null),
      education_qualification: new FormControl<string | null>(null),
    }),
  });

  // ================= DROPDOWNS =================
  OccupationType = [
    { label: 'Salaried', value: 'salaried' },
    { label: 'Self-Employed', value: 'self_employed' },
    { label: 'Business Owner', value: 'business_owner' },
    { label: 'Professional', value: 'professional' },
    { label: 'Farmer', value: 'farmer' },
    { label: 'Daily Wage Worker', value: 'daily_wage_worker' },
    { label: 'Student', value: 'student' },
    { label: 'Homemaker', value: 'homemaker' },
    { label: 'Retired', value: 'retired' },
    { label: 'Unemployed', value: 'unemployed' },
  ];

  Salaried = [
    { label: 'Software Engineer', value: 'software_engineer' },
    { label: 'Teacher', value: 'teacher' },
    { label: 'Bank Employee', value: 'bank_employee' },
    { label: 'Government Employee', value: 'government_employee' },
    { label: 'Private Company Employee', value: 'private_employee' },
  ];

  // ================= GETTERS =================
  get form(): FormGroup {
    return (this.controlContainer?.control as FormGroup) || this.fallbackForm;
  }

  get employeeInfoForm(): FormGroup {
    return this.form.get(this.formGroupKey) as FormGroup;
  }

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  // ================= LIFECYCLE =================
  ngOnInit(): void {
    this.patchInitialData();
    this.handleViewMode();
  }

  // ================= PATCH DATA =================
  private patchInitialData(): void {
    if (!this.initialData) return;

    this.employeeInfoForm.patchValue({
      occupation_type: this.initialData.occupation_type ?? null,
      occupation: this.initialData.occupation ?? null,
      company_name: this.initialData.company_name ?? null,
      designation: this.initialData.designation ?? null,
      total_experience: this.initialData.total_experience ?? null,
      education_qualification: this.initialData.education_qualification ?? null,
    });
  }

  // ================= VIEW MODE =================
  private handleViewMode(): void {
    if (this.isViewMode) {
      this.employeeInfoForm.disable({ emitEvent: false });
    }
  }
}
