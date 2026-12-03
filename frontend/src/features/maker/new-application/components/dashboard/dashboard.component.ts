import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  signal,
  ViewChild,
  TemplateRef,
  OnInit,
  inject,
} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_ENDPOINTS } from '../../../../../app/core/api/api.config';
import { FormsModule } from '@angular/forms';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import {
  TableComponent,
  TableColumn,
  TableConfig,
} from '../../../../../shared/components/organisms/table/table.component';
import { NewAppModalComponent } from '../../../../../shared/components/organisms/new-app-modal/new-app-modal.component';
import { CustomerOnboardingFormStateService } from '../../../customer-onboarding/customer-onboarding-form-state-service';
import { DocumentViewerComponent } from '../../../../../shared/components/organisms/document-viewer/document-viewer.component';
// import { PdfConfig } from '../../../../../shared/components/organisms/pdf-generator/pdf.models';
import { DynamicPdfService } from '../../../../../shared/components/organisms/pdf-generator/pdf.service';
import { DynamicPdfConfig } from '../../../../../shared/components/organisms/pdf-generator/pdf.models';

interface StatCard {
  title: string;
  count: string;
  description: string;
  icon: string; // Using simple text/class placeholders for now or image paths
  iconBgInfo: string; // tailwind class for icon background
  progress: number;
  progressColor: string;
}

interface Application {
  id: string;
  customerName: string;
  customerAvatar: string;
  customerPhone: string;
  submissionDate: string;
  status: 'Pending Review' | 'In Review' | 'Approved' | 'Rejected';
  assignedStaff: string;
  staffAvatar: string;
  amount: number;
  priority: 'High' | 'Medium' | 'Low';
}

interface FilterState {
  status: string;
  fromDate: string;
  toDate: string;
  staff: string;
  minAmount: string;
  maxAmount: string;
  customerType: string;
  priority: string;
  searchId: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardComponent,
    TableComponent,
    InputboxComponent,
    DropdownComponent,
    NewAppModalComponent,
    DocumentViewerComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit {
  private customerState = inject(CustomerOnboardingFormStateService);
  statusOptions: DropdownOption[] = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Pending Review', value: 'pending' },
    { label: 'In Review', value: 'review' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
  ];

  staffOptions: DropdownOption[] = [
    { label: 'All Staff', value: 'all' },
    { label: 'John Doe', value: 'john' },
    { label: 'Jane Smith', value: 'jane' },
    { label: 'Mike Chen', value: 'mike' },
    { label: 'Sarah Johnson', value: 'sarah' },
  ];

  customerTypeOptions: DropdownOption[] = [
    { label: 'All Types', value: 'all' },
    { label: 'Existing', value: 'existing' },
    { label: 'New', value: 'new' },
  ];

  // Stats Data
  stats = signal<StatCard[]>([
    {
      title: 'Pending Review',
      count: '0',
      description: 'Awaiting verification',
      icon: 'assets/icons/clock.svg',
      iconBgInfo: 'bg-yellow-100',
      progress: 0,
      progressColor: '#fbbf24',
    },
    {
      title: 'In Review',
      count: '0',
      description: 'Under assessment',
      icon: 'assets/icons/search.svg',
      iconBgInfo: 'bg-blue-100',
      progress: 0,
      progressColor: '#3b82f6',
    },
    {
      title: 'Approved',
      count: '0',
      description: 'Ready for disbursement',
      icon: 'assets/icons/check.svg',
      iconBgInfo: 'bg-green-100',
      progress: 0,
      progressColor: '#22c55e',
    },
    {
      title: 'Rejected',
      count: '0',
      description: 'Did not meet criteria',
      icon: 'assets/icons/x.svg',
      iconBgInfo: 'bg-red-100',
      progress: 0,
      progressColor: '#ef4444',
    },
  ]);

  // Filters
  filter = signal<FilterState>({
    status: '',
    fromDate: '',
    toDate: '',
    staff: '',
    minAmount: '',
    maxAmount: '',
    customerType: '',
    priority: '',
    searchId: '',
  });

  updateFilter(key: keyof FilterState, value: unknown) {
    this.filter.update((current) => ({ ...current, [key]: value }));
    this.loadApplications();
  }

  applications = signal<Application[]>([]);

  // Table Configuration
  tableConfig: TableConfig = {
    hover: true,
    striped: false, // Design shows white background
    bordered: false,
    headerBgColor: '#ffffff', // White header
    headerTextColor: '#6b7280', // Gray-500
    headerFont: 'Inter, sans-serif',
    rowTextColor: '#111827',
    padding: '1rem', // Specific padding
  };

  // Template Refs (accessed in AfterViewInit or statically if possible)
  // Since we are defining columns within the class, we need to wire up templates.
  // One common pattern is to define columns in view or query them.
  // Here we'll define the structure and use view queries to assign templates.

  @ViewChild('customerTemplate', { static: true }) customerTemplate!: TemplateRef<{
    $implicit: Application;
    value: unknown;
  }>;
  @ViewChild('statusTemplate', { static: true }) statusTemplate!: TemplateRef<{
    $implicit: Application;
    value: unknown;
  }>;
  @ViewChild('staffTemplate', { static: true }) staffTemplate!: TemplateRef<{
    $implicit: Application;
    value: unknown;
  }>;
  @ViewChild('priorityTemplate', { static: true }) priorityTemplate!: TemplateRef<{
    $implicit: Application;
    value: unknown;
  }>;
  @ViewChild('actionsTemplate', { static: true }) actionsTemplate!: TemplateRef<{
    $implicit: Application;
    value: unknown;
  }>;
  @ViewChild('idTemplate', { static: true }) idTemplate!: TemplateRef<{
    $implicit: Application;
    value: unknown;
  }>;

  tableColumns = signal<TableColumn<Application>[]>([]);

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);

