import { ChangeDetectionStrategy, Component, Input, OnInit, signal } from '@angular/core';
import { CaseInformation, CaseState } from '../module/escalate-case-view.model';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../../../utils/images.constants';
import { CiFormatPipe } from '../../../../shared/pipes/ci-format-pipe';

@Component({
  selector: 'app-case-info',
  standalone: true,
  imports: [CommonModule, IconComponent, CiFormatPipe],
  templateUrl: './case-info.component.html',
  styleUrl: './case-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseInfoComponent implements OnInit {
  img = IMAGES;
  protected stateSignal = signal<CaseState>({
    data: null,
    loading: true,
    error: null,
  });

  // Intercept inbound store/parent updates smoothly
  @Input() set state(value: CaseState) {
    this.stateSignal.set(value);
  }

  ngOnInit(): void {
    // if (this.stateSignal().loading && !this.stateSignal().data) {
    //   this.loadMockResponse();
    // }
  }

  // private loadMockResponse(): void {
  //   try {
  //     const dummyBackendResponse: CaseInformation = {
  //       caseId: 'RC-2024-00847',
  //       borrowerName: 'Anil Sharma',
  //       borrowerProfileUrl: '#',
  //       outstandingAmount: 345200,
  //       currencyCode: 'INR',
  //       daysPastDue: 87,
  //       lastFollowUpDate: '2024-11-18',
  //       caseStatus: 'No Response',
  //       isActive: true
  //     };

  //     this.stateSignal.set({
  //       data: dummyBackendResponse,
  //       loading: false,
  //       error: null
  //     });
  //   } catch (err: unknown) {
  //     this.stateSignal.set({
  //       data: null,
  //       loading: false,
  //       error: err instanceof Error ? err.message : 'Failed to parse real-time case snapshot.'
  //     });
  //   }
  // }
}
