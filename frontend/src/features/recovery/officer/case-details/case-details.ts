import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import {
  EmiHistory,
  LoanCase,
  LoanDetailDashboard,
  LoanType,
  PaymentSummaryData,
} from '../module/case-details.module';
import { RecoveryApiService } from '../../services/recovery-api.service';

@Injectable({
  providedIn: 'root',
})
export class CaseDetails {
  private recoveryApi = inject(RecoveryApiService);

  public getLiveCases(): Observable<LoanCase[]> {
    return this.recoveryApi.listCases().pipe(
      map((res: any) => {
        const rows = Array.isArray(res?.cases) ? res.cases : [];
        return rows.map((row: any): LoanCase => {
          const amountNum = Number(String(row.overdueAmount || '0').replace(/[^0-9.]/g, '')) || 0;
          const dpdNum = Number(row.daysOverdue || 0);
          return {
            caseId: String(row.appId || row.id || ''),
            borrowerName: String(row.borrowerName || ''),
            loanType: (row.loanType || 'Gold Loan') as LoanType,
            dpd: dpdNum,
            priority: (row.priority === 'Critical' ? 'High' : row.priority || 'Medium') as any,
            caseStatus: (row.status || 'In Progress') as any,
            assignedDate: row.caseCreationDate ? new Date(row.caseCreationDate) : new Date(),
            recoveryTarget: amountNum,
          };
        });
      }),
      catchError(() => of([])),
    );
  }

  public getLiveDashboardDetails(caseCode?: string): Observable<LoanDetailDashboard> {
    const targetCode = caseCode || this.recoveryApi.selectedCaseCode() || 'LATEST';
    return this.recoveryApi.getCaseDetail(targetCode).pipe(
      map((res: any): LoanDetailDashboard => {
        const c = res?.caseData || {};
        const principal = Number(c?.outstanding?.principal || 0);
        const totalPaid = Math.max(
          0,
          Number(c?.outstanding?.paidAmount || 0) ||
            (Array.isArray(c?.paymentHistory)
              ? c.paymentHistory
                  .filter((p: any) => p.status === 'Successful')
                  .reduce(
                    (sum: number, p: any) =>
                      sum + (Number(String(p.amount || '0').replace(/[^0-9.]/g, '')) || 0),
                    0,
                  )
              : 0),
        );
        const outstandingAmt =
          Number(c?.outstanding?.principal || 0) +
          Number(c?.outstanding?.interest || 0) +
          Number(c?.outstanding?.penalties || 0);
        const sanctioned =
          Number(String(c?.loanDetails?.loanAmount || '0').replace(/[^0-9.]/g, '')) || principal || 1;
        const progress = parseFloat(Math.min(100, (totalPaid / sanctioned) * 100).toFixed(1));
        return {
          borrower: {
            name: c?.borrowerDetails?.fullName || c?.borrowerName || '-',
            avatarUrl: c?.borrowerImg || '',
            kycStatus: c?.borrowerDetails?.kycStatus === 'Completed' ? 'Verified' : 'Pending',
            mobile: c?.borrowerDetails?.phone || '-',
            email: c?.borrowerDetails?.email || '-',
            address: c?.borrowerDetails?.address || '-',
            alternateContactName: c?.officerAssigned || '-',
            alternateContactPhone: '-',
          },
          payment: {
            loanType: c?.loanDetails?.loanType || 'Gold Loan',
            sanctionedAmount: sanctioned,
            disbursementDate: c?.loanDetails?.caseCreationDate
              ? new Date(c.loanDetails.caseCreationDate)
              : new Date(),
            interestRate: '12% p.a.',
            outstandingAmount: outstandingAmt,
            nextDueDate: c?.loanDetails?.dueDate ? new Date(c.loanDetails.dueDate) : new Date(),
            penaltyFees: Number(c?.outstanding?.penalties || 0),
            collateral: {
              type: 'Gold Ornaments',
              weight: c?.loanDetails?.collateralWeight || '-',
              purity: c?.loanDetails?.collateralPurity || '22K',
            },
          },
          activity: {
            totalFollowUps: Array.isArray(c?.communications) ? c.communications.length : 0,
            totalVisits: Array.isArray(c?.communications)
              ? c.communications.filter((x: any) => String(x.type).toLowerCase().includes('visit'))
                  .length
              : 0,
            totalPaidAmount: totalPaid,
            recoveryProgressPercentage: progress,
            recoveredText: outstandingAmt,
          },
        };
      }),
    );
  }

  public getLivePaymentSummary(caseCode?: string): Observable<PaymentSummaryData> {
    const targetCode = caseCode || this.recoveryApi.selectedCaseCode() || 'LATEST';
    return this.recoveryApi.getCaseDetail(targetCode).pipe(
      map((res: any): PaymentSummaryData => {
        const c = res?.caseData || {};
        const sanctioned =
          Number(String(c?.loanDetails?.loanAmount || '0').replace(/[^0-9.]/g, '')) || 0;
        const dueAmt =
          Number(c?.outstanding?.principal || 0) +
          Number(c?.outstanding?.interest || 0) +
          Number(c?.outstanding?.penalties || 0);
        const paidAmt = Math.max(0, sanctioned - dueAmt);
        return {
          totalAmount: sanctioned || dueAmt,
          paidAmount: paidAmt,
          dueAmount: dueAmt,
          currencySymbol: '₹',
          status: dueAmt <= 0 ? 'FULLY_PAID' : 'PARTIALLY_PAID',
          lastUpdated: new Date().toISOString(),
        };
      }),
    );
  }

  public getCaseDetailPayload(caseCode?: string): Observable<any> {
    const targetCode = caseCode || this.recoveryApi.selectedCaseCode() || 'LATEST';
    return this.recoveryApi.getCaseDetail(targetCode);
  }

  public getEmiHistory(caseCode?: string): Observable<EmiHistory[]> {
    const targetCode = caseCode || this.recoveryApi.selectedCaseCode() || 'LATEST';
    return this.recoveryApi.getCaseDetail(targetCode).pipe(
      map((res: any) => {
        const hist = Array.isArray(res?.caseData?.paymentHistory)
          ? res.caseData.paymentHistory
          : [];
        return hist.map((p: any, idx: number): EmiHistory => ({
          emiNo: p.transactionId || `EMI #${idx + 1}`,
          dueDate: p.date || '-',
          amount: p.amount || '₹0',
          status: p.status === 'Successful' ? 'Paid' : 'Overdue',
          paidOn: p.status === 'Successful' ? p.date || '-' : '—',
          receipt: p.status === 'Successful',
        }));
      }),
      catchError(() => of([])),
    );
  }

  public executeAction(caseCode: string, payload: Record<string, unknown>): Observable<any> {
    return this.recoveryApi.executeAction(caseCode || 'LATEST', payload);
  }
}
