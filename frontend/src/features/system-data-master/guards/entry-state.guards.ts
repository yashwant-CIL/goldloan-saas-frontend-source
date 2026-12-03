import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { map, Observable } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { QualificationStateService } from '../customer-master/qualification-config/qualification-quanfig.service';
import { IncomeSlabStateService } from '../customer-master/income-slab-config/income-slab-config.service';
import { RelatitonStateService } from '../customer-master/relations-config/relation-config.service';
import { LoanStateService } from '../loan-master/loan-product-config/loan-product-config.service';
import { NamePrefixStateService } from '../customer-master/name-prefix-config/name-prefix-congif.service';
import { NameSuffixStateService } from '../customer-master/name-suffix-config/name-suffix-config.service';
import { ReligionStateService } from '../customer-master/religion-config/religion.service';
import { CasteStateService } from '../customer-master/cast-config/caste.service';
import { CategoryesStateService } from '../customer-master/category-config/category-config.service';
import { LanguageStateService } from '../customer-master/language-config/language-config.service';
import { AssetsService } from '../loan-master/assets-config/assets.service';
import { CountryStateService } from '../customer-master/country-config/country-config.service';
import { StateStateService } from '../customer-master/state-config/state-config.service';
import { DistrictStateService } from '../customer-master/district-config/district.service';
import { TehsilStateService } from '../customer-master/tehsil-config/tehsil.service';

function buildAbsolutePath(route: ActivatedRouteSnapshot, targetPath: string): string {
  const parentSegments =
    route.parent?.pathFromRoot.flatMap((s) => s.url.map((seg) => seg.path)).filter(Boolean) ?? [];
  return '/' + [...parentSegments, targetPath].join('/');
}

/**
 * Landing guard: on entry, redirect to `populatedPath` if list has data,
 * else `emptyPath`. Use on the base/entry route (e.g. loan-product-config,
 * relation-config, qualification-categories).
 */
export function createEntryStateGuard<T>(
  loadFn: () => Observable<T[]>,
  populatedPath: string,
): CanActivateFn {
  return (route: ActivatedRouteSnapshot) => {
    const router = inject(Router);

    return loadFn().pipe(
      map((list) => {
        if (list.length > 0) {
          return router.parseUrl(buildAbsolutePath(route, populatedPath));
        }
        return true;
      }),
    );
  };
}

// Qualification config
export const qualificationEntryGuard = createEntryStateGuard(
  () => inject(QualificationStateService).loadOnce(),
  'add-qualification',
);

// Name Prefix config
export const namePrefixEntryGuard = createEntryStateGuard(
  () => inject(NamePrefixStateService).loadOnce(),
  'add-name-prefix',
);

// Name Suffix config
export const nameSuffixEntryGuard = createEntryStateGuard(
  () => inject(NameSuffixStateService).loadOnce(),
  'add-name-suffix',
);

// Country config
export const countryEntryGuard = createEntryStateGuard(
  () => inject(CountryStateService).loadOnce(),
  'add-country',
);

// State config
export const stateEntryGuard = createEntryStateGuard(
  () => inject(StateStateService).loadOnce(),
  'add-state',
);

// District config
export const districtEntryGuard = createEntryStateGuard(
  () => inject(DistrictStateService).loadOnce(),
  'add-district',
);

// Taluka config
export const talukaEntryGuard = createEntryStateGuard(
  () => inject(TehsilStateService).loadOnce(),
  'add-tehsil',
);

// Taluka city/village config
export const cityVillageEntryGuard = createEntryStateGuard(
  () => inject(TehsilStateService).loadOnce(),
  'add-city-village',
);

export const religionEntryGuard = createEntryStateGuard(
  () => inject(ReligionStateService).loadOnce(),
  'add-religion',
);

// Caste config
export const casteEntryGuard = createEntryStateGuard(
  () => inject(CasteStateService).loadOnce(),
  'add-caste',
);

// Category Config
export const categoryEntryGuard = createEntryStateGuard(
  () => inject(CategoryesStateService).loadOnce(),
  'add-category',
);

// Language config
export const languageEntryGuard = createEntryStateGuard(
  () => inject(LanguageStateService).loadOnce(),
  'add-language',
);

// Income Slab config
export const incomeSlabEntryGuard = createEntryStateGuard(
  () => inject(IncomeSlabStateService).loadOnce(),
  'add-income-slab',
);

// Relation config
export const relationEntryGuard = createEntryStateGuard(
  () => inject(RelatitonStateService).loadOnce(),
  'add-relations-list',
);

export const loanEntryGuard = createEntryStateGuard(
  () => inject(LoanStateService).loadOnce(),
  'add-loan-product',
);

export const LoanAssetsEntryGuard = createEntryStateGuard(
  () => inject(AssetsService).loadOnce(),
  'add-assets',
);

export const loanPurposeEntryGuard = createEntryStateGuard(
  () => inject(LoanStateService).loadOnce(),
  'add-loan-purpose',
);

export function createSectionLandingGuard(): CanActivateFn {
  return (route: ActivatedRouteSnapshot) => {
    const router = inject(Router);
    const auth = inject(AuthService);

    const siblingRoutes = route.parent?.routeConfig?.children ?? [];

    const target = siblingRoutes.find((r) => {
      const requiredAccess = r.data?.['access'];
      if (!requiredAccess || !r.path || r.path === '') return false;
      return auth.hasAccess(requiredAccess);
    });

    if (!target?.path) {
      return router.parseUrl('/unauthorized');
    }

    const parentSegments =
      route.parent?.pathFromRoot.flatMap((s) => s.url.map((seg) => seg.path)).filter(Boolean) ?? [];

    const fullPath = '/' + [...parentSegments, target.path].join('/');

    return router.parseUrl(fullPath);
  };
}
