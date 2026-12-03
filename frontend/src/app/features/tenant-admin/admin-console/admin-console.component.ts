import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { AuthService } from '../../../core/auth/auth.service';
import { getAppEnv } from '../../../core/config/app-env';

interface QuickActionItem {
  id: string;
  label: string;
  iconKey: string;
  colorClass: string;
  route: string;
  queryParams?: Record<string, string>;
  external?: boolean;
}

interface SetupActionItem {
  id: string;
  title: string;
  subtitle: string;
  tone: 'red' | 'orange' | 'purple' | 'yellow' | 'green';
  completed: boolean;
  route: string;
  queryParams?: Record<string, string>;
}

interface IntegrationItem {
  name: string;
  status: 'active' | 'error';
  lastCheck: string;
  responseTime: number;
}

interface ActivityItem {
  timestamp: string;
  user: string;
  action: string;
  type: 'approval' | 'config' | 'system' | 'pending';
}

@Component({
  selector: 'app-admin-console',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-gray-50 min-h-screen font-sans">
      <!-- Page Header -->
      <div class="bg-white border-b border-gray-200">
        <div class="px-6 py-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 class="text-2xl font-bold text-gray-900">Admin Console</h1>
              <p class="text-sm text-gray-600">
                {{ tenantDisplayName() }} - System Configuration &amp; Management
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                System Healthy
              </span>
              <button
                type="button"
                (click)="goTo('/tenant', { tab: 'onboarding' })"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-xs transition-all cursor-pointer"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="7" height="9" rx="1" />
                  <rect x="14" y="3" width="7" height="5" rx="1" />
                  <rect x="14" y="12" width="7" height="9" rx="1" />
                  <rect x="3" y="16" width="7" height="5" rx="1" />
                </svg>
                Admin Workbench
              </button>
              <button
                type="button"
                (click)="goTo('/audit-trail')"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
                Audit Logs
              </button>
            </div>
          </div>
        </div>
      </div>

      <main class="p-6">
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <!-- Main Content - 3 columns -->
          <div class="lg:col-span-3 space-y-6">
            <!-- Pending Approvals Alert -->
            @if (totalPendingApprovals() > 0) {
              <div class="rounded-xl border bg-yellow-50 border-yellow-200 p-4 shadow-2xs">
                <div class="flex items-start gap-3">
                  <svg class="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  <div class="flex-1">
                    <h3 class="font-medium text-yellow-900">Pending Approvals</h3>
                    <p class="text-sm text-yellow-700 mt-1">
                      You have {{ pendingApprovals().users }} users, {{ pendingApprovals().products }} products,
                      {{ pendingApprovals().schemes }} schemes, and {{ pendingApprovals().integrations }} integrations awaiting approval.
                    </p>
                    <div class="flex flex-wrap items-center gap-3 mt-3">
                      @if (pendingApprovals().users > 0) {
                        <button
                          type="button"
                          (click)="goTo('/staff-management/employee-registration')"
                          class="px-3 py-1.5 rounded-lg bg-white border border-yellow-300 text-xs font-semibold text-gray-800 hover:bg-yellow-100/60 cursor-pointer"
                        >
                          Review Users ({{ pendingApprovals().users }})
                        </button>
                      }
                      @if (pendingApprovals().products > 0) {
                        <button
                          type="button"
                          (click)="goTo('/review-loan-scheme')"
                          class="px-3 py-1.5 rounded-lg bg-white border border-yellow-300 text-xs font-semibold text-gray-800 hover:bg-yellow-100/60 cursor-pointer"
                        >
                          Review Products ({{ pendingApprovals().products }})
                        </button>
                      }
                      @if (pendingApprovals().schemes > 0) {
                        <button
                          type="button"
                          (click)="goTo('/scheme-review')"
                          class="px-3 py-1.5 rounded-lg bg-white border border-yellow-300 text-xs font-semibold text-gray-800 hover:bg-yellow-100/60 cursor-pointer"
                        >
                          Review Schemes ({{ pendingApprovals().schemes }})
                        </button>
                      }
                    </div>
                  </div>
                </div>
              </div>
            }

            <!-- Setup Actions Needed (Collapsible) -->
            <div class="rounded-xl border bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200 shadow-2xs overflow-hidden">
              <div
                class="p-4 flex items-center justify-between cursor-pointer hover:bg-orange-50/50 transition-colors"
                (click)="setupExpanded.set(!setupExpanded())"
              >
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center shrink-0">
                    <svg class="w-5 h-5 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                  </div>
                  <div>
                    <h2 class="font-bold text-gray-900">Setup Actions Needed</h2>
                    <p class="text-sm text-gray-600">{{ pendingSetupCount() }} configurations pending</p>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-600 text-white">
                    {{ pendingSetupCount() }} Pending
                  </span>
                  <svg
                    class="w-5 h-5 text-gray-600 transition-transform duration-200"
                    [class.rotate-180]="setupExpanded()"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
              </div>

              @if (setupExpanded()) {
                <div class="px-6 pb-6 space-y-3">
                  @for (item of setupActions(); track item.id) {
                    <div
                      class="flex items-center justify-between p-3 bg-white rounded-lg border hover:shadow-md transition-shadow cursor-pointer"
                      [ngClass]="{
                        'border-orange-200': item.tone === 'red' || item.tone === 'orange' || item.tone === 'yellow',
                        'border-purple-200': item.tone === 'purple',
                        'border-green-200': item.tone === 'green'
                      }"
                      (click)="goTo(item.route, item.queryParams)"
                    >
                      <div class="flex items-center gap-3">
                        <div
                          class="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                          [ngClass]="{
                            'bg-red-100 text-red-600': item.tone === 'red',
                            'bg-orange-100 text-orange-600': item.tone === 'orange',
                            'bg-purple-100 text-purple-600': item.tone === 'purple',
                            'bg-yellow-100 text-yellow-600': item.tone === 'yellow',
                            'bg-green-100 text-green-600': item.tone === 'green'
                          }"
                        >
                          @if (item.completed) {
                            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                              <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                          } @else {
                            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                              <circle cx="12" cy="12" r="10" />
                              <line x1="12" y1="8" x2="12" y2="12" />
                              <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                          }
                        </div>
                        <div>
                          <p class="font-medium text-sm text-gray-900">{{ item.title }}</p>
                          <p class="text-xs text-gray-500">{{ item.subtitle }}</p>
                        </div>
                      </div>
                      <svg class="w-4 h-4 text-gray-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Quick Actions (18-Card Grid) -->
            <div>
              <div class="flex items-center justify-between mb-4">
                <h2 class="font-bold text-lg text-gray-900">Quick Actions</h2>
                <span class="text-xs text-gray-500">All 18 Tenant Setup &amp; Administration Modules</span>
              </div>
              <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                @for (action of quickActions; track action.id) {
                  <button
                    type="button"
                    (click)="openQuickAction(action)"
                    class="text-left bg-white border border-gray-200 rounded-xl p-4 cursor-pointer hover:shadow-lg hover:border-indigo-200 transition-all"
                  >
                    <div class="w-12 h-12 rounded-lg flex items-center justify-center mb-3" [ngClass]="action.colorClass">
                      @switch (action.iconKey) {
                        @case ('building') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                            <path d="M9 22v-4h6v4" />
                            <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                          </svg>
                        }
                        @case ('settings') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="3" />
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                          </svg>
                        }
                        @case ('users') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                          </svg>
                        }
                        @case ('shield') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                          </svg>
                        }
                        @case ('package') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="m16.5 9.4-9-5.19" />
                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                            <line x1="12" y1="22.08" x2="12" y2="12" />
                          </svg>
                        }
                        @case ('calendar') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                        }
                        @case ('lock') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                        }
                        @case ('database') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <ellipse cx="12" cy="5" rx="9" ry="3" />
                            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                          </svg>
                        }
                        @case ('rupee') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M6 3h12" />
                            <path d="M6 8h12" />
                            <path d="m6 13 8.5 8" />
                            <path d="M6 13h3" />
                            <path d="M9 13c6.667 0 6.667-10 0-10" />
                          </svg>
                        }
                        @case ('gem') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M6 3h12l4 6-10 13L2 9Z" />
                            <path d="M11 3 8 9l4 13 4-13-3-6" />
                            <path d="M2 9h20" />
                          </svg>
                        }
                        @case ('mail') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="2" y="4" width="20" height="16" rx="2" />
                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                          </svg>
                        }
                        @case ('workflow') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="8" height="8" rx="2" />
                            <path d="M7 11v4a2 2 0 0 0 2 2h4" />
                            <rect x="13" y="13" width="8" height="8" rx="2" />
                          </svg>
                        }
                        @case ('zap') {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                          </svg>
                        }
                        @default {
                          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                          </svg>
                        }
                      }
                    </div>
                    <p class="text-sm font-medium text-gray-900">{{ action.label }}</p>
                  </button>
                }
              </div>
            </div>

            <!-- System Overview -->
            <div>
              <h2 class="font-bold text-lg text-gray-900 mb-4">System Overview</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <!-- Total Users -->
                <div class="bg-white border border-gray-200 rounded-xl p-6 shadow-2xs">
                  <div class="flex items-start justify-between mb-4">
                    <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                      <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">+5.2%</span>
                  </div>
                  <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ metrics().totalUsers }}</h3>
                  <p class="text-sm text-gray-600 mb-3">Total Users</p>
                  <div class="space-y-1 text-xs">
                    <div class="flex items-center justify-between">
                      <span class="text-gray-600">Active</span>
                      <span class="font-medium text-gray-900">{{ metrics().activeUsers }}</span>
                    </div>
                    <div class="flex items-center justify-between">
                      <span class="text-gray-600">Pending Approval</span>
                      <span class="font-medium text-yellow-600">{{ metrics().pendingUsers }}</span>
                    </div>
                  </div>
                </div>

                <!-- Applications Today -->
                <div class="bg-white border border-gray-200 rounded-xl p-6 shadow-2xs">
                  <div class="flex items-start justify-between mb-4">
                    <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                      <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">+12.4%</span>
                  </div>
                  <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ metrics().applicationsToday }}</h3>
                  <p class="text-sm text-gray-600 mb-3">Applications Total</p>
                  <p class="text-xs text-gray-500">{{ metrics().applicationsThisMonth }} active in pipeline</p>
                </div>

                <!-- Disbursals Today -->
                <div class="bg-white border border-gray-200 rounded-xl p-6 shadow-2xs">
                  <div class="flex items-start justify-between mb-4">
                    <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">
                      <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M6 3h12" />
                        <path d="M6 8h12" />
                        <path d="m6 13 8.5 8" />
                        <path d="M6 13h3" />
                        <path d="M9 13c6.667 0 6.667-10 0-10" />
                      </svg>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">+8.7%</span>
                  </div>
                  <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ metrics().disbursalsCount }}</h3>
                  <p class="text-sm text-gray-600 mb-3">Sanctions / Disbursals</p>
                  <p class="text-xs text-gray-500">₹{{ metrics().disbursedCrores }} Cr sanctioned volume</p>
                </div>

                <!-- Portfolio Health (PAR) -->
                <div class="bg-white border border-gray-200 rounded-xl p-6 shadow-2xs">
                  <div class="flex items-start justify-between mb-4">
                    <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600">
                      <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                      </svg>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">-2.3%</span>
                  </div>
                  <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ metrics().parPercentage }}%</h3>
                  <p class="text-sm text-gray-600 mb-3">PAR (Portfolio at Risk)</p>
                  <p class="text-xs text-gray-500">{{ metrics().escalatedCases }} escalated / overdue cases</p>
                </div>
              </div>
            </div>

            <!-- Integration Health & Recent Activity -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <!-- Integration Health -->
              <div class="bg-white border border-gray-200 rounded-xl p-6 shadow-2xs">
                <div class="flex items-center justify-between mb-6">
                  <h2 class="font-bold text-lg text-gray-900">Integration Health</h2>
                  <button
                    type="button"
                    (click)="goTo('/tenant', { tab: 'features' })"
                    class="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Manage
                  </button>
                </div>

                <div class="space-y-3">
                  @for (integration of integrationStatus(); track integration.name) {
                    <div class="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div class="flex items-center gap-3">
                        <div
                          class="w-2 h-2 rounded-full"
                          [ngClass]="integration.status === 'active' ? 'bg-green-500' : 'bg-red-500'"
                        ></div>
                        <div>
                          <p class="font-medium text-sm text-gray-900">{{ integration.name }}</p>
                          <p class="text-xs text-gray-500">Last check: {{ integration.lastCheck }}</p>
                        </div>
                      </div>
                      <div class="text-right">
                        @if (integration.status === 'active') {
                          <span class="inline-block px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-xs font-medium mb-1">
                            Active
                          </span>
                          <p class="text-xs text-gray-500">{{ integration.responseTime }}ms</p>
                        } @else {
                          <span class="inline-block px-2 py-0.5 rounded-md bg-red-100 text-red-700 text-xs font-medium">
                            Error
                          </span>
                        }
                      </div>
                    </div>
                  }
                </div>
              </div>

              <!-- Recent Activity -->
              <div class="bg-white border border-gray-200 rounded-xl p-6 shadow-2xs">
                <div class="flex items-center justify-between mb-6">
                  <h2 class="font-bold text-lg text-gray-900">Recent Activity</h2>
                  <button
                    type="button"
                    (click)="goTo('/audit-trail')"
                    class="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    View All
                  </button>
                </div>

                <div class="space-y-4">
                  @for (activity of recentActivity(); track activity.action + activity.timestamp) {
                    <div
                      class="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                      (click)="goTo('/audit-trail')"
                    >
                      <div
                        class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        [ngClass]="{
                          'bg-green-100 text-green-600': activity.type === 'approval',
                          'bg-blue-100 text-blue-600': activity.type === 'config',
                          'bg-gray-100 text-gray-600': activity.type === 'system',
                          'bg-yellow-100 text-yellow-600': activity.type === 'pending'
                        }"
                      >
                        @if (activity.type === 'approval') {
                          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                            <polyline points="22 4 12 14.01 9 11.01" />
                          </svg>
                        } @else if (activity.type === 'config') {
                          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="3" />
                            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                          </svg>
                        } @else if (activity.type === 'system') {
                          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                          </svg>
                        } @else {
                          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                        }
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-gray-900 truncate">{{ activity.action }}</p>
                        <div class="flex items-center gap-2 mt-1 text-xs text-gray-500">
                          <span>{{ activity.user }}</span>
                          <span>•</span>
                          <span>{{ activity.timestamp }}</span>
                        </div>
                      </div>
                      <svg class="w-4 h-4 text-gray-400 shrink-0 mt-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- Configuration Summary -->
            <div class="bg-white border border-gray-200 rounded-xl p-6 shadow-2xs">
              <h2 class="font-bold text-lg text-gray-900 mb-6">Configuration Summary</h2>

              <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
                <button
                  type="button"
                  (click)="goTo('/review-loan-scheme')"
                  class="text-center hover:bg-blue-50/50 rounded-xl p-3 transition-colors cursor-pointer"
                >
                  <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3 text-blue-600">
                    <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="m16.5 9.4-9-5.19" />
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    </svg>
                  </div>
                  <p class="text-2xl font-bold text-gray-900">{{ configCounts().products }}</p>
                  <p class="text-sm text-gray-600">Products</p>
                </button>

                <button
                  type="button"
                  (click)="goTo('/scheme-review')"
                  class="text-center hover:bg-green-50/50 rounded-xl p-3 transition-colors cursor-pointer"
                >
                  <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3 text-green-600">
                    <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <p class="text-2xl font-bold text-gray-900">{{ configCounts().schemes }}</p>
                  <p class="text-sm text-gray-600">Schemes</p>
                </button>

                <button
                  type="button"
                  (click)="goTo('/tenant', { tab: 'workflows' })"
                  class="text-center hover:bg-purple-50/50 rounded-xl p-3 transition-colors cursor-pointer"
                >
                  <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3 text-purple-600">
                    <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="3" width="8" height="8" rx="2" />
                      <path d="M7 11v4a2 2 0 0 0 2 2h4" />
                      <rect x="13" y="13" width="8" height="8" rx="2" />
                    </svg>
                  </div>
                  <p class="text-2xl font-bold text-gray-900">{{ configCounts().workflows }}</p>
                  <p class="text-sm text-gray-600">Workflows</p>
                </button>

                <button
                  type="button"
                  (click)="goTo('/staff-management/access-permission-setup')"
                  class="text-center hover:bg-orange-50/50 rounded-xl p-3 transition-colors cursor-pointer"
                >
                  <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-3 text-orange-600">
                    <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <p class="text-2xl font-bold text-gray-900">{{ configCounts().roles }}</p>
                  <p class="text-sm text-gray-600">Roles</p>
                </button>
              </div>
            </div>

            <!-- Document Templates -->
            <div
              class="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-l-purple-500"
              (click)="goTo('/admin-console/document-templates')"
            >
              <div class="flex items-center justify-between mb-4">
                <svg class="w-8 h-8 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                  12 Templates
                </span>
              </div>
              <h3 class="font-bold text-gray-900 mb-2">Document Templates</h3>
              <p class="text-sm text-gray-600 mb-4">
                Legal documents, agreements, and regulatory templates
              </p>
              <div class="flex items-center justify-between text-sm">
                <span class="text-gray-500">11 Active</span>
                <svg class="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </div>
          </div>

          <!-- Sidebar - 1 column -->
          <div class="lg:col-span-1 space-y-6">
            <div class="sticky top-6 space-y-6">
              <!-- Setup Progress Tracker -->
              <div class="rounded-xl p-6 bg-gradient-to-br from-indigo-600 to-purple-700 text-white shadow-md">
                <div class="flex items-center gap-3 mb-4">
                  <div class="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                    <svg class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                    </svg>
                  </div>
                  <div>
                    <h3 class="font-bold text-lg">Setup Progress</h3>
                    <p class="text-xs text-indigo-100">System Configuration</p>
                  </div>
                </div>

                <!-- Progress Bar -->
                <div class="mb-6">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-sm font-medium">{{ setupProgressPct() }}% Complete</span>
                    <span class="text-xs text-indigo-100">{{ setupDoneCount() }} of {{ setupTotalCount() }} done</span>
                  </div>
                  <div class="h-3 bg-white/20 rounded-full overflow-hidden">
                    <div class="h-full bg-green-400 rounded-full transition-all duration-300" [style.width.%]="setupProgressPct()"></div>
                  </div>
                </div>

                <!-- Setup Steps -->
                <div class="space-y-3">
                  <div
                    class="flex items-start gap-3 p-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20 cursor-pointer hover:bg-white/20 transition-colors"
                    (click)="goTo('/staff-management/employee-registration')"
                  >
                    <svg class="w-5 h-5 text-green-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    <div class="flex-1">
                      <p class="text-sm font-medium">User Management</p>
                      <p class="text-xs text-indigo-100 mt-1">{{ metrics().totalUsers }} users configured</p>
                    </div>
                  </div>

                  <div
                    class="flex items-start gap-3 p-3 bg-white/20 backdrop-blur-sm rounded-lg border-2 border-yellow-400 cursor-pointer hover:bg-white/30 transition-colors"
                    (click)="goTo('/tenant', { tab: 'features' })"
                  >
                    <div class="w-5 h-5 border-2 border-yellow-400 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <div class="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    </div>
                    <div class="flex-1">
                      <p class="text-sm font-medium">API Integrations</p>
                      <p class="text-xs text-yellow-200 mt-1">⚡ Action Required</p>
                    </div>
                  </div>

                  <div
                    class="flex items-start gap-3 p-3 bg-white/20 backdrop-blur-sm rounded-lg border-2 border-yellow-400 cursor-pointer hover:bg-white/30 transition-colors"
                    (click)="goTo('/tenant', { tab: 'org' })"
                  >
                    <div class="w-5 h-5 border-2 border-yellow-400 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <div class="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    </div>
                    <div class="flex-1">
                      <p class="text-sm font-medium">Document Templates</p>
                      <p class="text-xs text-yellow-200 mt-1">⚡ Add company logo</p>
                    </div>
                  </div>

                  <div
                    class="flex items-start gap-3 p-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20 cursor-pointer hover:bg-white/20 transition-colors"
                    (click)="goTo('/tenant', { tab: 'org' })"
                  >
                    <div class="w-5 h-5 border-2 border-white/40 rounded-full shrink-0 mt-0.5"></div>
                    <div class="flex-1">
                      <p class="text-sm font-medium">Calendar Setup</p>
                      <p class="text-xs text-indigo-100 mt-1">Define holidays &amp; working days</p>
                    </div>
                  </div>

                  <div
                    class="flex items-start gap-3 p-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20 cursor-pointer hover:bg-white/20 transition-colors"
                    (click)="goTo('/maintenance/branch-network/branch-registration')"
                  >
                    <div class="w-5 h-5 border-2 border-white/40 rounded-full shrink-0 mt-0.5"></div>
                    <div class="flex-1">
                      <p class="text-sm font-medium">Branch Network</p>
                      <p class="text-xs text-indigo-100 mt-1">{{ branchesCount() }} branches configured</p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  (click)="goTo('/tenant', { tab: 'onboarding' })"
                  class="w-full mt-6 py-2.5 px-4 rounded-lg bg-white text-indigo-700 hover:bg-indigo-50 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Continue Setup
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>

              <!-- Resources Available -->
              <div class="bg-white border border-gray-200 rounded-xl p-6 shadow-2xs">
                <h3 class="font-bold text-gray-900 mb-4">Resources Available</h3>
                <div class="space-y-3">
                  <div
                    class="flex items-center justify-between p-3 bg-purple-50 rounded-lg cursor-pointer hover:bg-purple-100 transition-colors"
                    (click)="goTo('/tenant', { tab: 'org' })"
                  >
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <span class="text-sm font-medium text-gray-900">Templates</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-xs font-bold bg-purple-600 text-white">12</span>
                  </div>

                  <div
                    class="flex items-center justify-between p-3 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors"
                    (click)="goTo('/maintenance')"
                  >
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                      </svg>
                      <span class="text-sm font-medium text-gray-900">Branches</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white">{{ branchesCount() }}</span>
                  </div>

                  <div
                    class="flex items-center justify-between p-3 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors"
                    (click)="goTo('/tenant', { tab: 'workflows' })"
                  >
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="3" width="8" height="8" rx="2" />
                        <path d="M7 11v4a2 2 0 0 0 2 2h4" />
                        <rect x="13" y="13" width="8" height="8" rx="2" />
                      </svg>
                      <span class="text-sm font-medium text-gray-900">Workflows</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-xs font-bold bg-green-600 text-white">{{ configCounts().workflows }}</span>
                  </div>

                  <div
                    class="flex items-center justify-between p-3 bg-orange-50 rounded-lg cursor-pointer hover:bg-orange-100 transition-colors"
                    (click)="goTo('/staff-management/access-permission-setup')"
                  >
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      </svg>
                      <span class="text-sm font-medium text-gray-900">Roles</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-xs font-bold bg-orange-600 text-white">{{ configCounts().roles }}</span>
                  </div>
                </div>
              </div>

              <!-- System Healthy -->
              <div class="rounded-xl border p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-2xs">
                <div class="flex items-center gap-3 mb-3">
                  <div class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <h3 class="font-bold text-green-900">System Healthy</h3>
                </div>
                <div class="space-y-2 text-sm">
                  <div class="flex items-center justify-between">
                    <span class="text-gray-600">Uptime</span>
                    <span class="font-medium text-green-700">99.9%</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-gray-600">APIs Active</span>
                    <span class="font-medium text-green-700">{{ activeIntegrationsCount() }}/{{ integrationStatus().length }}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-gray-600">Avg Response</span>
                    <span class="font-medium text-green-700">345ms</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
})
export class AdminConsoleComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private auth = inject(AuthService);

  readonly setupExpanded = signal(false);
  readonly branchesCount = signal(0);
  readonly onboardingProgress = signal<{ completed: number; total: number; pct: number }>({
    completed: 3,
    total: 5,
    pct: 60,
  });

  readonly tenantDisplayName = computed(
    () => this.auth.session()?.tenantName || 'Head Office',
  );

  readonly pendingApprovals = signal({
    users: 3,
    products: 2,
    schemes: 1,
    integrations: 1,
  });

  readonly totalPendingApprovals = computed(() => {
    const p = this.pendingApprovals();
    return p.users + p.products + p.schemes + p.integrations;
  });

  readonly metrics = signal({
    totalUsers: 0,
    activeUsers: 0,
    pendingUsers: 0,
    applicationsToday: 0,
    applicationsThisMonth: 0,
    disbursalsCount: 0,
    disbursedCrores: '0.0',
    parPercentage: '0.0',
    escalatedCases: 0,
  });

  readonly configCounts = signal({
    products: 0,
    schemes: 0,
    workflows: 0,
    roles: 0,
  });

  readonly setupActions = signal<SetupActionItem[]>([
    {
      id: 'integrations',
      title: 'Connect CIBIL & Aadhaar APIs',
      subtitle: 'Required for KYC verification',
      tone: 'red',
      completed: false,
      route: '/admin-console/integration-setup',
    },
    {
      id: 'templates',
      title: 'Configure Document Templates',
      subtitle: 'Add company logo & customize templates',
      tone: 'orange',
      completed: false,
      route: '/admin-console/document-templates',
    },
    {
      id: 'calendar',
      title: 'Set up Holiday Calendars',
      subtitle: 'Define working days & holidays',
      tone: 'purple',
      completed: false,
      route: '/admin-console/holiday-calendar',
    },
    {
      id: 'branches',
      title: 'Add Branch Locations',
      subtitle: 'Set up your branch network',
      tone: 'yellow',
      completed: false,
      route: '/admin-console/branches',
    },
    {
      id: 'users',
      title: 'Invite Team Members',
      subtitle: 'Configure users, roles & branch access',
      tone: 'green',
      completed: false,
      route: '/admin-console/users',
    },
  ]);

  readonly pendingSetupCount = computed(
    () => this.setupActions().filter((s) => !s.completed).length,
  );
  readonly setupDoneCount = computed(() => this.onboardingProgress().completed);
  readonly setupTotalCount = computed(() => this.onboardingProgress().total);
  readonly setupProgressPct = computed(() => this.onboardingProgress().pct);

  readonly integrationStatus = signal<IntegrationItem[]>([]);

  readonly activeIntegrationsCount = computed(
    () => this.integrationStatus().filter((i) => i.status === 'active').length,
  );

  readonly recentActivity = signal<ActivityItem[]>([]);

  readonly quickActions: QuickActionItem[] = [
    {
      id: 'organization-setup',
      label: 'Organization Setup',
      iconKey: 'building',
      colorClass: 'bg-emerald-100 text-emerald-600',
      route: '/admin-console/organization-setup',
    },
    {
      id: 'functional-setup',
      label: 'Functional Setup',
      iconKey: 'settings',
      colorClass: 'bg-purple-100 text-purple-600',
      route: '/admin-console/functional-setup',
    },
    {
      id: 'user-list',
      label: 'Manage Users',
      iconKey: 'users',
      colorClass: 'bg-blue-100 text-blue-600',
      route: '/admin-console/users',
    },
    {
      id: 'role-list',
      label: 'Manage Roles',
      iconKey: 'shield',
      colorClass: 'bg-purple-100 text-purple-600',
      route: '/admin-console/roles',
    },
    {
      id: 'product-list',
      label: 'Products & Schemes',
      iconKey: 'package',
      colorClass: 'bg-green-100 text-green-600',
      route: '/admin-console/products',
    },
    {
      id: 'branch-management',
      label: 'Branch Management',
      iconKey: 'building',
      colorClass: 'bg-indigo-100 text-indigo-600',
      route: '/admin-console/branches',
    },
    {
      id: 'holiday-calendar',
      label: 'Calendar Setup',
      iconKey: 'calendar',
      colorClass: 'bg-violet-100 text-violet-600',
      route: '/admin-console/holiday-calendar',
    },
    {
      id: 'employee-hierarchy',
      label: 'Employee Hierarchy',
      iconKey: 'users',
      colorClass: 'bg-pink-100 text-pink-600',
      route: '/admin-console/employee-hierarchy',
    },
    {
      id: 'authentication-policies',
      label: 'Authentication & Session',
      iconKey: 'lock',
      colorClass: 'bg-red-100 text-red-600',
      route: '/admin-console/authentication-policies',
    },
    {
      id: 'master-data',
      label: 'Master Data',
      iconKey: 'database',
      colorClass: 'bg-cyan-100 text-cyan-600',
      route: '/maintenance',
    },
    {
      id: 'database-erd',
      label: 'Database Schema (ERD)',
      iconKey: 'database',
      colorClass: 'bg-sky-100 text-sky-600',
      route: '/developer/',
      external: true,
    },
    {
      id: 'fees-charges',
      label: 'Fees & Charges',
      iconKey: 'rupee',
      colorClass: 'bg-rose-100 text-rose-600',
      route: '/admin-console/fees-charges',
    },
    {
      id: 'gold-rates',
      label: 'Gold Rates',
      iconKey: 'gem',
      colorClass: 'bg-amber-100 text-amber-600',
      route: '/admin-console/gold-rates',
    },
    {
      id: 'communication-templates',
      label: 'Communication',
      iconKey: 'mail',
      colorClass: 'bg-teal-100 text-teal-600',
      route: '/admin-console/communication-templates',
    },
    {
      id: 'workflow-list',
      label: 'Workflow Designer',
      iconKey: 'workflow',
      colorClass: 'bg-orange-100 text-orange-600',
      route: '/admin-console/workflows',
    },
    {
      id: 'integration-setup',
      label: 'Integration Setup',
      iconKey: 'zap',
      colorClass: 'bg-yellow-100 text-yellow-600',
      route: '/admin-console/integration-setup',
    },
    {
      id: 'system-config',
      label: 'Auth & Session Policies',
      iconKey: 'settings',
      colorClass: 'bg-gray-100 text-gray-600',
      route: '/admin-console/authentication-policies',
    },
    {
      id: 'audit-log',
      label: 'Activity Logs',
      iconKey: 'file',
      colorClass: 'bg-slate-100 text-slate-600',
      route: '/audit-trail',
    },
  ];

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    forkJoin({
      members: this.http.get<any>(this.api(API_ENDPOINTS.MEMBERS.BASE)).pipe(catchError(() => of(null))),
      roles: this.http.get<any>(this.api(API_ENDPOINTS.ROLES.BASE)).pipe(catchError(() => of(null))),
      schemes: this.http.get<any>(this.api(API_ENDPOINTS.LOAN_SCHEMES.BASE)).pipe(catchError(() => of(null))),
      branches: this.http.get<any>(this.api(API_ENDPOINTS.BRANCHES.BASE)).pipe(catchError(() => of(null))),
      workflows: this.http.get<any>(this.api(API_ENDPOINTS.WORKFLOW.DEFINITIONS)).pipe(catchError(() => of(null))),
      loans: this.http.get<any>(this.api(API_ENDPOINTS.LOAN_APPLICATIONS.BASE)).pipe(catchError(() => of(null))),
      recovery: this.http
        .get<any>(this.api(API_ENDPOINTS.RECOVERY.DASHBOARD), { params: { scope: 'MANAGER' } })
        .pipe(catchError(() => of(null))),
      progress: this.http.get<any>(this.api(API_ENDPOINTS.TENANT_ADMIN.ONBOARDING_PROGRESS)).pipe(catchError(() => of(null))),
      integrations: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.INTEGRATIONS)).pipe(catchError(() => of(null))),
      audit: this.http.get<any>(this.api(API_ENDPOINTS.AUDIT.FEED)).pipe(catchError(() => of(null))),
    }).subscribe(({ members, roles, schemes, branches, workflows, loans, recovery, progress, integrations, audit }) => {
      const memberList: any[] = members?.members ?? members?.items ?? [];
      const activeUsers = memberList.filter((m) => String(m.status || 'ACTIVE').toUpperCase() === 'ACTIVE').length;
      const pendingUsers = memberList.filter((m) => String(m.status || '').toUpperCase().includes('PENDING')).length;

      const schemeList: any[] = schemes?.schemes ?? schemes?.items ?? [];
      const pendingSchemes = schemeList.filter((s) => String(s.status || '').toUpperCase().includes('PENDING')).length;

      const branchList: any[] = branches?.branches ?? branches?.items ?? [];
      if (branchList.length > 0) {
        this.branchesCount.set(branchList.length);
      }

      const roleList: any[] = roles?.roles ?? roles?.items ?? [];
      const wfList: any[] = workflows?.workflows ?? workflows?.definitions ?? workflows?.items ?? [];

      const loanSummary = loans?.summary ?? {};
      const recCards = recovery?.cards ?? recovery?.kpis ?? {};

      this.metrics.set({
        totalUsers: memberList.length,
        activeUsers,
        pendingUsers,
        applicationsToday: Number(loanSummary.total ?? 0),
        applicationsThisMonth: Number(loanSummary.pendingReview ?? 0) + Number(loanSummary.inReview ?? 0),
        disbursalsCount: Number(loanSummary.approved ?? 0),
        disbursedCrores: ((Number(loanSummary.totalAmount || 0)) / 10000000).toFixed(2),
        parPercentage: String(recCards.recoveryRate ? (100 - Number(recCards.recoveryRate)).toFixed(1) : '0.0'),
        escalatedCases: Number(recCards.escalatedCases ?? 0),
      });

      this.configCounts.set({
        products: schemeList.length,
        schemes: schemeList.length,
        workflows: wfList.length,
        roles: roleList.length,
      });

      const intRows: any[] = integrations?.integrations ?? [];
      this.integrationStatus.set(
        intRows.map((i) => ({
          name: String(i.name || i.integration_name || i.code || 'Integration'),
          status: i.status === 'active' || i.enabled ? 'active' : 'error',
          lastCheck: i.lastCheck || 'Configured',
          responseTime: Number(i.avgResponseTime || 0),
        })),
      );

      this.pendingApprovals.set({
        users: pendingUsers,
        products: pendingSchemes,
        schemes: pendingSchemes,
        integrations: this.integrationStatus().filter((i) => i.status === 'error').length,
      });

      if (progress) {
        this.onboardingProgress.set({
          completed: Number(progress.completed_steps ?? 0),
          total: Number(progress.total_steps ?? 5) || 5,
          pct: Number(progress.progress_percent ?? 0),
        });
      }

      const auditRows: any[] = Array.isArray(audit?.items) ? audit.items : Array.isArray(audit) ? audit : [];
      if (auditRows.length > 0) {
        this.recentActivity.set(
          auditRows.slice(0, 5).map((item) => {
            const ev = String(item.event_type || item.eventType || 'CONFIG_EVENT');
            return {
              timestamp: item.created_at ? String(item.created_at).slice(0, 16).replace('T', ' ') : 'Recent',
              user: String(item.actor || item.subject || 'System'),
              action: String(item.detail || item.description || ev),
              type: ev.includes('APPROVE') ? 'approval' : ev.includes('PENDING') ? 'pending' : 'config',
            };
          }),
        );
      }
    });
  }

  openQuickAction(action: QuickActionItem): void {
    if (action.external) {
      if (typeof window !== 'undefined') {
        window.open(action.route, '_blank', 'noopener');
      }
      return;
    }
    this.goTo(action.route, action.queryParams);
  }

  goTo(route: string, queryParams?: Record<string, string>): void {
    this.router.navigate([route], queryParams ? { queryParams } : undefined);
  }
}

