import { Injectable, inject, signal, Signal } from '@angular/core';
import { Router, NavigationEnd, Route, Routes, ActivatedRouteSnapshot } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PermissionService } from '../../../core/auth/permission.service'; // Adjust to your actual auth path
import { BreadcrumbItem } from './breadcrumb-module';

/** Shape expected in route `data` for any route that should appear in breadcrumbs. */
interface BreadcrumbRouteData {
  breadcrumb?: string;
  access?: string;
  /** path of another route (its `path` value) that this crumb should chain after */
  parent?: string;
}

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbService {
  private readonly router = inject(Router);
  private readonly session = inject(PermissionService);

  private readonly _breadcrumbs = signal<readonly BreadcrumbItem[]>([]);
  private readonly _errorState = signal<string | null>(null);

  public readonly breadcrumbs: Signal<readonly BreadcrumbItem[]> = this._breadcrumbs.asReadonly();
  public readonly errorState: Signal<string | null> = this._errorState.asReadonly();

  // Flattened path -> Route lookup, built once from the app's route config.
  // Needed because these routes are siblings with full-string paths, not an
  // actual nested tree, so we can't walk ActivatedRouteSnapshot.firstChild
  // to collect the whole trail.
  private readonly _routesByPath = new Map<string, Route>();

  constructor() {
    this.flattenRoutes(this.router.config);

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe({
        next: () => this.buildTrail(),
        error: () => this._errorState.set('Router event subscription error encountered.'),
      });
  }

  private flattenRoutes(routes: Routes, parentPath = ''): void {
    for (const route of routes) {
      if (route.path !== undefined) {
        // route.path here is expected to be the FULL path string per your setup
        // (e.g. 'maintenance/customer-master/qualification-config'), not a segment.
        this._routesByPath.set(route.path, route);
      }
      if (route.children) {
        this.flattenRoutes(route.children, route.path ?? parentPath);
      }
    }
  }

  private buildTrail(): void {
    try {
      const leafSnapshot = this.getDeepestSnapshot(this.router.routerState.snapshot.root);
      const leafRoute = leafSnapshot?.routeConfig;

      if (!leafRoute || leafRoute.path === undefined) {
        this._breadcrumbs.set([]);
        this._errorState.set(null);
        return;
      }

      // Walk the `parent` chain starting at the current route, collecting
      // nodes leaf-first, then reverse so the trail reads root -> leaf.
      const chain: BreadcrumbItem[] = [];
      let currentPath: string | undefined = leafRoute.path;
      const visited = new Set<string>(); // guards against accidental circular `parent` references

      while (currentPath !== undefined && !visited.has(currentPath)) {
        visited.add(currentPath);

        const route: Route | undefined = this._routesByPath.get(currentPath);
        if (!route) break;

        const data = (route.data ?? {}) as BreadcrumbRouteData;
        if (data.breadcrumb) {
          const isPermitted = !data.access || this.session.hasPermission(data.access);
          chain.push({
            label: data.breadcrumb,
            url: isPermitted ? `/${currentPath}` : null,
          });
        }

        currentPath = data.parent;
      }

      chain.reverse();
      this._breadcrumbs.set(chain);
      this._errorState.set(null);
    } catch (error: unknown) {
      this._breadcrumbs.set([]);
      this._errorState.set(
        error instanceof Error ? error.message : 'Failed processing route parameters',
      );
    }
  }

  private getDeepestSnapshot(snapshot: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
    let current = snapshot;
    while (current.firstChild) {
      current = current.firstChild;
    }
    return current;
  }
}
