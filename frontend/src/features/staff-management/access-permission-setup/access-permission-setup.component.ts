import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { InputboxComponent } from '../../../shared/components/atomic/inputbox/inputbox.component';
import { ButtonComponent } from '../../../shared/components/atomic/buttons/button.component';
import { CheckboxComponent } from '../../../shared/components/atomic/checkbox/checkbox.component';
import { CardComponent } from '../../../shared/components/molecules/cards/card.component';
import { IMAGES } from '../../../utils/images.constants';
import { ToastService } from '../../../shared/services/toast.service';
import { API_ENDPOINTS } from '../../../app/core/api/api.config';
import { getAppEnv } from '../../../app/core/config/app-env';

// ─── Interfaces ───
interface ResponsibilityModule {
  id: string;
  name: string;
  description: string;
  checked: boolean;
}

interface ResponsibilityBucket {
  id: string;
  name: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  dotClass: string;
  expanded: boolean;
  modules: ResponsibilityModule[];
}

interface AccessPermission {
  bucketId?: string;
  moduleId: string;
  moduleName: string;
  dotClass: string;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

interface Employee {
  id: string;
  member_id?: string;
  employeeId: string;
  name: string;
  professional?: {
    department?: string;
    designation?: string;
    reportingManager?: string;
  };
  canAccess?: string[];
  permissions?: string[];
  accessPermissions?: AccessPermission[];
  [key: string]: unknown;
}

@Component({
  selector: 'app-access-permission-setup',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputboxComponent,
    ButtonComponent,
    CheckboxComponent,
    CardComponent,
  ],
  templateUrl: './access-permission-setup.component.html',
  styleUrl: './access-permission-setup.component.scss',
})
export class AccessPermissionSetupComponent implements OnInit {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  private readonly apiBase = getAppEnv().apiBaseUrl;

  IMAGES = IMAGES;

  // Responsibility buckets matched to actual app.routes.ts roles/features
  responsibilityBuckets: ResponsibilityBucket[] = [
    {
      id: 'workspace_dashboard',
      name: 'Workspace & General',
      colorClass: 'text-indigo-600',
      bgClass: 'bg-indigo-50/40',
      borderClass: 'border-indigo-500',
      dotClass: 'bg-indigo-500',
      expanded: true,
      modules: [
        {
          id: 'dashboard',
          name: 'Main Dashboard',
          description: 'Access the main landing dashboard and overview',
          checked: false,
        },
        {
          id: 'demo-global-components',
          name: 'Global Component Demo',
          description: 'Access the global reusable UI components list',
          checked: false,
        },
        {
          id: 'icons',
          name: 'System Icons',
          description: 'View custom svg icons and application assets',
          checked: false,
        },
      ],
    },
    {
      id: 'core_ops',
      name: 'Core Operations (Maker)',
      colorClass: 'text-blue-600',
      bgClass: 'bg-blue-50/40',
      borderClass: 'border-blue-500',
      dotClass: 'bg-blue-500',
      expanded: true,
      modules: [
        {
          id: 'maker',
          name: 'Maker Dashboard',
          description: 'Access the root maker directory',
          checked: false,
        },
        {
          id: 'new-application',
          name: 'New Application',
          description: 'Process and submit new applications',
          checked: false,
        },
        {
          id: 'customer-onboarding',
          name: 'Customer Onboarding',
          description: 'Manage new customer registrations and details',
          checked: false,
        },
        {
          id: 'kyc-verification',
          name: 'KYC Verification',
          description: 'Perform and approve Know Your Customer checks',
          checked: false,
        },
      ],
    },
    {
      id: 'approvals_checker',
      name: 'Review & Approvals (Checker)',
      colorClass: 'text-amber-600',
      bgClass: 'bg-amber-50/40',
      borderClass: 'border-amber-500',
      dotClass: 'bg-amber-500',
      expanded: true,
      modules: [
        {
          id: 'checker-application-management',
          name: 'Checker Workflow',
          description: 'Review, verify, and approve processed applications',
          checked: false,
        },
        {
          id: 'registration',
          name: 'Registration',
          description: 'Access to the core registration page',
          checked: false,
        },
        {
          id: 'confirmation',
          name: 'Confirmation',
          description: 'Access to the confirmation screens',
          checked: false,
        },
      ],
    },
    {
      id: 'product_config',
      name: 'Product Configuration',
      colorClass: 'text-purple-600',
      bgClass: 'bg-purple-50/40',
      borderClass: 'border-purple-500',
      dotClass: 'bg-purple-500',
      expanded: false,
      modules: [
        {
          id: 'scheme-configuration',
          name: 'Scheme Configuration',
          description: 'Configure master routing for schemes and parameters',
          checked: false,
        },
        {
          id: 'scheme-review',
          name: 'Scheme Review',
          description: 'Review and approve scheme rules',
          checked: false,
        },
        {
          id: 'loan-configuration',
          name: 'Loan Configuration',
          description: 'Configure loan product parameters',
          checked: false,
        },
        {
          id: 'review-loan-scheme',
          name: 'Review Loan Scheme',
          description: 'Review and approve configured loan products',
          checked: false,
        },
      ],
    },
    {
      id: 'admin_management',
      name: 'Administration & Staff',
      colorClass: 'text-green-600',
      bgClass: 'bg-green-50/40',
      borderClass: 'border-green-500',
      dotClass: 'bg-green-500',
      expanded: false,
      modules: [
        {
          id: 'staff-management',
          name: 'Staff Management',
          description: 'Register employees and configure access permissions',
          checked: false,
        },
      ],
    },
  ];

