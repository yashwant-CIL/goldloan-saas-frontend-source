import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  LoanWizardStateService,
  CompleteLoanSchemePayload,
  SlabPayload,
  ChargeItem,
} from '../../services/loan-wizard-state.service';
import { LoanApiService } from '../../services/loan-api.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../utils/images.constants';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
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
export class ReviewLoanSchemeComponent implements OnInit, OnDestroy {
  img = IMAGES;
  private stateService = inject(LoanWizardStateService);
  private loanApiService = inject(LoanApiService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  loanInfo: LoanInfo = {
    schemeName: '-',
    schemeCode: '-',
    productType: '-',
    purpose: '-',
    branchApplicability: '-',
    effectiveDate: '-',
    endDate: '-',
    status: 'Inactive',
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
    hallmarkRequired: 'No',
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
    allowed: false,
    lockInPeriod: '-',
    preclosureCharge: '-',
  };

  slabs: InterestRateSlab[] = [];
  chargeTableRows: ChargeTableRow[] = [];

  calculationPosting: CalculationPosting = {
    interestCalculationMetod: '-',
    interestPstingFriquency: '-',
  };

  ngOnInit(): void {
    this.stateService.wizardState$.pipe(takeUntil(this.destroy$)).subscribe((state) => {
      this.mapStateToView(state);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private mapStateToView(state: CompleteLoanSchemePayload) {
    if (!state) return;

    // 1. Basic Information
    const basic = state.basicInformation;
    if (basic) {
      this.loanInfo = {
        schemeName: basic.basicInfo?.loanSchemeName || '-',
        schemeCode: basic.basicInfo?.loanProductCode || '-',
        productType: basic.basicInfo?.loanProductType || '-',
        purpose: '-', // Not in basicInfo interface
        branchApplicability: basic.basicInfo?.branchApplicability?.join(', ') || '-',
        effectiveDate: basic.basicInfo?.effectiveDate || '-',
        endDate: basic.basicInfo?.endDate || '-',
        status: basic.basicInfo?.activeStatus ? 'Active' : 'Inactive',
        linkedAccountType: basic.basicInfo?.linkedAccountType || '-',
        allowedApplicantType: basic.basicInfo?.allowedApplicantType || '-',
        autoApprovalCriteria: basic.basicInfo?.autoApprovalCriteria || '-',
      };

      if (basic.configuration) {
        this.InterestRate = {
          interestRateType: basic.configuration.interestRateType || '-',
          baseInterestRate: Number(basic.configuration.baseInterestRate) || 0,
          maximumInterestRate: Number(basic.configuration.maxInterestRate) || 0,
          marginOnBaseRate: Number(basic.configuration.marginOnBaseRate) || 0,
          roiLinkedTo: basic.configuration.roiLinkedTo || '-',
        };

        this.calculationPosting = {
          interestCalculationMetod: basic.configuration.calculationMethod || '-',
          interestPstingFriquency: basic.configuration.postingFrequency || '-',
        };
      }

      if (basic.slabs) {
        this.slabs = basic.slabs.map((s: SlabPayload) => ({
          tenure: s.tenure,
          rate: s.interestRate,
          applicability: 'Standard',
        }));
      }
    }

    // 2. Fees & Charges
    if (state.feesCharges) {
      this.chargeTableRows = state.feesCharges.map((c: ChargeItem) => ({
        chargeName: c.name,
        type: c.type,
        basis: c.basis,
        value: c.value,
        applicability: c.applicability,
        waiver: c.waiverMode === 'Yes',
      }));
    }

    // 3. LTV Configuration
    const ltv = state.ltvConfiguration;
    if (ltv) {
      this.riskParameters = {
        schemeLtv: ltv.schemeLtv + '%',
        maxDti: ltv.dti + '%',
        creditScore: ltv.creditScore || '-',
        riskCategory: ltv.riskCategory || '-',
      };

      this.securityValuation = {
        goldPurity: ltv.goldPurity || '-',
        valuationSource: ltv.valuationSource || '-',
        hallmarkRequired: ltv.hallmarkRequired === 'Yes' ? 'Yes' : 'No',
        maxOrnamentCount: ltv.maxOrnament + ' Items',
      };
    }

    // 4. Disbursement & Repayment
    const dr = state.disbursementRepayment;
    if (dr) {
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

    // 5. Penal Information
    const penal = state.penalInformation;
    if (penal && penal.general) {
      const pGroup = penal.general as {
        enablePenalInterest: boolean;
        interestCap: string;
        gracePeriod: string;
      };
      const cb = penal.chequeBounce as { cheque?: { enable: boolean; amount: string } };
      this.penalSettings = {
        penalInterest: pGroup.enablePenalInterest ? `${pGroup.interestCap}% p.a.` : 'Disabled',
        gracePeriod: `${pGroup.gracePeriod} Days`,
        chequeBounce: cb?.cheque?.enable ? `Fixed ₹${cb.cheque.amount}` : '-',
      };
    }

    // 6. Preclosure
    const pre = state.preclosure;
    if (pre && pre.basicPolicy) {
      this.preclosurePolicy = {
        allowed: pre.basicPolicy.enablePreclosure,
        lockInPeriod: `${pre.basicPolicy.lockInValue} ${pre.basicPolicy.lockInType}`,
        preclosureCharge: pre.chargeConfig
          ? `${pre.chargeConfig.chargeValue}% of ${pre.chargeConfig.chargeBasedOn}`
          : '-',
      };
    }
  }

  onSubmit() {
    const payload = this.stateService.getFullPayload();

    this.loanApiService.saveFinalLoanScheme(payload, 'LOAN_PRODUCT').subscribe({
      next: () => {
        this.toastService.success('Loan Product submitted for approval successfully!');
        this.stateService.clearStorage();
        void this.router.navigate(['/loan-configuration']);
      },
      error: (error) => {
        const msg = error?.error?.message || 'Failed to submit Loan Product. Please try again.';
        this.toastService.error(msg);
      },
    });
  }

  editScheme() {
    void this.router.navigate(['/loan-configuration/loan-product']);
  }

  backTo() {
    void this.router.navigate(['/loan-configuration']);
  }
}
