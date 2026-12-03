import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { CheckboxComponent } from '../../../../shared/components/atomic/checkbox/checkbox.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { CommonModule } from '@angular/common';
import { IMAGES } from '../../../../utils/images.constants';
import { SchemeWizardStateService } from '../../services/scheme-wizard-state.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { DocumentItem } from '../../../loanconfiguration/services/loan-wizard-state.service';

@Component({
  selector: 'app-documnets-configuration',
  standalone: true,
  imports: [CommonModule, CardComponent, CheckboxComponent, DropdownComponent, ButtonComponent],
  templateUrl: './documnets-configuration.component.html',
  styleUrl: './documnets-configuration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumnetsConfigurationComponent implements OnInit {
  img = IMAGES;
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private stateService = inject(SchemeWizardStateService);
  private toast = inject(ToastService);

  sections: Record<string, DocumentItem[]> = {
    identity: [
      { key: 'aadhaar', label: 'Aadhaar Card', required: true, value: true },
      { key: 'pan', label: 'PAN', required: true, value: true },
      { key: 'passport', label: 'Passport', required: false, value: false },
      { key: 'voterId', label: 'Voter ID', required: false, value: false },
    ],
    address: [
      { key: 'utilityBill', label: 'Utility Bill', required: true, value: false },
      { key: 'rentalAgreement', label: 'Rental Agreement', required: false, value: false },
      { key: 'bankStatement', label: 'Bank Statement', required: false, value: false },
    ],
    income: [
      { key: 'salarySlip', label: 'Salary Slips (3 months)', required: true, value: true },
      { key: 'bankStatements', label: 'Bank Statements (6 months)', required: true, value: true },
      { key: 'itr', label: 'ITR (2 years)', required: false, value: false },
    ],
    collateral: [
      { key: 'goldCertificate', label: 'Gold Purity Certificate', required: true, value: true },
      { key: 'purchaseInvoice', label: 'Purchase Invoice', required: true, value: true },
      { key: 'insurancePolicy', label: 'Insurance Policy', required: false, value: false },
    ],
  };

  identityOptions: DocumentItem[] = [
    { key: 'drivingLicense', label: 'Driving License', required: false, value: false },
    { key: 'nationalId', label: 'National ID', required: false, value: false },
  ];

  addressOptions: DocumentItem[] = [
    { key: 'aadhaarLetter', label: 'Aadhaar Letter', required: false, value: false },
    { key: 'rentReceipt', label: 'Rent Receipt', required: false, value: false },
  ];

  incomeOptions: DocumentItem[] = [
    { key: 'bonusSlip', label: 'Bonus Slip', required: false, value: false },
  ];

  collateralOptions: DocumentItem[] = [
    { key: 'mortgageDoc', label: 'Mortgage Document', required: false, value: false },
  ];

  ngOnInit(): void {
    const saved = this.stateService.getDocumentsData();
    if (saved?.sections) {
      this.sections = { ...saved.sections };
    }
  }

  onCheckboxChange(doc: DocumentItem, checked: boolean | unknown): void {
    doc.value = typeof checked === 'boolean' ? checked : false;
  }

  addDocument(section: string, event?: DocumentItem | unknown): void {
    if (!this.isDocumentItem(event)) return;
    const doc = event;
    if (this.sections[section].some((d) => d.key === doc.key)) return;
    this.sections = {
      ...this.sections,
      [section]: [...this.sections[section], { ...doc, value: true }],
    };
  }

  private isDocumentItem(value: unknown): value is DocumentItem {
    return typeof value === 'object' && value !== null && 'key' in value && 'label' in value;
  }

  getPayload(): Record<string, Record<string, boolean>> {
    const payload: Record<string, Record<string, boolean>> = {};
    Object.keys(this.sections).forEach((section) => {
      payload[section] = {};
      this.sections[section].forEach((doc) => {
        payload[section][doc.key] = doc.value;
      });
    });
    return payload;
  }

  validateRequiredDocuments(): boolean {
    let isValid = true;
    Object.keys(this.sections).forEach((section) => {
      const missing = this.sections[section].filter((doc) => doc.required && !doc.value);
      if (missing.length > 0) isValid = false;
    });
    return isValid;
  }

  save(): void {
    if (!this.validateRequiredDocuments()) {
      this.toast.error('Please check all required documents before saving.');
      return;
    }
    this.stateService.setDocumentsData({
      sections: this.sections,
      formValue: this.getPayload(),
    });
    void this.router.navigate(['../scheme-penal-charges'], { relativeTo: this.route });
  }
}
