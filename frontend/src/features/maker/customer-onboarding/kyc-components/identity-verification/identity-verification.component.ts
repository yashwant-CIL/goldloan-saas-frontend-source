import {
  ChangeDetectionStrategy,
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
} from '@angular/core';
import {
  ControlContainer,
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';
import { NgClass } from '@angular/common';

import {
  InfoBoxComponent,
  InfoItem,
} from '../../../../../shared/components/molecules/info-box/info-box.component';
import { UploadinputComponent } from '../../../../../shared/components/atomic/uploadinput/uploadinput.component';
import { IMAGES } from '../../../../../utils/images.constants';

@Component({
  selector: 'app-identity-verification',
  standalone: true,
  imports: [InfoBoxComponent, ReactiveFormsModule, NgClass, UploadinputComponent],
  templateUrl: './identity-verification.component.html',
  styleUrl: './identity-verification.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
})
export class IdentityVerificationComponent {
  private controlContainer = inject(ControlContainer, {
    optional: true,
    skipSelf: true,
  });

  private fallbackForm = new FormGroup({
    identityVerification: new FormGroup({
      aadhaar: new FormGroup({
        number: new FormControl(''),
        verified: new FormControl(false),
        holderName: new FormControl(''),
        document: new FormControl(null),
      }),
      pan: new FormGroup({
        number: new FormControl(''),
        verified: new FormControl(false),
        holderName: new FormControl(''),
        document: new FormControl(null),
      }),
    }),
  });
  @Input() formGroupKey: string = 'identityVerification';

  @Output() verifyAadhaar = new EventEmitter<void>();
  @Output() verifyPan = new EventEmitter<void>();
  @Output() vefifyProfille = new EventEmitter<string>();
  img = IMAGES;

  // ================= FORM ACCESS =================

  get form(): FormGroup | null {
    return (this.controlContainer?.control as FormGroup) || this.fallbackForm;
  }

  get identityForm(): FormGroup {
    const group = this.form?.get(this.formGroupKey);

    if (!group) {
      throw new Error(`FormGroup '${this.formGroupKey}' not found`);
    }

    return group as FormGroup;
  }

  get aadhaar(): FormGroup {
    return this.identityForm.get('aadhaar') as FormGroup;
  }

  get pan(): FormGroup {
    return this.identityForm.get('pan') as FormGroup;
  }

  // ================= UI DATA =================

  panVerificationTips: InfoItem[] = [
    {
      text: "Upload your PAN card first and we'll automatically extract and fill the PAN number for you.",
    },
  ];

  aadhaarVerificationTips: InfoItem[] = [
    { text: 'Ensure all digits are clearly visible' },
    { text: 'Upload both front and back sides' },
    { text: 'Document should not be expired' },
  ];

  // ================= EVENTS =================

  verifyAadhaarClick(feild: string) {
    this.verifyAadhaar.emit();
    this.vefifyProfille.emit(feild);
  }

  verifyPanClick(feild: string) {
    this.verifyPan.emit();
    this.vefifyProfille.emit(feild);
  }
}