  ngOnInit() {
    this.tableColumns.set([
      { key: 'id', header: 'APPLICATION ID', type: 'template', templateRef: this.idTemplate },
      {
        key: 'customer',
        header: 'CUSTOMER NAME',
        type: 'template',
        templateRef: this.customerTemplate,
      },
      { key: 'submissionDate', header: 'SUBMISSION DATE', type: 'date' },
      { key: 'status', header: 'STATUS', type: 'template', templateRef: this.statusTemplate },
      {
        key: 'assignedStaff',
        header: 'ASSIGNED STAFF',
        type: 'template',
        templateRef: this.staffTemplate,
      },
      { key: 'amount', header: 'LOAN AMOUNT', type: 'currency' },
      { key: 'priority', header: 'PRIORITY', type: 'template', templateRef: this.priorityTemplate },
      {
        key: 'actions',
        header: 'ACTIONS',
        type: 'template',
        templateRef: this.actionsTemplate,
        align: 'right',
      },
    ]);
    const qSearch = this.route.snapshot.queryParamMap.get('search');
    if (qSearch) {
      this.filter.update((curr) => ({ ...curr, searchId: qSearch }));
    }
    this.loadApplications();
  }

  clearFilters(): void {
    this.filter.set({
      status: 'all',
      fromDate: '',
      toDate: '',
      staff: 'all',
      minAmount: '',
      maxAmount: '',
      customerType: 'all',
      priority: 'all',
      searchId: '',
    });
    this.loadApplications();
  }

  loadApplications(): void {
    const f = this.filter();
    const statusMap: Record<string, string> = {
      pending: 'PENDING_REVIEW',
      review: 'IN_REVIEW',
      approved: 'APPROVED',
      rejected: 'REJECTED',
    };
    let params = new HttpParams();
    if (f.status && f.status !== 'all') params = params.set('status', statusMap[f.status] || f.status);
    if (f.searchId?.trim()) params = params.set('search', f.searchId.trim());
    if (f.priority && f.priority !== 'all') params = params.set('priority', f.priority);

    this.http.get<any>(API_ENDPOINTS.LOAN_APPLICATIONS.BASE, { params }).subscribe({
      next: (res) => {
        const list = Array.isArray(res?.applications) ? res.applications : [];
        const minAmt = Number(f.minAmount) || 0;
        const maxAmt = Number(f.maxAmount) || 0;
        const filtered = list.filter((item: any) => {
          const amt = Number(item.amount || 0);
          if (minAmt > 0 && amt < minAmt) return false;
          if (maxAmt > 0 && amt > maxAmt) return false;
          if (f.customerType && f.customerType !== 'all' && String(item.customerType || '').toLowerCase() !== f.customerType.toLowerCase()) return false;
          return true;
        });
        this.applications.set(filtered);
        const s = res?.summary ?? {};
        const total = Math.max(Number(s.total || 0), 1);
        this.stats.set([
          {
            title: 'Pending Review',
            count: String(s.pendingReview || 0),
            description: 'Awaiting verification',
            icon: 'assets/icons/clock.svg',
            iconBgInfo: 'bg-yellow-100',
            progress: Math.round(((s.pendingReview || 0) * 100) / total),
            progressColor: '#fbbf24',
          },
          {
            title: 'In Review',
            count: String(s.inReview || 0),
            description: 'Under assessment',
            icon: 'assets/icons/search.svg',
            iconBgInfo: 'bg-blue-100',
            progress: Math.round(((s.inReview || 0) * 100) / total),
            progressColor: '#3b82f6',
          },
          {
            title: 'Approved',
            count: String(s.approved || 0),
            description: 'Ready for disbursement',
            icon: 'assets/icons/check.svg',
            iconBgInfo: 'bg-green-100',
            progress: Math.round(((s.approved || 0) * 100) / total),
            progressColor: '#22c55e',
          },
          {
            title: 'Rejected',
            count: String(s.rejected || 0),
            description: 'Did not meet criteria',
            icon: 'assets/icons/x.svg',
            iconBgInfo: 'bg-red-100',
            progress: Math.round(((s.rejected || 0) * 100) / total),
            progressColor: '#ef4444',
          },
        ]);
      },
      error: (err) => console.error('Failed to load loan applications', err),
    });
  }

