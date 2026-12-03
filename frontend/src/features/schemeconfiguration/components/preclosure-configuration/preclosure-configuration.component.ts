import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { ToggleswitchComponent } from '../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../utils/images.constants';
import { SchemeWizardStateService } from '../../services/scheme-wizard-state.service';
import { PreclosurePayload } from '../../../loanconfiguration/services/loan-wizard-state.service';

@Component({
  selector: 'app-preclosure-configuration',
  standalone: true,
  imports: [
    CardComponent,
    InputboxComponent,
    CommonModule,
    DropdownComponent,
    ToggleswitchComponent,
    ButtonComponent,
  ],
  templateUrl: './preclosure-configuration.component.html',
  styleUrl: './preclosure-configuration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreclosureConfigurationComponent implements OnInit {
  img = IMAGES;
  private router = inject(Router);
  private stateService = inject(SchemeWizardStateService);

  APPLY_LOCKIN_BASED_ON_OPTIONS: DropdownOption[] = [
    { label: 'Disbursement Date', value: 'DISBURSEMENT_DATE' },
    { label: 'Sanction Date', value: 'SANCTION_DATE' },
    { label: 'Loan Start Date', value: 'LOAN_START_DATE' },
    { label: 'Agreement Date', value: 'AGREEMENT_DATE' },
    { label: 'First EMI Date', value: 'FIRST_EMI_DATE' },
  ];

  LOCKIN_PERIOD_TYPE_OPTIONS: DropdownOption[] = [
    { label: 'Days', value: 'DAY' },
    { label: 'Weeks', value: 'WEEK' },
    { label: 'Months', value: 'MONTH' },
    { label: 'Years', value: 'YEAR' },
  ];

  preclosurePayload: PreclosurePayload = {
    basicPolicy: {
      enablePreclosure: true,
      lockInBasedOn: 'DISBURSEMENT_DATE',
      lockInType: 'MONTH',
      lockInValue: '3',
      minimumNotice: '15',
      allowedOnOverdue: false,
      remarks: 'Preclosure allowed only after lock-in period expires',
    },
    chargeConfig: {
      chargeType: 'PERCENTAGE',
      chargeBasedOn: 'PRINCIPAL_OUTSTANDING',
      chargeValue: '2',
      minCharge: '500',
      maxCharge: '5000',
      applyGst: true,
      gstPercentage: '18',
    },
    waiverSettings: {
      allowWaiver: true,
      maxWaiverLimit: '50',
      approvalRole: 'BRANCH_MANAGER',
      remarksMandatory: true,
    },
    partialPreclosure: {
      allowPartial: true,
      minPartialPercentage: '10',
      adjustmentRule: 'REDUCE_TENURE',
      partialLimit: '2',
    },
  };

  ngOnInit(): void {
    const saved = this.stateService.getPreclosureData();
    if (saved) {
      this.preclosurePayload = saved;
    }
  }

  onSave(): void {
    this.stateService.setPreclosureData(this.preclosurePayload);
    void this.router.navigate(['/scheme-review']);
  }

  backTo(): void {
    void this.router.navigate(['/scheme-configuration/scheme-penal-charges']);
  }
}
