import { ChangeDetectionStrategy, Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  ControlContainer,
  FormArray,
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../../utils/images.constants';

interface BankData {
  type?: string | null;
  bank_account_number?: string | null;
  ifsc_code?: string | null;
  bank_name?: string | null;
  branch_name?: string | null;
  account_holder_name?: string | null;
  account_type?: string | null;
}

@Component({
  selector: 'app-banking-details',
  standalone: true,
  imports: [CommonModule, InputboxComponent, ReactiveFormsModule],
  templateUrl: './banking-details.component.html',
  styleUrl: './banking-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BankingDetailsComponent implements OnInit {
  // ================= INPUTS =================
  @Input() formGroupKey: string = 'bankDetails';
  @Input() mode: 'create' | 'edit' | 'view' = 'create';
  @Input() group?: FormGroup;
  @Input() initialData?: {
    primaryBank?: BankData;
    additionalBanks?: BankData[];
  };

  private controlContainer = inject(ControlContainer, { optional: true, skipSelf: true });
  img = IMAGES;
  // ================= FALLBACK FORM =================
  private fallbackForm = new FormGroup({
    bankDetails: new FormGroup({
      primaryBank: this.createBankGroup(),
      additionalBanks: new FormArray<FormGroup>([]),
    }),
  });

  // ================= GETTERS =================
  private get form(): FormGroup {
    // 1️ Use @Input() group if provided
    if (this.group) {
      return this.group;
    }
    // 2️ Use parent FormGroup via ControlContainer if available
    const parentGroup = this.controlContainer?.control as FormGroup | null;
    if (parentGroup) {
      return parentGroup;
    }
    // 3️ Fallback to standalone form
    return this.fallbackForm;
  }

  // get form(): FormGroup {
  //     return (this.controlContainer?.control as FormGroup) || this.fallbackForm;
  //   }

  // get bankDetails(): FormGroup {
  //   if (this.group) return this.group;

  //   if (this.formGroupKey && this.form.contains(this.formGroupKey)) {
  //     return this.form.get(this.formGroupKey) as FormGroup;
  //   }
  //   return this.fallbackForm.get('bankDetails') as FormGroup;
  // }

  // get bankDetails(): FormGroup {
  //   return this.form.get(this.formGroupKey) as FormGroup;
  // }

  get bankDetails(): FormGroup {
    if (!this.group) {
      // fallback: parent or local fallback
      const parentForm = this.controlContainer?.control as FormGroup | null;
      return (
        (parentForm?.get(this.formGroupKey) as FormGroup) ||
        (this.fallbackForm.get(this.formGroupKey) as FormGroup)
      );
    }

    // Check if the group contains the key
    if (this.group.get(this.formGroupKey)) {
      return this.group.get(this.formGroupKey) as FormGroup;
    }
    // Otherwise assume the group **is bankDetails itself**
    return this.group;
  }

  get primaryBank(): FormGroup {
    return this.bankDetails.get('primaryBank') as FormGroup;
  }

  get additionalBanks(): FormArray {
    return this.bankDetails.get('additionalBanks') as FormArray;
  }

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  // ================= LIFECYCLE =================
  ngOnInit(): void {
    this.patchInitialData();
    this.handleViewMode();
  }

  // ================= FACTORY =================
  private createBankGroup(): FormGroup {
    return new FormGroup({
      type: new FormControl<string | null>(null),
      bank_account_number: new FormControl<string | null>(null),
      ifsc_code: new FormControl<string | null>(null),
      bank_name: new FormControl<string | null>(null),
      branch_name: new FormControl<string | null>(null),
      account_holder_name: new FormControl<string | null>(null),
      account_type: new FormControl<string | null>(null),
    });
  }

  // ================= PATCH =================
  private patchInitialData(): void {
    if (!this.initialData) return;

    // ===== PRIMARY BANK =====
    if (this.initialData.primaryBank) {
      this.primaryBank.patchValue({
        type: this.initialData.primaryBank.type ?? null,
        bank_account_number: this.initialData.primaryBank.bank_account_number ?? null,
        ifsc_code: this.initialData.primaryBank.ifsc_code ?? null,
        bank_name: this.initialData.primaryBank.bank_name ?? null,
        branch_name: this.initialData.primaryBank.branch_name ?? null,
        account_holder_name: this.initialData.primaryBank.account_holder_name ?? null,
        account_type: this.initialData.primaryBank.account_type ?? null,
      });
    }

    // ===== ADDITIONAL BANKS =====
    if (this.initialData.additionalBanks?.length) {
      this.initialData.additionalBanks.forEach((bank) => {
        const group = this.createBankGroup();

        group.patchValue({
          type: bank.type ?? null,
          bank_account_number: bank.bank_account_number ?? null,
          ifsc_code: bank.ifsc_code ?? null,
          bank_name: bank.bank_name ?? null,
          branch_name: bank.branch_name ?? null,
          account_holder_name: bank.account_holder_name ?? null,
          account_type: bank.account_type ?? null,
        });

        this.additionalBanks.push(group);
      });
    }
  }

  // ================= VIEW MODE =================
  private handleViewMode(): void {
    if (this.isViewMode) {
      this.bankDetails.disable({ emitEvent: false });
    }
  }

  // ================= ACTIONS =================
  addBank(): void {
    this.additionalBanks.push(this.createBankGroup());
  }

  removeBank(index: number): void {
    if (index < 0 || index >= this.additionalBanks.length) return;
    this.additionalBanks.removeAt(index);
  }
}
