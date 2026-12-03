import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, SidebarComponent],
  templateUrl: './mainLayout.component.html',
  // No styleUrl needed as we are using Tailwind CSS exclusively
})
export class MainLayoutComponent {
  private router = inject(Router);

  get isLoanConfig(): boolean {
    return (
      this.router.url.includes('/loan-configuration') ||
      this.router.url.includes('/scheme-configuration') ||
      this.router.url.includes('/checker-dashboard') ||
      this.router.url.includes('/checker-application-management') ||
      this.router.url.includes('/application-management-dashboard') ||
      this.router.url.includes('/gold-artical') ||
      this.router.url.includes('/recovery-cases') ||
      this.router.url.includes('/officer-performance-recovery-dashboard') ||
      this.router.url.includes('/officer-my-Escalations') ||
      this.router.url.includes('/officer-follow-up-manager') ||
      this.router.url.includes('/officer-follow-up-activity-log') ||
      this.router.url.includes('/officer-escalate-case') ||
      this.router.url.includes('/mgr-escalation-review') ||
      this.router.url.includes('/maintenance')
    );
  }
}
