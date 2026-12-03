import { Component, Input, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { MenuItem } from './sidebar.constants';
import { IMAGES } from '../../../utils/images.constants';
import { IconComponent } from '../../../shared/components/atomic/icon/icon.component';

@Component({
  selector: 'app-sidebar-item',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  template: `
    <div class="animate-fade-in">
      <button
        (click)="toggleOrNavigate()"
        type="button"
        class="w-full text-left group flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 ease-in-out relative overflow-hidden"
        [ngClass]="{
          'bg-[#1e2e5c] text-white shadow-md': isActive(),
          'text-gray-600 hover:bg-gray-50 hover:text-gray-900': !isActive(),
          'justify-center': isCollapsed,
        }"
      >
        <!-- Icon -->
        <app-icon
          [src]="item.icon"
          className="w-5 h-5 mt-1.5 flex-shrink-0 transition-all duration-200"
          [color]="isActive() ? '#FFFFFF' : '#4B5563'"
        />

        <!-- Label -->
        <span
          class="whitespace-nowrap font-medium text-[14px] transition-all duration-300 origin-left flex-1"
          [ngClass]="{
            'opacity-0 w-0 scale-90 translate-x-[-10px]': isCollapsed,
            'opacity-100 w-auto scale-100': !isCollapsed,
          }"
        >
          {{ item.label }}
        </span>

        <!-- Submenu Icon -->
        @if (item.children && item.children.length > 0 && !isCollapsed) {
          <img
            [src]="images.DOWN_ARROW"
            alt="Toggle Submenu"
            class="w-3 h-3 ml-auto transition-transform duration-200"
            [class.rotate-180]="isExpanded()"
            [ngClass]="{ 'brightness-0 invert': isActive() }"
          />
        }

        <!-- Tooltip for collapsed state -->
        @if (isCollapsed) {
          <div
            class="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap z-50"
          >
            {{ item.label }}
          </div>
        }
      </button>

      <!-- RECURSION: Submenu -->
      @if (item.children && item.children.length > 0 && isExpanded() && !isCollapsed) {
        <ul class="pl-8 pr-3 py-1 space-y-1 mt-1">
          @for (child of item.children; track child.label) {
            <li>
              <app-sidebar-item
                [item]="child"
                [isCollapsed]="isCollapsed"
                [level]="level + 1"
              ></app-sidebar-item>
            </li>
          }
        </ul>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
    `,
  ],
})
export class SidebarItemComponent {
  @Input() item!: MenuItem;
  @Input() isCollapsed: boolean = false;
  @Input() level: number = 0;

  private router = inject(Router);
  images = IMAGES;

  private currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  isExpanded = signal(false);

  constructor() {
    effect(() => {
      const url = this.currentUrl();
      if (this.item?.expanded || this.item?.children?.some((child) => child.route && url.startsWith(child.route))) {
        this.isExpanded.set(true);
      }
    });
  }

  isActive(): boolean {
    const cleanUrl = this.currentUrl().split('?')[0].split('#')[0];
    if (!this.item.route) {
      if (this.item.children) {
        return this.item.children.some((child) => {
          const childRoute = (child.route || '').split('?')[0];
          return !!childRoute && (cleanUrl === childRoute || cleanUrl.startsWith(childRoute + '/'));
        });
      }
      return false;
    }

    const targetRoute = this.item.route.split('?')[0];
    if (this.item.route.includes('?')) {
      return this.currentUrl() === this.item.route;
    }

    // Previous exact match only:
    // return cleanUrl === targetRoute;

    // Match both exact route and nested horizontal tab child routes (e.g. /admin-console/organization-setup/overview):
    return cleanUrl === targetRoute || cleanUrl.startsWith(targetRoute + '/');
  }

  toggleOrNavigate() {
    if (this.item.children && this.item.children.length > 0) {
      this.isExpanded.update((v) => !v);
    } else if (this.item.route) {
      this.router.navigate([this.item.route]);
    }
  }
}
