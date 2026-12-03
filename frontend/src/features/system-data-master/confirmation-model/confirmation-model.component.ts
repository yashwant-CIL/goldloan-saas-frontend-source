import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfirmationModalService } from './confirmation-modal.service';
import { IconComponent } from '../../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../../utils/images.constants';

@Component({
  selector: 'app-confirmation-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './confirmation-model.component.html',
  styleUrl: './confirmation-model.component.scss',
})
export class ConfirmationModalComponent {
  img = IMAGES;
  protected modalService = inject(ConfirmationModalService);

  // Bound to the "type to confirm" input for destructive actions
  protected typedPhrase = signal<string>('');

  protected isPhraseValid(requiredPhrase?: string): boolean {
    if (!requiredPhrase) return true; // no guard configured, nothing to validate
    return this.typedPhrase().trim() === requiredPhrase.trim();
  }

  protected onConfirmClick(requiredPhrase?: string): void {
    if (!this.isPhraseValid(requiredPhrase)) return;
    this.modalService.confirm();
    this.typedPhrase.set('');
  }

  protected onCancelClick(): void {
    this.modalService.cancel();
    this.typedPhrase.set('');
  }
}
