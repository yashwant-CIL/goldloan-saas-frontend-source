import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommingsoonComponent } from '../commingsoon/commingsoon.component';

@Component({
  selector: 'app-kyc-verification',
  standalone: true,
  imports: [CommonModule, CommingsoonComponent],
  templateUrl: './kyc-verification.component.html',
  styleUrl: './kyc-verification.component.scss',
})
export class KycVerificationComponent {}
