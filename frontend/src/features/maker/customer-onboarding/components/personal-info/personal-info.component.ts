import { ChangeDetectionStrategy, Component, inject, Input, OnInit } from '@angular/core';
import {
  ControlContainer,
  FormGroupDirective,
  FormGroup,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import {
  DropdownComponent,
  DropdownOption,
} from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { CustomValidators } from '../../../../../utils/common-validators.components';

interface PersonalInfoModel {
  first_name: string;
  sur_name: string;
  fathers_name: string;
  mothers_name: string;
  gender: string;
  dob: string;
  age: number | null;
  marital_status: string;
}

@Component({
  selector: 'app-personal-info',
  standalone: true,
  imports: [InputboxComponent, DropdownComponent, ReactiveFormsModule],
  templateUrl: './personal-info.component.html',
  styleUrls: ['./personal-info.component.scss'],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonalInfoComponent implements OnInit {
  // ================= INPUTS =================
  @Input() formGroupKey: string = 'personalInformation';
  @Input() data: Partial<PersonalInfoModel> | null = null;
  @Input() mode: 'create' | 'edit' | 'view' = 'create';

  // ================= INJECTION =================
  private controlContainer = inject(ControlContainer, {
    optional: true,
    skipSelf: true,
  });

  // ================= FALLBACK FORM (WITH CONTROLS) =================
  private fallbackForm = new FormGroup({
    personalInformation: new FormGroup({
      first_name: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[A-Za-z]+$/),
        Validators.minLength(2),
        Validators.maxLength(30),
      ]),
      sur_name: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[A-Za-z]+$/),
        Validators.minLength(2),
        Validators.maxLength(30),
      ]),
      fathers_name: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[A-Za-z ]+$/),
        Validators.minLength(3),
        Validators.maxLength(50),
      ]),
      mothers_name: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[A-Za-z ]+$/),
        Validators.minLength(3),
        Validators.maxLength(50),
      ]),
      gender: new FormControl('', [Validators.required]),
      dob: new FormControl('', [Validators.required]),
      age: new FormControl(null),
      marital_status: new FormControl('', [Validators.required]),
    }),
  });

  // ================= FORM GETTERS =================
  get form(): FormGroup {
    return (this.controlContainer?.control as FormGroup) || this.fallbackForm;
  }

  get personalInformation(): FormGroup {
    return this.form.get(this.formGroupKey) as FormGroup;
  }

  // ================= DROPDOWN OPTIONS =================
  genderOptions: DropdownOption[] = [
    { label: 'Male', value: 'MALE' },
    { label: 'Female', value: 'FEMALE' },
    { label: 'Other', value: 'OTHER' },
  ];

  maritalStatusOptions: DropdownOption[] = [
    { value: 'SINGLE', label: 'Single' },
    { value: 'MARRIED', label: 'Married' },
    { value: 'DIVORCED', label: 'Divorced' },
    { value: 'WIDOWED', label: 'Widowed' },
    { value: 'SEPARATED', label: 'Separated' },
  ];

  // ================= LIFECYCLE =================
  ngOnInit(): void {
    this.patchData();
    this.applyMode();
    this.initDerivedValues();
  }

  // ================= PATCH DATA =================
  private patchData(): void {
    if (this.data && this.personalInformation) {
      this.personalInformation.patchValue(this.data, { emitEvent: false });
    }
  }

  // ================= MODE HANDLING =================
  private applyMode(): void {
    if (this.mode === 'view') {
      this.personalInformation.disable({ emitEvent: false });
    }
  }

  // ================= AGE LOGIC =================
  calculateAge(): void {
    const dob = this.personalInformation.get('dob')?.value;

    if (!dob) {
      this.personalInformation.get('age')?.setValue(null, { emitEvent: false });
      return;
    }

    const today = new Date();
    const birthDate = new Date(dob);

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    if (age < 0) age = 0;
    this.personalInformation.get('age')?.setValue(age, { emitEvent: false });
    if (age < 18) {
      this.personalInformation.get('dob')?.setErrors({ underAge: true });
    } else {
      this.personalInformation.get('dob')?.setErrors(null);
    }
  }

  private initDerivedValues(): void {
    if (this.personalInformation.get('dob')?.value) {
      this.calculateAge();
    }
  }

  // ================= ERROR HANDLING =================
  labels: Record<string, string> = {
    first_name: 'First Name',
    sur_name: 'Surname',
    fathers_name: "Father's Name",
    mothers_name: 'Mother Name',
    gender: 'Gender',
    dob: 'Date of Birth',
    age: 'Age',
    marital_status: 'Marital Status',
  };

  getError(controlName: string): string | boolean {
    const label = this.labels[controlName] ?? controlName;
    return CustomValidators.getError(this.personalInformation.get(controlName), label);
  }
}
