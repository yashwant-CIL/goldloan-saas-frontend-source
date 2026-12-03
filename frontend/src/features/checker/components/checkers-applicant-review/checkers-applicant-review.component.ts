import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { NgClass } from '@angular/common';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../utils/images.constants';
import { DocumentViewerComponent } from '../../../../shared/components/organisms/document-viewer/document-viewer.component';
import { ActivatedRoute, Router } from '@angular/router';
import { CheckerGoldService } from '../../../../shared/services/checker.service';
import { CheckerApiService } from '../../services/checker-api.service';
import { ToastService } from '../../../../shared/services/toast.service';

export interface DocumentItem {
  name: string;
  type: string;
  size: string;
  uploadedDate: string;
  status: 'VERIFIED' | 'PENDING';
  fileId: string;
}

@Component({
  selector: 'app-checkers-applicant-review',
  imports: [CardComponent, NgClass, ButtonComponent, DocumentViewerComponent],
  templateUrl: './checkers-applicant-review.component.html',
  styleUrl: './checkers-applicant-review.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckersApplicantReviewComponent {
  private goldService = inject(CheckerGoldService);
  private checkerApi = inject(CheckerApiService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  img = IMAGES;
  viewerOpen = signal(false);
  selectedFileId = signal<string | null>(null);
  activatedCard: string = 'personal-info';

  get data() {
    const snap = this.goldService.customerSnapshot() || {};
    const bank = this.goldService.bankDetails() || {};
    const personal = snap.personalInfo || snap.personal || {};
    const contact = snap.contactInfo || snap.contactInformation || {};
    const emp = snap.employmentInfo || snap.employment || {};
    const currAddr = snap.currentAddress || {};
    const permAddr = snap.permanentAddress || currAddr || {};
    const fin = snap.financialInfo || snap.loanRequest || {};
    const fullName =
      snap.fullName ||
      snap.name ||
      [personal.firstName, personal.lastName].filter(Boolean).join(' ') ||
      'Applicant Pending Load';
    return {
      profile: {
        fullName,
        role: emp.occupation || personal.occupation || 'Borrower',
        location: [currAddr.city || snap.city, currAddr.state || snap.state].filter(Boolean).join(', ') || '-',
        avatarUrl: 'https://cdn.iconscout.com/icon/free/png-256/free-avatar-370-456322.png',
      },
      score: {
        overall: 85,
        documentCompleteness: 100,
        verificationStatus: this.goldService.verificationChecks().length > 0 ? 90 : 75,
      },
      personalInfo: {
        firstName: personal.firstName || fullName.split(' ')[0] || '-',
        lastName: personal.lastName || fullName.split(' ').slice(1).join(' ') || '-',
        fatherName: personal.fatherName || '-',
        motherName: personal.motherName || '-',
        gender: personal.gender || '-',
        dob: personal.dob || '1990-01-01',
        maritalStatus: personal.maritalStatus || '-',
        occupation: emp.occupation || personal.occupation || '-',
        education: personal.education || '-',
        mobile: contact.mobileNumber || contact.mobile || snap.mobile || '-',
        alternateMobile: contact.alternateMobile || '-',
        email: contact.email || snap.email || '-',
        mobileVerified: true,
        emailVerified: true,
      },
      currentAddress: {
        addressLine1: currAddr.addressLine1 || '-',
        addressLine2: currAddr.addressLine2 || '-',
        city: currAddr.city || '-',
        district: currAddr.district || '-',
        state: currAddr.state || '-',
        pinCode: currAddr.pinCode || currAddr.pincode || '-',
      },
      permanentAddress: {
        addressLine1: permAddr.addressLine1 || '-',
        addressLine2: permAddr.addressLine2 || '-',
        city: permAddr.city || '-',
        district: permAddr.district || '-',
        state: permAddr.state || '-',
        pinCode: permAddr.pinCode || permAddr.pincode || '-',
      },
      employmentInformation: {
        occupationType: emp.occupationType || emp.occupation || '-',
        companyName: emp.companyName || emp.employerName || '-',
        designation: emp.designation || '-',
        totalExperience: emp.totalExperience || '-',
        employement_category: emp.employmentCategory || emp.employement_category || '-',
      },
      bankingInformation: {
        accountNumber: bank.accountNumber || '-',
        ifscCode: bank.ifscCode || '-',
        bankName: bank.bankName || '-',
        branchName: bank.branchName || '-',
        accountHolderName: bank.accountHolderName || fullName,
        accountType: bank.accountType || 'Savings',
      },
      financialInformation: {
        grossMonthlyIncome: Number(fin.grossMonthlyIncome || 0),
        otherMonthlyIncome: Number(fin.otherMonthlyIncome || 0),
        totalMonthlyIncome: Number(fin.totalMonthlyIncome || fin.grossMonthlyIncome || 0),
        monthlyExpenses: Number(fin.monthlyExpenses || 0),
        existingLoan: fin.existingLoan || 'no',
        existingLoanDuration: fin.existingLoanDuration || '-',
        loanEmi: Number(fin.loanEmi || 0),
      },
      nomineeDetails: Array.isArray(snap.nominees) && snap.nominees.length > 0 ? snap.nominees : [],
    };
  }

  triggerQuickAction(actionLabel: string) {
    const appId = this.goldService.currentApplicationId() || 'LATEST';
    this.checkerApi
      .updateVerification(appId, {
        checkKind: 'CHECKLIST',
        title: `Quick Action: ${actionLabel}`,
        status: 'Logged',
        color: 'blue',
      })
      .subscribe({
        next: () =>
          this.toastService.success(actionLabel, {
            description: `Logged "${actionLabel}" for application ${appId}.`,
          }),
        error: () =>
          this.toastService.info(actionLabel, {
            description: `Action "${actionLabel}" noted.`,
          }),
      });
  }

  handleAssessment(action: 'INCORRECT' | 'CLARIFICATION' | 'SUGGEST' | 'APPROVED') {
    const appId = this.goldService.currentApplicationId() || 'LATEST';
    const statusMap = {
      INCORRECT: 'Rejected',
      CLARIFICATION: 'Clarification',
      SUGGEST: 'Changes Suggested',
      APPROVED: 'Complete',
    };
    this.checkerApi
      .updateVerification(appId, {
        checkKind: 'CHECKLIST',
        title: 'Applicant Information Review',
        status: statusMap[action],
        color: action === 'APPROVED' ? 'green' : action === 'INCORRECT' ? 'red' : 'yellow',
      })
      .subscribe({
        next: () => {
          this.toastService.success('Assessment Saved', {
            description: `Applicant review marked as ${statusMap[action]}.`,
          });
          if (action === 'APPROVED') {
            this.router.navigate(['../checker-applicant-gold-verification'], { relativeTo: this.route });
          } else {
            this.router.navigate(['../discussion'], { relativeTo: this.route });
          }
        },
        error: () => this.toastService.error('Unable to save assessment.'),
      });
  }

  // documents: DocumentItem[] = [
  //   {
  //     name: "Driver's License",
  //     type: 'PDF',
  //     size: '2.4 MB',
  //     uploadedDate: '2024-01-15',
  //     status: 'VERIFIED',
  //     fileId: '6',
  //   },
  //   {
  //     name: 'PAN Card',
  //     type: 'PDF',
  //     size: '1.8 MB',
  //     uploadedDate: '2024-01-15',
  //     status: 'VERIFIED',
  //     fileId: '5',
  //   },
  //   {
  //     name: 'Aadhaar Card',
  //     type: 'PDF',
  //     size: '3.1 MB',
  //     uploadedDate: '2024-01-16',
  //     status: 'PENDING',
  //     fileId: '1',
  //   },
  // ];

  calculateAge(dob: string): number {
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }
  preview() {}
  download() {}

  expandedChange(isExpanded: boolean, cardType: string) {
    if (isExpanded) {
      this.activatedCard = cardType; // open this one
    } else {
      this.activatedCard = ''; // close if same clicked
    }
    console.log('........isExpanded', '........cardType', cardType);
  }

  openPreview(selectedFileId: string) {
    this.selectedFileId.set(selectedFileId);
    this.viewerOpen.set(true);
  }

  closeViewer() {
    this.viewerOpen.set(false);
    this.selectedFileId.set(null);
  }
}
