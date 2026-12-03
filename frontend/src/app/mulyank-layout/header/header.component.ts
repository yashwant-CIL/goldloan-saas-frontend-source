import { Component, ElementRef, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { IMAGES } from '../../../utils/images.constants';
import { SidebarService } from '../../../shared/services/sidebar.service';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent {
  images = IMAGES;

  private authService = inject(AuthService);
  private router = inject(Router);
  searchTerm = '';

  get user() {
    const authUser = this.authService.currentUser();
    return {
      name: authUser?.name || authUser?.email || 'User',
      role: authUser?.roles.join(', ') || 'Authenticated',
      email: authUser?.email || '',
      branch: authUser?.tenantName || 'NBFC Workspace',
      notifications: 4,
    };
  }

  isMobileSearchOpen: boolean = false;
  isProfileDropdownOpen: boolean = false;
  isNotificationsOpen: boolean = false;

  public sidebarService = inject(SidebarService);
  private eRef = inject(ElementRef);

  constructor() {}

  @HostListener('document:click', ['$event'])
  clickout(event: MouseEvent) {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.isProfileDropdownOpen = false;
      this.isNotificationsOpen = false;
    }
  }

  onGlobalSearch() {
    const q = this.searchTerm.trim();
    if (!q) {
      void this.router.navigate(['/maker/new-application']);
      return;
    }
    void this.router.navigate(['/maker/new-application'], { queryParams: { search: q } });
    this.isMobileSearchOpen = false;
  }

  toggleNotifications() {
    this.isNotificationsOpen = !this.isNotificationsOpen;
    if (this.isNotificationsOpen) {
      this.isProfileDropdownOpen = false;
    }
  }

  navigateNotification(route: string) {
    this.isNotificationsOpen = false;
    void this.router.navigate([route]);
  }

  toggleMobileSearch() {
    this.isMobileSearchOpen = !this.isMobileSearchOpen;
  }

  toggleProfileDropdown() {
    this.isProfileDropdownOpen = !this.isProfileDropdownOpen;
    if (this.isProfileDropdownOpen) {
      this.isNotificationsOpen = false;
    }
  }

  toggleSidebar() {
    this.sidebarService.toggleMobileSidebar();
  }

  logout() {
    this.authService.logout();
    this.isProfileDropdownOpen = false;
  }

  goToResponsibilityHome() {
    const home = this.authService.getResponsibilityHomeRoute();
    this.router.navigateByUrl(home);
  }
}