  // Access permissions (derived from checked responsibilities)
  accessPermissions: AccessPermission[] = [];

  selectAllResponsibilities = false;

  // Search State
  searchControl = this.fb.control('', Validators.required);
  isSearching = false;
  isSaving = false;
  searchError = '';
  searchedEmployee: Employee | null = null;

  ngOnInit(): void {
    const queryEmpId = this.route.snapshot.queryParamMap.get('employeeId');
    if (queryEmpId) {
      this.searchControl.setValue(queryEmpId);
      this.searchEmployee();
    }
  }

  // ─── Search Employee Logic ───
  searchEmployee(): void {
    if (this.searchControl.invalid) {
      this.searchControl.markAsTouched();
      return;
    }

    const employeeId = this.searchControl.value?.trim();
    if (!employeeId) return;

    this.isSearching = true;
    this.searchError = '';
    this.searchedEmployee = null;

    const params = new HttpParams().set('q', employeeId);
    this.http
      .get<Record<string, any>>(`${this.apiBase}${API_ENDPOINTS.MEMBERS.SEARCH_EMPLOYEES}`, {
        params,
      })
      .subscribe({
        next: (res) => {
          this.isSearching = false;
          const users = Array.isArray(res?.['employees']) ? (res['employees'] as Employee[]) : [];
          const found = (res?.['employee'] as Employee | null) ?? users[0] ?? null;
          if (found) {
            this.searchedEmployee = found;
            this.searchError = '';
            this.hydratePermissionsFromEmployee(found);
          } else {
            this.searchError = 'Employee not found. Please check the ID, username, or name.';
            this.searchedEmployee = null;
            this.resetPermissionsMatrix();
          }
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error fetching employee:', err);
          this.isSearching = false;
          this.searchError = err?.error?.message || 'Error fetching employee details. Please try again.';
          this.searchedEmployee = null;
        },
      });
  }

  private resetPermissionsMatrix(): void {
    for (const bucket of this.responsibilityBuckets) {
      for (const mod of bucket.modules) {
        mod.checked = false;
      }
    }
    this.accessPermissions = [];
    this.selectAllResponsibilities = false;
  }

  private hydratePermissionsFromEmployee(employee: Employee): void {
    const savedMatrix = Array.isArray(employee.accessPermissions) ? employee.accessPermissions : [];
    const savedCanAccess = new Set(Array.isArray(employee.canAccess) ? employee.canAccess : []);
    const savedPermStrings = new Set(Array.isArray(employee.permissions) ? employee.permissions : []);

    const matrixByModule = new Map<string, AccessPermission>();
    for (const row of savedMatrix) {
      if (row.moduleId) {
        matrixByModule.set(row.moduleId, row);
      }
    }

    const rebuilt: AccessPermission[] = [];
    for (const bucket of this.responsibilityBuckets) {
      for (const mod of bucket.modules) {
        const matrixRow = matrixByModule.get(mod.id);
        const hasPermCode =
          savedPermStrings.has(`${mod.id}_view`) ||
          savedPermStrings.has(`${mod.id}_create`) ||
          savedPermStrings.has(`${mod.id}_edit`) ||
          savedPermStrings.has(`${mod.id}_delete`);
        mod.checked = Boolean(matrixRow) || savedCanAccess.has(mod.id) || hasPermCode;
        if (mod.checked) {
          rebuilt.push({
            bucketId: bucket.id,
            moduleId: mod.id,
            moduleName: mod.name,
            dotClass: bucket.dotClass,
            view: matrixRow ? Boolean(matrixRow.view) : savedPermStrings.has(`${mod.id}_view`) || true,
            create: matrixRow ? Boolean(matrixRow.create) : savedPermStrings.has(`${mod.id}_create`),
            edit: matrixRow ? Boolean(matrixRow.edit) : savedPermStrings.has(`${mod.id}_edit`),
            delete: matrixRow ? Boolean(matrixRow.delete) : savedPermStrings.has(`${mod.id}_delete`),
          });
        }
      }
    }
    this.accessPermissions = rebuilt;
    this.updateSelectAll();
  }

  // ─── Responsibility Logic ───
  toggleBucket(bucket: ResponsibilityBucket): void {
    bucket.expanded = !bucket.expanded;
  }

  toggleModule(mod: ResponsibilityModule): void {
    mod.checked = !mod.checked;
    this.updateSelectAll();
    this.rebuildAccessPermissions();
  }

