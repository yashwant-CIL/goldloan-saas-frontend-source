import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../utils/images.constants';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { SchemeWizardStateService } from '../../services/scheme-wizard-state.service';
import { LoanApiService } from '../../../loanconfiguration/services/loan-api.service';
import { ToastService } from '../../../../shared/services/toast.service';
import {
  CalculationPosting,
  ChargeTableRow,
  Disbursement,
  InterestRateInfo,
  InterestRateSlab,
  LoanInfo,
  PenalSettings,
  PreclosurePolicy,
  Repayment,
  RiskParameters,
  Schedule,
  SecurityValuation,
} from './review-loan-scheme-module';

@Component({
  selector: 'app-review-loan-scheme',
  standalone: true,
  imports: [CommonModule, ButtonComponent, CardComponent],
  templateUrl: './review-loan-scheme.component.html',
  styleUrl: './review-loan-scheme.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewLoanSchemeComponent implements OnInit {
  img = IMAGES;
  private router = inject(Router);
  private stateService = inject(SchemeWizardStateService);
  private loanApiService = inject(LoanApiService);
  private toastService = inject(ToastService);

  loanInfo: LoanInfo = {
    schemeName: '-',
    schemeCode: '-',
    productType: '-',
    purpose: '-',
    branchApplicability: '-',
    effectiveDate: '-',
    endDate: '-',
    status: 'Active',
    linkedAccountType: '-',
    allowedApplicantType: '-',
    autoApprovalCriteria: '-',
  };

  InterestRate: InterestRateInfo = {
    interestRateType: '-',
    baseInterestRate: 0,
    maximumInterestRate: 0,
    marginOnBaseRate: 0,
    roiLinkedTo: '-',
  };

  riskParameters: RiskParameters = {
    schemeLtv: '-',
    maxDti: '-',
    creditScore: '-',
    riskCategory: '-',
  };

  securityValuation: SecurityValuation = {
    goldPurity: '-',
    valuationSource: '-',
    hallmarkRequired: 'Yes',
    maxOrnamentCount: '-',
  };

  disbursement: Disbursement = {
    mode: '-',
    timeline: '-',
  };

  repayment: Repayment = {
    mode: '-',
    collection: '-',
  };

  schedule: Schedule = {
    dueDate: '-',
    firstEmi: '-',
  };

  penalSettings: PenalSettings = {
    penalInterest: '-',
    gracePeriod: '-',
    chequeBounce: '-',
  };

  preclosurePolicy: PreclosurePolicy = {
    allowed: true,
    lockInPeriod: '3 Months',
    preclosureCharge: '2% of Outstanding',
  };

  slabs: InterestRateSlab[] = [];
  chargeTableRows: ChargeTableRow[] = [];

  calculationPosting: CalculationPosting = {
    interestCalculationMetod: '-',
    interestPstingFriquency: '-',
  };

  ngOnInit(): void {
    const state = this.stateService.getFullPayload();
    if (state.basicInformation) {
      const b = state.basicInformation.basicInfo as any;
      const c = state.basicInformation.configuration as any;
      if (b) {
        this.loanInfo = {
          schemeName: b.loanSchemeName || '-',
          schemeCode: b.schemeCode || b.loanProductCode || '-',
          productType: b.loanProductType || b.loanType || '-',
          purpose: b.loanPurpose || 'Gold Loan Purpose',
          branchApplicability: Array.isArray(b.branchApplicability)
            ? b.branchApplicability.join(', ')
            : '-',
          effectiveDate: b.effectiveDate ? String(b.effectiveDate).slice(0, 10) : '-',
          endDate: b.endDate ? String(b.endDate).slice(0, 10) : '-',
          status: b.activeStatus ? 'Active' : 'Inactive',
          linkedAccountType: b.linkedAccountType || '-',
          allowedApplicantType: b.allowedApplicantType || '-',
          autoApprovalCriteria: b.autoApprovalCriteria || '-',
        };
      }
      if (c) {
        this.InterestRate = {
          interestRateType: c.interestRateType || '-',
          baseInterestRate: Number(c.baseInterestRate) || 0,
          maximumInterestRate: Number(c.maxInterestRate) || 0,
          marginOnBaseRate: Number(c.marginOnBaseRate) || 0,
          roiLinkedTo: c.roiLinkedTo || '-',
        };
        this.calculationPosting = {
          interestCalculationMetod: c.calculationMethod || '-',
          interestPstingFriquency: c.postingFrequency || '-',
        };
      }
      if (Array.isArray(state.basicInformation.slabs)) {
        this.slabs = state.basicInformation.slabs.map((s) => ({
          tenure: `${s.tenure} Months`,
          rate: `${s.interestRate}%`,
          applicability: 'Standard',
        }));
      }
    }

    if (Array.isArray(state.feesCharges)) {
      this.chargeTableRows = state.feesCharges.map((f) => ({
        chargeName: f.name,
        type: f.type,
        basis: f.basis,
        value: f.value,
        applicability: f.applicability,
        waiver: f.waiverMode === 'Yes',
      }));
    }

    if (state.ltvConfiguration) {
      const ltv = state.ltvConfiguration;
      this.riskParameters = {
        schemeLtv: `${ltv.schemeLtv || 0}%`,
        maxDti: `${ltv.dti || 0}%`,
        creditScore: `> ${ltv.creditScore || 0}`,
        riskCategory: ltv.riskCategory || '-',
      };
      this.securityValuation = {
        goldPurity: ltv.goldPurity || '-',
        valuationSource: ltv.valuationSource || '-',
        hallmarkRequired: ltv.hallmarkRequired === 'Yes' ? 'Yes' : 'No',
        maxOrnamentCount: `${ltv.maxOrnament || 0} Items`,
      };
    }

    if (state.disbursementRepayment) {
      const dr = state.disbursementRepayment;
      this.disbursement = {
        mode: dr.loanDisbursementMode || '-',
        timeline: dr.disbursementTimeline || '-',
      };
      this.repayment = {
        mode: dr.repaymentMode || '-',
        collection: dr.emiCollectionMode || '-',
      };
      this.schedule = {
        dueDate: dr.emiDueDate || '-',
        firstEmi: 'Standard',
      };
    }

    if (state.penalInformation?.general) {
      const g = state.penalInformation.general as Record<string, any>;
      const cb = state.penalInformation.chequeBounce as Record<string, any>;
      this.penalSettings = {
        penalInterest: g['enablePenalInterest'] ? `${g['interestCap'] || 0}% p.a.` : 'Disabled',
        gracePeriod: `${g['gracePeriod'] || 0} Days`,
        chequeBounce: cb?.['cheque']?.['enable'] ? `Fixed ₹${cb['cheque']['amount'] || 0}` : '-',
      };
    }

    if (state.preclosure?.basicPolicy) {
      const p = state.preclosure.basicPolicy;
      this.preclosurePolicy = {
        allowed: p.enablePreclosure,
        lockInPeriod: `${p.lockInValue} ${p.lockInType}`,
        preclosureCharge: state.preclosure.chargeConfig
          ? `${state.preclosure.chargeConfig.chargeValue}% of ${state.preclosure.chargeConfig.chargeBasedOn}`
          : '-',
      };
    }
  }

  onSubmit(): void {
    const payload = this.stateService.getFullPayload();
    this.loanApiService.saveFinalLoanScheme(payload, 'LOAN_SCHEME').subscribe({
      next: () => {
        this.toastService.success('Loan Scheme submitted for approval successfully!');
        this.stateService.clearStorage();
        void this.router.navigate(['/scheme-configuration']);
      },
      error: (err) => {
        const msg = err?.error?.message || 'Failed to submit Loan Scheme. Please try again.';
        this.toastService.error(msg);
      },
    });
  }

  editScheme(): void {
    void this.router.navigate(['/scheme-configuration/scheme-basic-scheme']);
  }

  backTo(): void {
    void this.router.navigate(['/scheme-configuration']);
  }
}
