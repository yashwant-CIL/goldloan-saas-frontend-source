import { Component, inject, Input } from '@angular/core';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  ControlContainer,
  FormBuilder,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';

@Component({
  selector: 'app-source-and-assignment',
  standalone: true,
  imports: [DropdownComponent, InputboxComponent, ReactiveFormsModule],
  templateUrl: './source-and-assignment.component.html',
  styleUrl: './source-and-assignment.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
})
export class SourceAndAssignmentComponent {
  @Input() formGroupKey: string = 'channelInformation';
  private controlContainer = inject(ControlContainer, { optional: true, skipSelf: true });

  private fb = inject(FormBuilder);
  private fallbackForm = this.fb.group({
    channelInformation: this.fb.group({
      source: [null],
      branch: [''],
    }),
  });
  sourceOptions = [
    { label: 'Walk-in', value: 'walk_in' },
    { label: 'Website', value: 'website' },
    { label: 'Mobile App', value: 'mobile_app' },
    { label: 'Phone Call', value: 'phone_call' },
    { label: 'Email', value: 'email' },
    { label: 'Social Media', value: 'social_media' },
    { label: 'Advertisement', value: 'advertisement' },
    { label: 'Referral', value: 'referral' },
    { label: 'Partner / Agent', value: 'partner_agent' },
    { label: 'Campaign', value: 'campaign' },
  ];

  priorityOptions = [
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
    { label: 'Urgent', value: 'urgent' },
  ];
  get form(): FormGroup {
    return (this.controlContainer?.control as FormGroup) || this.fallbackForm;
  }
  get channelInformation(): FormGroup {
    return this.form.get(this.formGroupKey) as FormGroup;
  }
}
