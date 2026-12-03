import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { CardComponent } from '../../../shared/components/molecules/cards/card.component';
import { UploadinputComponent } from '../../../shared/components/atomic/uploadinput/uploadinput.component';
import { IMAGES } from '../../../utils/images.constants';
import { TableColumn } from '../../../shared/components/common-interfaces/table-config';
import { CiTableComponent } from '../../../shared/components/molecules/ci-table/ci-table.component';
import { GoldArticalService } from '../../../shared/services/gold-artical.service';
import { ToastService } from '../../../shared/services/toast.service';
export interface Application {
  appId?: string;
  gold_product_name?: string;
  customerPhone?: string;
  customerImg?: string;
  submissionDate?: string;
  status?: string;
  goldWeight?: number;
  goldNetWeight?: number;
  impurities?: number;
  goldValue?: string;
  purity?: number;
  goldItem?: string;
  assignedStaff?: string;
  hallmark?: string;
  staffRole?: string;
  EstValue: number;
  ltv?: string;
  lastUpdated: string;
  priority?: 'High' | 'Medium' | 'Low';
  actions?: unknown;
  doc?: [];
}
export interface VaultingData {
  packetId: string;
  branch: string;
  locker: string;
  sealStatus: string;
  timestamp: string;
  eligibleAmount: number;
}

@Component({
  selector: 'app-gold-artical-review',
  standalone: true,
  imports: [CardComponent, CommonModule, UploadinputComponent, CiTableComponent],
  templateUrl: './gold-artical-review.component.html',
  styleUrl: './gold-artical-review.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldArticalReviewComponent implements OnInit {
  private goldArticalService = inject(GoldArticalService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });

  footerData = {
    totalNetWeight: 0,
    totalValue: 0,
  };
  img = IMAGES;
  netWeight = 0;
  appraisedValue = 0;
  data = signal<VaultingData>({
    packetId: 'PKT-PENDING',
    branch: 'Main Vault',
    locker: 'L-402-B',
    sealStatus: 'Pending Seal',
    timestamp: '-',
    eligibleAmount: 0,
  });

  recentApplications$ = new BehaviorSubject<Application[]>([]);

  ngOnInit(): void {
    const code = this.goldArticalService.latestAppraisalCode();
    if (code) {
      this.loadAppraisal(code);
    } else {
      this.goldArticalService.fetch('ALL', 0, 10).subscribe((res) => {
        const first = res.content?.[0];
        if (first?.id) {
          this.loadAppraisal(first.id);
        }
      });
    }
  }

  private loadAppraisal(lookup: string): void {
    this.goldArticalService.getAppraisal(lookup).subscribe({
      next: (app) => {
        if (!app) return;
        this.netWeight = Number(app.totalNetWeight ?? 0);
        this.appraisedValue = Number(app.totalValue ?? 0);
        this.footerData = {
          totalNetWeight: this.netWeight,
          totalValue: this.appraisedValue,
        };
        this.data.set({
          packetId: app.packetId || 'PKT-PENDING',
          branch: app.branch || 'Main Vault',
          locker: app.locker || 'L-402-B',
          sealStatus: app.sealStatus || 'Sealed & Secured',
          timestamp: app.timestamp || '-',
          eligibleAmount: Number(app.eligibleAmount ?? 0),
        });
        this.recentApplications$.next(Array.isArray(app.items) ? app.items : []);
      },
      error: () => {},
    });
  }

  onSubmit() {
    this.toastService.success('Appraisal Submitted', {
      description: `Packet ${this.data().packetId} queued for Checker sanction verification.`,
    });
    this.router.navigate(['../gold-appraiser-dashboard'], { relativeTo: this.route });
  }

  onEdit() {
    this.router.navigate(['../gold-appraiser-form'], { relativeTo: this.route });
  }

  tableColumns: TableColumn<Application>[] = [
    // { key: 'appId', label: 'APPLICATION ID', sortable: true, template: 'appIdTpl' },
    {
      key: 'gold_product_name',
      label: 'Item Desc.',
      sortable: true,
      template: 'goldProductTpl',
      headerClass: ' uppercase ',
    },
    {
      key: 'goldWeight',
      label: 'Gross Wt.',
      sortable: false,
      template: 'goldTpl',
      headerClass: ' uppercase ',
    },
    {
      key: 'impurities',
      label: 'impurities',
      sortable: false,
      template: 'goldImpurityTpl',
      headerClass: ' uppercase ',
    },
    {
      key: 'goldNetWeight',
      label: 'Net Wt.',
      sortable: false,
      template: 'goldNetWeightTpl',
      headerClass: ' uppercase ',
    },
    {
      key: 'purity',
      label: 'purity',
      sortable: false,
      template: 'goldPurityTpl',
      headerClass: ' uppercase ',
    },

    {
      key: 'hallmark',
      label: 'Hallmark',
      sortable: true,
      template: 'statusTpl',
      headerClass: ' uppercase ',
    },
    {
      key: 'EstValue',
      label: 'Est. Value (₹)',
      sortable: true,
      template: 'amountTpl',
      headerClass: ' uppercase ',
    },

    {
      key: 'actions',
      label: 'View',
      sortable: false,
      template: 'actionsTpl',
      headerClass: ' uppercase ',
    },
  ];

  // computed formatted amount
  amountParts = computed(() => {
    const value = Number(this.data()?.eligibleAmount ?? 0);

    const fixed = value.toFixed(2); // "364178.00"
    const [int, dec] = fixed.split('.');

    return {
      int: Number(int).toLocaleString('en-IN'),
      dec,
    };
  });

  APPLICATION_DOCS = [
    {
      appId: '#GL-2024-001',
      docs: [
        { title: 'Front View', url: 'assets/Image/gold1.png' },
        { title: 'Back View', url: 'assets/Image/gold2.png' },
        { title: 'Hallmark', url: 'assets/Image/gold3.png' },
        { title: 'Weight Slip', url: 'assets/Image/goldsleep (1).jpg' },
      ],
    },
    {
      appId: '#GL-2024-002',
      docs: [
        { title: 'Front View', url: 'assets/Image/gold1.png' },
        { title: 'Back View', url: 'assets/Image/gold2.png' },
      ],
    },
    {
      appId: '#GL-2024-003',
      docs: [
        { title: 'Front View', url: 'assets/Image/gold1.png' },
        { title: 'Back View', url: 'assets/Image/gold2.png' },
        { title: 'Hallmark', url: 'assets/Image/gold3.png' },
        { title: 'Weight Slip', url: 'assets/Image/gold4.png' },
      ],
    },
  ];

  selectedItem: {
    appId?: string;
    docs?: {
      title?: string;
      url?: string;
    }[];
  } | null = null;

  articalView(id: string) {
    this.selectedItem = this.APPLICATION_DOCS.find((x) => x.appId === id) || null;
  }
}
