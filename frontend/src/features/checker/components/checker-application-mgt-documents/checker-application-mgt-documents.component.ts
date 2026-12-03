import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DocumentViewerComponent } from '../../../../shared/components/organisms/document-viewer/document-viewer.component';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../utils/images.constants';
import { CheckerGoldService } from '../../../../shared/services/checker.service';
import { CheckerApiService } from '../../services/checker-api.service';
import { ToastService } from '../../../../shared/services/toast.service';

interface DocumentItem {
  id: string;
  title: string;
  subtitle: string;
  preview: string;
  fileUrl: string;
  format: string;
  size: string;
  uploadDate: string;
  status: 'verified' | 'pending' | 'issue';
}

@Component({
  selector: 'app-checker-application-mgt-documents',
  standalone: true,
  imports: [DocumentViewerComponent, CommonModule, CardComponent, ButtonComponent],
  templateUrl: './checker-application-mgt-documents.component.html',
  styleUrl: './checker-application-mgt-documents.component.scss',
  // changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckerApplicationMgtDocumentsComponent {
  private goldService = inject(CheckerGoldService);
  private checkerApi = inject(CheckerApiService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  activeTab = 'all';
  viewerOpen = signal(false);
  selectedFileId = signal<string | null>(null);
  img = IMAGES;

  documents = [
    {
      id: '1',
      title: 'Government ID',
      subtitle: 'Aadhaar',
      // preview:'assets/dummy/aadhar.jpg',
      // fileUrl:'https://filesamples.com/samples/document/pdf/sample1.pdf',
      format: 'JPG',
      size: '2.4 MB',
      uploadDate: 'Dec 15, 2024',
      status: 'verified',
      icon: 'assets/SVG/Aadhaar.svg',
    },

    {
      id: '2',
      title: 'Address Proof',
      subtitle: 'Utility Bill',
      // preview:'assets/dummy/doc.docx',
      // fileUrl:'https://filesamples.com/samples/image/jpg/sample_640x426.jpg',
      format: 'DOCX',
      size: '1.8 MB',
      uploadDate: 'Dec 15, 2024',
      status: 'review',
    },

    {
      id: '3',
      title: 'Bank Statement',
      subtitle: 'Last 3 Months',
      // preview:'assets/dummy/form.pdf',
      // fileUrl:'https://filesamples.com/samples/document/pdf/sample3.pdf',
      format: 'PDF',
      size: '3.2 MB',
      uploadDate: 'Dec 14, 2024',
      status: 'verified',
    },

    {
      id: '4',
      title: 'Passport',
      subtitle: 'International ID',
      // preview:'assets/dummy/pan.jpg',
      // fileUrl:'https://filesamples.com/samples/image/jpg/sample_640x426.jpg',
      format: 'JPG',
      size: '2.1 MB',
      uploadDate: 'Dec 13, 2024',
      status: 'issue',
    },
  ];

  openPreview(selectedFileId: string) {
    this.selectedFileId.set(selectedFileId);
    this.viewerOpen.set(true);
  }

  closeViewer() {
    this.viewerOpen.set(false);
    this.selectedFileId.set(null);
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  downloadAllDocuments() {
    const csv = ['Title,Subtitle,Format,Size,Uploaded,Status', ...this.documents.map((d) => `"${d.title}","${d.subtitle}","${d.format}","${d.size}","${d.uploadDate}","${d.status}"`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `application-documents-summary.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  markDocStatus(doc: any, nextStatus: string) {
    doc.status = nextStatus;
    const appId = this.goldService.currentApplicationId() || 'LATEST';
    this.checkerApi
      .updateVerification(appId, {
        checkKind: 'CHECKLIST',
        title: `Document: ${doc.title}`,
        status: nextStatus === 'verified' ? 'Complete' : 'Pending',
        color: nextStatus === 'verified' ? 'green' : 'red',
      })
      .subscribe({
        next: () =>
          this.toastService.success('Document Status Updated', {
            description: `${doc.title} marked ${nextStatus}.`,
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
        title: 'Document Verification',
        status: statusMap[action],
        color: action === 'APPROVED' ? 'green' : action === 'INCORRECT' ? 'red' : 'yellow',
      })
      .subscribe({
        next: () => {
          this.toastService.success('Documents Assessment Saved', {
            description: `Documents marked ${statusMap[action]}.`,
          });
          this.router.navigate(
            [action === 'APPROVED' ? '../verification' : '../discussion'],
            { relativeTo: this.route },
          );
        },
      });
  }
}
