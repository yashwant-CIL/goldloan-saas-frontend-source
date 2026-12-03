import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { ValuationSummary } from '../application-review/application-review.component';

export interface GoldSecurityDetails {
  packetNumber: string;
  location: string;
  insurance: string;
  policy: string;
}

export interface GoldAppraiserDetails {
  name: string;
  role: string;
  id: string;
  experience: string;
  certification: string;
  contact: string;
  image: string;
}

export interface GoldValuationContext {
  date: string;
  time: string;
  branch: string;
  appType: string;
  goldRateUsed: string;
  rateChange: string;
}

@Component({
  selector: 'app-gold-valuation-details',
  standalone: true,
  imports: [CommonModule, CardComponent],
  templateUrl: './gold-valuation-details.component.html',
  styleUrl: './gold-valuation-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldValuationDetailsComponent {
  // Static data matching the image for now, can be made dynamic later

  valuationSummary = input<
    | {
        maxLoan: string;
        totalArticles: number;
        totalNetWt: string;
        goldRate?: string;
        marketValue?: string;
        ltv?: string;
      }
    | null
    | ValuationSummary
  >(null);

  securityDetails = input<GoldSecurityDetails | null>({
    packetNumber: 'LKR-A-104',
    location: 'Main Vault - Shelf B',
    insurance: '₹2,00,000',
    policy: '#INS-2023-8834',
  });

  appraiserDetails = input<GoldAppraiserDetails | null>({
    name: 'Vijay Singh',
    role: 'Senior Gold Valuer',
    id: 'VAL-007',
    experience: '12 Years',
    certification: 'IGI Certified',
    contact: '+91 98765 12345',
    image: 'https://cdn.iconscout.com/icon/free/png-256/free-avatar-370-456322.png',
  });

  context = input<GoldValuationContext | null>({
    date: 'October 26, 2023',
    time: '02:45 PM IST',
    branch: 'Mumbai Central Branch',
    appType: 'New Loan',
    goldRateUsed: '₹6,250/gram',
    rateChange: '+2.5% from previous day',
  });
}
