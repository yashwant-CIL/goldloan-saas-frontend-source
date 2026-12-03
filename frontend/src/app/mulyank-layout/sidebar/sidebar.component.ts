import { Component, signal, computed, HostListener, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { IMAGES } from '../../../utils/images.constants';
import { SidebarService } from '../../../shared/services/sidebar.service';
import { AuthService } from '../../../core/auth/auth.service';
import { PermissionService } from '../../../core/auth/permission.service';
import {
  ADMIN_CONSOLE_SIDEBAR_CONFIG,
  SIDEBAR_CONFIG,
  MenuItem,
  MenuSection,
  MAINTENANCE_SIDEBAR_CONFIG,
} from './sidebar.constants';
import { SidebarItemComponent } from './sidebar-item.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
const MAINTENANCE_ROOT = '/maintenance';
const DEFAULT_BACK_ROUTE = '/dashboard';
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarItemComponent],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {
  isCollapsed = signal(false);
  activeTab = signal('Dashboard Home');

  images = IMAGES;

  private router = inject(Router);
  public sidebarService = inject(SidebarService);
  public authService = inject(AuthService);
  private permService = inject(PermissionService);
  private lastMainRoute = signal(DEFAULT_BACK_ROUTE);
  /* PREVIOUS CODE - HARDCODED MENU SECTIONS
  menuSections: MenuSection[] = [
    {
      title: 'MAIN',
      items: [
        {
          label: 'Dashboard Home',
          icon: IMAGES.DASHBOARD_HOME,
          route: '/dashboard',
          accessId: 'dashboard',
        },
        {
          label: 'Maker',
          icon: IMAGES.APPLICATIONS,
          accessId: 'maker',
          children: [
            {
              label: 'New Application',
              icon: IMAGES.NEW_APPLICATION,
              route: '/maker/new-application',
              accessId: 'new-application',
            },
            {
              label: 'Customer Onboarding',
              icon: IMAGES.NEW_APPLICATION,
              route: '/maker/customer-onboarding',
              accessId: 'customer-onboarding',
            },
            {
              label: 'Onboarding Dashboard',
              icon: IMAGES.DASHBOARD_HOME,
              route: '/maker/customer-onboarding-dashboard',
              accessId: 'customer-onboarding',
            },
            {
              label: 'Onboarding Form',
              icon: IMAGES.PLUS,
              route: '/maker/customer-onboarding-form',
              accessId: 'customer-onboarding',
            },
            {
              label: 'KYC Detail Form',
              icon: IMAGES.PLUS,
              route: '/maker/kyc-detail-form',
              accessId: 'customer-onboarding',
            },
          ],
        },

        {
          label: 'Checker',
          icon: IMAGES.SETTINGS,
          // route: '/checker',
          children: [
            { label: 'Checker Dashboard', icon: IMAGES.LIST, route: '/checker-dashboard' },
            {
              label: 'Application Management',
              icon: IMAGES.PLUS,
              route: '/application-management-dashboard',
            },
          ],
        },

        {
          label: 'Gold Artical',
          icon: IMAGES.NEW_APPLICATION,
          accessId: 'gold-artical',
          children: [
            //      {
            //   label: 'Gold Artical',
            //   icon: IMAGES.NEW_APPLICATION,
            //   route: '/gold-artical',
            //   accessId: 'gold-artical',
            // },
            {
              label: 'Gold Artical Form',
              icon: IMAGES.NEW_APPLICATION,
              route: '/gold-artical/gold-artical-form',
              accessId: 'gold-artical',
            },
            {
              label: 'Gold Artical Dashboard',
              icon: IMAGES.NEW_APPLICATION,
              route: '/gold-artical/gold-artical-dashboard',
              accessId: 'gold-artical',
            },
            {
              label: 'Gold Artical Review',
              icon: IMAGES.NEW_APPLICATION,
              route: '/gold-artical/gold-artical-review',
              accessId: 'gold-artical',
            },
          ],
        },
      ],
    },
    {
      title: 'WORKFLOW',
      items: [
        {
          label: 'KYC & Verification',
          icon: IMAGES.KYC_VERIFICATION,
          badge: '5',
          badgeColor: 'bg-red-500',
          route: '/kyc-verification',
          accessId: 'kyc-verification',
        },
        {
          label: 'Loan Configuration',
          icon: IMAGES.SETTINGS,
          accessId: 'loan-configuration',
          children: [
            {
              label: 'Create New Loan Product',
              icon: IMAGES.PLUS,
              route: '/loan-configuration',
              accessId: 'loan-configuration',
            },
            {
              label: 'View All Loan Products',
              icon: IMAGES.LIST,
              route: '/review-loan-scheme',
              accessId: 'review-loan-scheme',
            },
            {
              label: 'Create New Scheme',
              icon: IMAGES.PLUS,
              route: '/scheme-configuration',
              accessId: 'scheme-configuration',
            },
            {
              label: 'Review Loan Scheme',
              icon: IMAGES.LIST,
              route: '/scheme-review',
              accessId: 'scheme-review',
            },
            // ... (rest omitted for brevity but following the pattern)
          ],
        },
        // ... (rest of the sections)
      ],
    }
  ];
  */

  private currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  isMaintenanceMode = computed(() => this.currentUrl().startsWith(MAINTENANCE_ROOT));

  private readonly responsibilitySectionMap: Record<string, string[]> = {
    BRANCH_MANAGER: [
      'WORKSPACE & WORK TRAY',
      'MAKER (ORIGINATION)',
      'EVALUATOR (GOLD APPRAISAL)',
      'CHECKER (APPROVALS)',
      'MANAGER (PRODUCTS & SCHEMES)',
      'COLLECTION & RECOVERY (MANAGER)',
      'ANALYTICS & AUDIT',
    ],
    MAKER: ['WORKSPACE & WORK TRAY', 'MAKER (ORIGINATION)'],
    EVALUATOR: ['WORKSPACE & WORK TRAY', 'EVALUATOR (GOLD APPRAISAL)'],
    CHECKER: ['WORKSPACE & WORK TRAY', 'CHECKER (APPROVALS)', 'ANALYTICS & AUDIT'],
    RECOVERY_MANAGER: ['WORKSPACE & WORK TRAY', 'COLLECTION & RECOVERY (MANAGER)', 'ANALYTICS & AUDIT'],
    RECOVERY_OFFICER: ['WORKSPACE & WORK TRAY', 'COLLECTION & RECOVERY (OFFICER)'],
  };

  filteredMenuSections = computed(() => {
    if (this.isMaintenanceMode()) {
      return MAINTENANCE_SIDEBAR_CONFIG.map((section) => ({
        ...section,
        items: this.recursiveFilter(section.items),
      })).filter((section) => section.items.length > 0);
    }

    const resp = this.authService.activeResponsibility();
    if (resp === 'ADMIN_CONSOLE' || (!resp && this.currentUrl().startsWith('/admin-console'))) {
      return ADMIN_CONSOLE_SIDEBAR_CONFIG
        .map((section) => ({
          ...section,
          items: this.filterByPagePermissions(section.items),
        }))
        .filter((section) => section.items.length > 0);
    }

    const allowedTitles = resp ? this.responsibilitySectionMap[resp] : undefined;
    const baseSections = allowedTitles
      ? SIDEBAR_CONFIG.filter((s) => allowedTitles.includes(s.title)).map((s) =>
          s.title === 'WORKSPACE & WORK TRAY'
            ? { ...s, items: s.items.filter((it) => it.route !== '/admin-console') }
            : s,
        )
      : SIDEBAR_CONFIG;

    if (allowedTitles) {
      // Responsibility was explicitly chosen; still respect explicit page View toggles
      return baseSections
        .map((section) => ({
          ...section,
          items: this.filterByPagePermissions(section.items),
        }))
        .filter((section) => section.items.length > 0);
    }

    return baseSections
      .map((section) => ({
        ...section,
        items: this.recursiveFilter(section.items),
      }))
      .filter((section) => section.items.length > 0);
  });

  private filterByPagePermissions(items: MenuItem[]): MenuItem[] {
    return items
      .filter((item) => (!item.route ? true : this.permService.hasPageAccess(item.route, 'view')))
      .map((item) => ({
        ...item,
        children: item.children ? this.filterByPagePermissions(item.children) : undefined,
      }))
      .filter((item) => !item.children || item.children.length > 0);
  }

  private recursiveFilter(items: MenuItem[]): MenuItem[] {
    return items
      .filter(
        (item) =>
          this.permService.hasModuleAccess(item.accessId) &&
          (!item.route || this.permService.hasPageAccess(item.route, 'view')),
      )
      .map((item) => ({
        ...item,
        children: item.children ? this.recursiveFilter(item.children) : undefined,
      }))
      .filter((item) => !item.children || item.children.length > 0);
  }

  constructor() {
    // Auto-collapse on init if screen is small
    this.checkScreenSize();
    effect(() => {
      const url = this.currentUrl();
      if (!url.startsWith(MAINTENANCE_ROOT)) {
        this.lastMainRoute.set(url);
      }
    });
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
  }

  private checkScreenSize() {
    if (typeof window !== 'undefined') {
      // Check for SSR appropriateness
      if (window.innerWidth < 768) {
        this.isCollapsed.set(false);
      } else {
        this.isCollapsed.set(false);
      }
    }
  }

  toggleSidebar() {
    this.isCollapsed.update((v) => !v);
  }
  goBackFromMaintenance() {
    this.router.navigateByUrl(this.lastMainRoute());
  }

  /* PREVIOUS CODE - REPLACED BY RECURSIVE ITEM LOGIC
  setActive(item: MenuItem) {
    if (item.children) {
      item.expanded = !item.expanded;
      item.isExpanded = !item.isExpanded;
      return;
    }
    this.activeTab.set(item.label);
    if (item.route) {
      this.router.navigate([item.route]);
    }
  }

  isItemActive(item: MenuItem): boolean {
    if (this.activeTab() === item.label) return true;
    if (item.children) {
      return item.children.some((child) => this.activeTab() === child.label);
    }
    return false;
  }
  */
}
