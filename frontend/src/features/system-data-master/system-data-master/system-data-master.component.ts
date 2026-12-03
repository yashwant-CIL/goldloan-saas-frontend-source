import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MasterGroup } from './system-data-models';
import { BehaviorSubject } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { API_ENDPOINTS } from '../../../app/core/api/api.config';
import { getAppEnv } from '../../../app/core/config/app-env';
import { InputboxComponent } from '../../../shared/components/atomic/inputbox/inputbox.component';
import { IMAGES } from '../../../utils/images.constants';
import { IconComponent } from '../../../shared/components/atomic/icon/icon.component';

@Component({
  selector: 'app-system-data-master',
  standalone: true,
  imports: [CommonModule, InputboxComponent, IconComponent],
  templateUrl: './system-data-master.component.html',
  styleUrl: './system-data-master.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SystemDataMasterComponent implements OnInit {
  img = IMAGES;
  private router = inject(Router);
  private http = inject(HttpClient);
  private searchQuery$ = new BehaviorSubject<string>('');
  searchQuery = '';
  readonly summaryLoaded = signal(false);
  protected baseData: MasterGroup[] = [
    {
      category: 'BUSINESS ENTITIES',
      items: [
        {
          id: 'customer',
          title: 'Customer Master',
          description: 'Manage customer profiles, KYC status, and relationships.',
          icon: this.img.BUILDING_OFFICE,
          metricValue: 142,
          metricLabel: 'Active',
          theme: 'blue',
        },
        {
          id: 'loan',
          title: 'Loan Master',
          description: 'Configure loan products, interest rates, and terms.',
          icon: this.img.HAND_DOLLAR,
          metricValue: 24,
          metricLabel: 'Types',
          theme: 'emerald',
        },
        {
          id: 'account',
          title: 'Account Master',
          description: 'Define account ledgers, categories, and accounting rules.',
          icon: this.img.WALLET_FILL,
          metricValue: 8401,
          metricLabel: 'Total',
          theme: 'purple',
        },
      ],
    },
    {
      category: 'SYSTEM & ACCESS',
      items: [
        {
          id: 'general',
          title: 'General Master',
          description: 'Global system settings, drop-down values, and parameters.',
          icon: this.img.SETTINGS_LINE,
          metricValue: 48,
          metricLabel: 'Variables',
          theme: 'orange',
        },
        {
          id: 'roles',
          title: 'Roles Master',
          description: 'Define user designations, reporting hierarchies, and levels.',
          icon: this.img.MANAGER_FILL,
          metricValue: 12,
          metricLabel: 'Roles',
          theme: 'indigo',
        },
        {
          id: 'role-rights',
          title: 'Role Rights Master',
          description: 'Map precise permissions and module access to specific roles.',
          icon: this.img.KEY_FIlL,
          metricValue: 256,
          metricLabel: 'Policies',
          theme: 'pink',
        },
        {
          id: 'branch-registration',
          title: 'Branch Registration',
          description:
            'Onboard and configure branch network, vault, and operational specifications.',
          icon: this.img.BUILDING_OFFICE,
          metricValue: 1,
          metricLabel: 'New Form',
          theme: 'blue',
        },
      ],
    },
  ];

  // filteredGroups$: Observable<MasterGroup[]> = combineLatest([
  //   this.baseData$,
  //   this.searchQuery$
  // ]).pipe(
  //   map(([groups, query]) => {
  //     if (!query.trim()) return groups;

  //     const lowerQuery = query.toLowerCase();
  //     return groups.map(group => ({
  //       ...group,
  //       items: group.items.filter(item =>
  //         item.title.toLowerCase().includes(lowerQuery) ||
  //         item.description.toLowerCase().includes(lowerQuery)
  //       )
  //     })).filter(group => group.items.length > 0);
  //   })
  // );
  ngOnInit(): void {
    this.http
      .get<Record<string, any>>(`${getAppEnv().apiBaseUrl}${API_ENDPOINTS.MASTERS.SUMMARY}`)
      .subscribe({
        next: (res) => {
          const counts = (res?.['counts'] || {}) as Record<string, number>;
          const customerSum =
            (counts['qualification'] || 0) +
            (counts['income-slab'] || 0) +
            (counts['name-prefix'] || 0) +
            (counts['name-suffix'] || 0) +
            (counts['country'] || 0) +
            (counts['state'] || 0) +
            (counts['district'] || 0) +
            (counts['tehsil'] || 0) +
            (counts['city-village'] || 0) +
            (counts['relations'] || 0) +
            (counts['religion'] || 0) +
            (counts['caste'] || 0) +
            (counts['category'] || 0) +
            (counts['language'] || 0);
          const loanSum =
            (counts['loan-product'] || 0) + (counts['assets'] || 0) + (counts['purpose'] || 0);

          this.baseData = this.baseData.map((g) => ({
            ...g,
            items: g.items.map((item) => {
              if (item.id === 'customer') return { ...item, metricValue: customerSum };
              if (item.id === 'loan') return { ...item, metricValue: loanSum };
              if (item.id === 'roles') return { ...item, metricValue: Number(res?.['roles'] || 0) };
              if (item.id === 'branch-registration')
                return { ...item, metricValue: Number(res?.['branches'] || 0), metricLabel: 'Active' };
              if (item.id === 'general')
                return { ...item, metricValue: Number(res?.['total_master_items'] || 0) };
              return item;
            }),
          }));
          this.summaryLoaded.set(true);
        },
      });
  }

  onSearchChange(value: string): void {
    this.searchQuery$.next(value);
  }

  onCardClick(cardId: string): void {
    if (cardId === 'branch-registration') {
      void this.router.navigate(['/maintenance/branch-network/branch-registration']);
    } else if (cardId === 'customer') {
      void this.router.navigate(['/maintenance/customer-master/qualification-config']);
    } else if (cardId === 'loan') {
      void this.router.navigate(['/maintenance/loan-master/loan-product-config']);
    } else {
      void this.router.navigate(['/tenant']);
    }
  }
}
