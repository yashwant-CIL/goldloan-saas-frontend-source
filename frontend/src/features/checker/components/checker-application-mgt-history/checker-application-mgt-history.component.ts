import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { CheckerGoldService } from '../../../../shared/services/checker.service';
import { IMAGES } from '../../../../utils/images.constants';

interface TimelineEvent {
  id: number;
  title: string;
  description: string;
  status: string;
  meta: string;
  createdAt: string;
}

interface TimelineResponse {
  events: TimelineEvent[];
}

@Component({
  selector: 'app-checker-application-mgt-history',
  standalone: true,
  imports: [CommonModule, CardComponent, ButtonComponent],
  templateUrl: './checker-application-mgt-history.component.html',
  styleUrl: './checker-application-mgt-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckerApplicationMgtHistoryComponent {
  img = IMAGES;
  private goldService = inject(CheckerGoldService);

  get response(): TimelineResponse {
    return {
      events: this.goldService.history(),
    };
  }
}
