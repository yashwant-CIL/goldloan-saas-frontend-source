import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import {
  ControlContainer,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  FormControl,
} from '@angular/forms';

import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../../utils/images.constants';

// ================= MODEL =================
export interface ContactInfoModel {
  mobileNumber: string | null;
  alternateMobile: string | null;
  email: string | null;
}

export type FormMode = 'create' | 'edit' | 'view';

@Component({
  selector: 'app-contact-info',
  standalone: true,
  imports: [ReactiveFormsModule, InputboxComponent, ButtonComponent],
  templateUrl: './contact-info.component.html',
  styleUrls: ['./contact-info.component.scss'],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
})
export class ContactInfoComponent implements OnInit, OnChanges {
  img = IMAGES;

  // ================= INPUTS =================
  @Input() formGroupKey: string = 'contactInformation';
  @Input() data: ContactInfoModel | null = null;
  @Input() mode: FormMode = 'create'; //  CRUD MODE

  // ================= OUTPUT =================
  @Output() valueChange = new EventEmitter<ContactInfoModel>();

  private controlContainer = inject(ControlContainer, { optional: true, skipSelf: true });

  // ================= FALLBACK FORM =================
  private fallbackForm = new FormGroup({
    contactInformation: this.createContactForm(),
  });

  // ================= GETTERS =================
  get form(): FormGroup {
    return (this.controlContainer?.control as FormGroup) ?? this.fallbackForm;
  }

  get contactForm(): FormGroup {
    return this.form.get(this.formGroupKey) as FormGroup;
  }

  // ================= LIFECYCLE =================
  ngOnInit(): void {
    this.initForm();
    this.listenChanges();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.patchData();
    }

    if (changes['mode']) {
      this.applyMode();
    }
  }

  // ================= FORM CREATION =================
  private createContactForm(): FormGroup {
    return new FormGroup({
      mobileNumber: new FormControl<string | null>(''),
      alternateMobile: new FormControl<string | null>(''),
      email: new FormControl<string | null>(''),
    });
  }

  private initForm(): void {
    this.patchData();
    this.applyMode();
  }

  // ================= PATCH =================
  private patchData(): void {
    if (!this.data || !this.contactForm) return;

    this.contactForm.patchValue({
      mobileNumber: this.data.mobileNumber ?? '',
      alternateMobile: this.data.alternateMobile ?? '',
      email: this.data.email ?? '',
    });
  }

  // ================= MODE HANDLING =================
  private applyMode(): void {
    if (!this.contactForm) return;

    if (this.mode === 'view') {
      this.contactForm.disable({ emitEvent: false });
    } else {
      this.contactForm.enable({ emitEvent: false });
    }
  }

  // ================= VALUE EMIT =================
  private listenChanges(): void {
    this.contactForm.valueChanges.subscribe((value) => {
      this.valueChange.emit(value as ContactInfoModel);
    });
  }

  // ================= PUBLIC API =================
  getValue(): ContactInfoModel {
    return this.contactForm.getRawValue() as ContactInfoModel;
  }

  setValue(data: ContactInfoModel): void {
    this.contactForm.patchValue(data);
  }

  reset(): void {
    this.contactForm.reset();
  }
}