  toggleSelectAll(): void {
    this.selectAllResponsibilities = !this.selectAllResponsibilities;
    for (const bucket of this.responsibilityBuckets) {
      for (const mod of bucket.modules) {
        mod.checked = this.selectAllResponsibilities;
      }
    }
    this.rebuildAccessPermissions();
  }

  private updateSelectAll(): void {
    this.selectAllResponsibilities = this.responsibilityBuckets.every((b) =>
      b.modules.every((m) => m.checked)
    );
  }

  getCheckedCount(bucket: ResponsibilityBucket): number {
    return bucket.modules.filter((m) => m.checked).length;
  }

  get totalChecked(): number {
    return this.responsibilityBuckets.reduce(
      (sum, b) => sum + b.modules.filter((m) => m.checked).length,
      0
    );
  }

  // ─── Access Permission Logic ───
  private rebuildAccessPermissions(): void {
    const newPerms: AccessPermission[] = [];
    for (const bucket of this.responsibilityBuckets) {
      for (const mod of bucket.modules) {
        if (mod.checked) {
          const existing = this.accessPermissions.find((p) => p.moduleId === mod.id);
          newPerms.push(
            existing ?? {
              bucketId: bucket.id,
              moduleId: mod.id,
              moduleName: mod.name,
              dotClass: bucket.dotClass,
              view: true,
              create: false,
              edit: false,
              delete: false,
            }
          );
        }
      }
    }
    this.accessPermissions = newPerms;
  }

  togglePermission(perm: AccessPermission, type: 'view' | 'create' | 'edit' | 'delete'): void {
    perm[type] = !perm[type];

    // If granting Create, Edit, or Delete, automatically grant View
    if ((type === 'create' || type === 'edit' || type === 'delete') && perm[type]) {
      perm.view = true;
    }

    // If revoking View, automatically revoke all others
    if (type === 'view' && !perm.view) {
      perm.create = false;
      perm.edit = false;
      perm.delete = false;
    }
  }

  grantAll(type: 'view' | 'create' | 'edit' | 'delete'): void {
    const allGranted = this.accessPermissions.every((p) => p[type]);
    for (const perm of this.accessPermissions) {
      perm[type] = !allGranted;
      if ((type === 'create' || type === 'edit' || type === 'delete') && perm[type]) {
        perm.view = true;
      }
      if (type === 'view' && !perm.view) {
        perm.create = false;
        perm.edit = false;
        perm.delete = false;
      }
    }
  }

  onSavePermissions(): void {
    if (!this.searchedEmployee || !this.searchedEmployee.id) {
      this.toast.error('Please search and select an employee first.');
      return;
    }

    const selectedRoutes = this.responsibilityBuckets
      .flatMap((b) => b.modules)
      .filter((m) => m.checked)
      .map((m) => m.id);

    const baseRoutes = ['dashboard', 'icons'];
    const finalCanAccess = [...new Set([...baseRoutes, ...selectedRoutes])];

    const computedPermissions: string[] = [];
    for (const perm of this.accessPermissions) {
      if (perm.view) computedPermissions.push(`${perm.moduleId}_view`);
      if (perm.create) computedPermissions.push(`${perm.moduleId}_create`);
      if (perm.edit) computedPermissions.push(`${perm.moduleId}_edit`);
      if (perm.delete) computedPermissions.push(`${perm.moduleId}_delete`);
    }

    const memberUuid = String(this.searchedEmployee.member_id || this.searchedEmployee.id);
    const body = {
      canAccess: finalCanAccess,
      permissions: computedPermissions,
      accessPermissions: this.accessPermissions.map((p) => ({
        bucketId: p.bucketId || '',
        moduleId: p.moduleId,
        moduleName: p.moduleName,
        view: p.view,
        create: p.create,
        edit: p.edit,
        delete: p.delete,
      })),
    };

    this.isSaving = true;
    this.http
      .put<Record<string, any>>(
        `${this.apiBase}${API_ENDPOINTS.MEMBERS.ACCESS_PERMISSIONS(memberUuid)}`,
        body
      )
      .subscribe({
        next: () => {
          this.isSaving = false;
          if (this.searchedEmployee) {
            this.searchedEmployee = {
              ...this.searchedEmployee,
              canAccess: finalCanAccess,
              permissions: computedPermissions,
              accessPermissions: [...this.accessPermissions],
            };
            this.toast.success(`Permissions successfully saved for ${this.searchedEmployee.name}`);
          }
        },
        error: (err: HttpErrorResponse) => {
          this.isSaving = false;
          console.error('Error saving permissions:', err);
          const msg = err?.error?.message || 'Failed to save permissions. Please try again.';
          this.toast.error(msg);
        },
      });
  }

  onCancel(): void {
    this.resetPermissionsMatrix();
    this.searchedEmployee = null;
    this.searchControl.reset();
    // Previous standalone cancel redirect:
    // void this.router.navigate(['/tenant']);

    // Navigate back to Admin Console when opened from /admin-console/roles, otherwise /tenant:
    if (this.router.url.startsWith('/admin-console')) {
      void this.router.navigate(['/admin-console']);
      return;
    }
    void this.router.navigate(['/tenant']);
  }
}
