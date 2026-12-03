import { Routes } from '@angular/router';
import { GoldArticalRouteComponent } from './gold-artical-route/gold-artical-route.component';

export const GOLD_ARTICLE_ROUTES: Routes = [
  {
    path: '',
    component: GoldArticalRouteComponent,

    children: [
      {
        path: '',
        redirectTo: 'gold-appraiser-dashboard',
        pathMatch: 'full',
      },
      {
        path: 'gold-appraiser-dashboard',
        loadComponent: () =>
          import('./gold-artical-dashboard/gold-artical-dashboard.component').then(
            (m) => m.GoldArticalDashboardComponent,
          ),
      },
      {
        path: 'gold-appraiser-form',
        loadComponent: () =>
          import('./gold-artical/gold-artical.component').then((m) => m.GoldArticalComponent),
      },
      {
        path: 'gold-appraiser-review',
        loadComponent: () =>
          import('./gold-artical-review/gold-artical-review.component').then(
            (m) => m.GoldArticalReviewComponent,
          ),
      },
    ],
  },
];