  // Helper for status colors
  getStatusColor(status: string): string {
    switch (status) {
      case 'Pending Review':
        return 'bg-yellow-100 text-yellow-800';
      case 'In Review':
        return 'bg-blue-100 text-blue-800';
      case 'Approved':
        return 'bg-green-100 text-green-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getPriorityColor(priority: string): string {
    switch (priority) {
      case 'High':
        return 'bg-red-50 text-red-700 ring-1 ring-red-600/10';
      case 'Medium':
        return 'bg-yellow-50 text-yellow-700 ring-1 ring-yellow-600/20';
      case 'Low':
        return 'bg-green-50 text-green-700 ring-1 ring-green-600/20';
      default:
        return 'bg-gray-50 text-gray-700';
    }
  }

  handleExport() {
    const rows = this.applications();
    const header = 'Application ID,Customer Name,Phone,Submission Date,Status,Amount,Priority';
    const csvRows = rows.map((r) =>
      `"${r.id}","${r.customerName}","${r.customerPhone}","${r.submissionDate}","${r.status}","${r.amount}","${r.priority}"`,
    );
    const blob = new Blob([[header, ...csvRows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `maker-loan-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  @ViewChild('newAppModal', { static: true }) newAppModal!: NewAppModalComponent;

  openNewAppModal() {
    this.newAppModal.open();
  }

  editApplication(id: string) {
    if (!id) return;
    this.customerState.setContext({
      id,
      mode: 'edit',
      applicationType: 'new-application',
    });
    this.router.navigate(['/maker/new-application/create']);
  }

  viewApplication(id: string) {
    if (!id) return;
    this.customerState.setContext({
      id,
      mode: 'view',
      applicationType: 'new-application',
    });
    this.router.navigate(['/maker/new-application/create']);
  }

  // Document Viewer & PDF Generation

  showPreview = false;
  customerSummary = {
    name: 'Priya Sharma',
    appId: 'APP-2025-002',
    mobile: '+91 9876543211',
    email: 'priya.sharma@example.com',
    dob: '1990-05-15',
    age: 35,
    fatherName: 'Ramesh Sharma',
    address: '221B Baker Street',
    maritalStatus: 'Married',
    occupation: 'Software Engineer',
    nationality: 'Indian',
    education: 'B.Tech Computer Science',
  };

  kycDetails = {
    aadhaar: '123412341234',
    pan: 'ABCDE1234F',
    kycVerified: true,
    altId: 'ALT-2025-001',
    photoUploaded: true,
    digSign: true,
    cibilConsent: true,
    cibilScore: 780,
    bankPassbookUploaded: true,
  };

  bankingDetails = {
    accountNo: '123456789012',
    ifsc: 'HDFC0001234',
    bankName: 'HDFC Bank',
    repaymentOption: 'EMI',
    tenure: '24 Months',
    disbursementMode: 'Bank Transfer',
  };

  securityDetails = {
    packetNo: 'PKT-2025-001',
    lockerNo: 'Locker #14',
    storageLocation: 'Vault Section B',
    appraiserName: 'John Doe',
    employeeId: 'EMP-1001',
    photoCount: 5,
  };

  valuationSummary = {
    totalArticles: 3,
    totalNetWt: '150 gm',
    marketValue: '₹7,50,000',
    maxLoan: '₹5,00,000',
    appliedLoan: '₹4,50,000',
  };

  goldArticles = [
    {
      name: 'Gold Necklace',
      design: 'Floral',
      pieces: 1,
      grossWt: '50 gm',
      impurity: '18k',
      netWt: '48 gm',
      purity: '18k',
      marketRate: '₹5,000/gm',
      value: '₹2,40,000',
      eligibleLoan: '₹1,60,000',
    },
    {
      name: 'Gold Ring',
      design: 'Solitaire',
      pieces: 2,
      grossWt: '20 gm',
      impurity: '22k',
      netWt: '19 gm',
      purity: '22k',
      marketRate: '₹6,000/gm',
      value: '₹1,14,000',
      eligibleLoan: '₹76,000',
    },
    {
      name: 'Gold Bracelet',
      design: 'Cuff',
      pieces: 1,
      grossWt: '80 gm',
      impurity: '24k',
      netWt: '78 gm',
      purity: '24k',
      marketRate: '₹6,500/gm',
      value: '₹5,07,000',
      eligibleLoan: '₹3,40,000',
    },
  ];
  pdfConfig: DynamicPdfConfig | null = null;

  pdfService = inject(DynamicPdfService);

  generatePdf() {
    this.pdfConfig = {
      title: 'Gold Loan Application',
      role: 'admin',
      watermark: 'BANK CONFIDENTIAL',
      sections: [
        // Customer Summary Card
        {
          type: 'cards',
          title: 'Customer Summary',
          data: this.customerSummary,
          fields: [
            { key: 'name', label: 'Customer Name' },
            { key: 'appId', label: 'Application ID' },
            { key: 'mobile', label: 'Mobile', mask: 'mobile' },
            { key: 'email', label: 'Email' },
            { key: 'dob', label: 'Date of Birth' },
            { key: 'age', label: 'Age' },
            { key: 'fatherName', label: 'Father Name' },
            { key: 'maritalStatus', label: 'Marital Status' },
            { key: 'occupation', label: 'Occupation' },
            { key: 'nationality', label: 'Nationality' },
            { key: 'education', label: 'Education' },
          ],
        },

        // KYC Details Card
        {
          type: 'cards',
          title: 'KYC Details',
          data: this.kycDetails,
          fields: [
            { key: 'aadhaar', label: 'Aadhaar', mask: 'aadhaar' },
            { key: 'pan', label: 'PAN', mask: 'pan' },
            { key: 'kycVerified', label: 'KYC Verified' },
            { key: 'altId', label: 'Alternate ID' },
            { key: 'photoUploaded', label: 'Photo Uploaded' },
            { key: 'digSign', label: 'Digital Signature' },
            { key: 'cibilConsent', label: 'CIBIL Consent' },
            { key: 'cibilScore', label: 'CIBIL Score' },
            { key: 'bankPassbookUploaded', label: 'Passbook Uploaded' },
          ],
        },

        // Banking Details Card
        {
          type: 'cards',
          title: 'Banking Details',
          data: this.bankingDetails,
          fields: [
            { key: 'accountNo', label: 'Account Number', mask: 'account' },
            { key: 'ifsc', label: 'IFSC' },
            { key: 'bankName', label: 'Bank Name' },
            { key: 'repaymentOption', label: 'Repayment Option' },
            { key: 'tenure', label: 'Tenure' },
            { key: 'disbursementMode', label: 'Disbursement Mode' },
          ],
        },

        // Security Details Card
        {
          type: 'cards',
          title: 'Security Details',
          data: this.securityDetails,
          fields: [
            { key: 'packetNo', label: 'Packet Number' },
            { key: 'lockerNo', label: 'Locker Number' },
            { key: 'storageLocation', label: 'Storage Location' },
            { key: 'appraiserName', label: 'Appraiser Name' },
            { key: 'employeeId', label: 'Employee ID' },
            { key: 'photoCount', label: 'Photo Count' },
          ],
        },

        // Valuation Summary Card
        {
          type: 'cards',
          title: 'Valuation Summary',
          data: this.valuationSummary,
          fields: [
            { key: 'totalArticles', label: 'Total Articles' },
            { key: 'totalNetWt', label: 'Total Net Weight' },
            { key: 'marketValue', label: 'Market Value' },
            { key: 'maxLoan', label: 'Maximum Loan' },
            { key: 'appliedLoan', label: 'Applied Loan' },
          ],
        },

        // Gold Articles Table
        {
          type: 'table',
          title: 'Gold Articles Review',
          data: this.goldArticles,
          columns: [
            { key: 'name', label: 'Article Name' },
            { key: 'design', label: 'Design' },
            { key: 'pieces', label: 'Pieces' },
            { key: 'grossWt', label: 'Gross Weight' },
            { key: 'impurity', label: 'Impurity' },
            { key: 'netWt', label: 'Net Weight' },
            { key: 'purity', label: 'Purity' },
            { key: 'marketRate', label: 'Market Rate' },
            { key: 'value', label: 'Value' },
            { key: 'eligibleLoan', label: 'Eligible Loan' },
          ],
        },
      ],
    };

    this.showPreview = true;
  }

  closePreview() {
    this.showPreview = false;
    this.pdfConfig = null;
  }

  downloadPdf() {
    // Only proceed if pdfConfig exists
    if (!this.pdfConfig) return;

    // Now TypeScript knows pdfConfig is not null
    const config = this.pdfConfig;

    this.pdfService.generate(config).then((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${config.title}.pdf`; // use config.title safely
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
