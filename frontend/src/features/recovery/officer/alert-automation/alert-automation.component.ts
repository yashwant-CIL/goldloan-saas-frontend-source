import { ChangeDetectionStrategy, Component, computed, input, signal, OnInit } from '@angular/core';
import {
  AlertsAutomationConfig,
  ReminderChannel,
  ReminderSummary,
  SystemAlert,
} from '../module/alerts-automation.models';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../../../utils/images.constants';

@Component({
  selector: 'app-alert-automation',
  imports: [CommonModule, IconComponent],
  templateUrl: './alert-automation.component.html',
  styleUrl: './alert-automation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertAutomationComponent {
  img = IMAGES;

  readonly config = input<AlertsAutomationConfig>({});

  protected readonly alerts = computed<readonly SystemAlert[]>(() => this.config()?.alerts || []);

  protected readonly reminderSummary = computed<readonly ReminderSummary[]>(
    () => this.config()?.reminderSummary || [],
  );

  protected onAlertClick(alert: SystemAlert): void {
    console.log('Alert selected:', alert);
  }

  protected onReminderClick(reminder: ReminderSummary): void {
    console.log('Reminder selected:', reminder);
  }

  protected onInstructionClick(): void {
    console.log('Manager instruction clicked');
  }

  protected trackByAlert(_: number, alert: SystemAlert): string {
    return alert.id;
  }

  protected trackByReminder(_: number, reminder: ReminderSummary): string {
    return reminder.id;
  }

  protected getAlertContainerClass(severity: SystemAlert['severity']): string {
    const severityMap: Record<SystemAlert['severity'], string> = {
      critical: 'border-[#FF3B43] bg-[#F3F7FC]',
      warning: 'border-[#F59E0B] bg-[#EEF5F1]',
    };

    return severityMap[severity];
  }

  protected getAlertTimeClass(severity: SystemAlert['severity']): string {
    const severityMap: Record<SystemAlert['severity'], string> = {
      critical: 'text-[#FF4D4F]',
      warning: 'text-[#F59E0B]',
    };

    return severityMap[severity];
  }

  protected getReminderIcon(channel: ReminderChannel): string {
    const iconMap: Record<ReminderChannel, string> = {
      whatsapp: 'whatsapp',
      sms: 'sms',
      email: 'email',
    };

    return iconMap[channel];
  }
}
