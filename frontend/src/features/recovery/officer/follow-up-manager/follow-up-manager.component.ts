import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';

import { CommonModule } from '@angular/common';

import { DashboardListConfig, DashboardTab } from '../module/tab-list-dashboard.module';

import { DashboardTabComponent } from '../dashboard-tab/dashboard-tab.component';

import { DashboardListComponent } from '../dashboard-list/dashboard-list.component';
import { IMAGES } from '../../../../utils/images.constants';
import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import {
  RecoveryCardConfig,
  RecSummuryCardComponent,
} from '../rec-summury-card/rec-summury-card.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { DateinputComponent } from '../../../../shared/components/atomic/dateinput/dateinput.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { RecoveryApiService } from '../../services/recovery-api.service';

type AssistantType = 'reminder' | 'followup' | 'sync' | 'suggestion';

interface AssistantApiItem {
  id: number;
  type: AssistantType;
  data: Record<string, string>;
}

export interface RecoveryCardApiResponse {
  id: string;
  value: string | number;
  subtitle?: string;
  count?: number;
}

/* ==========================================================================
   UI TYPES
========================================================================== */

interface AssistantCardVm {
  id: number;
  title: string;
  description: string;
  icon: string;

  wrapperClass: string;
  iconClass?: string;
  textClass: string;

  buttons?: {
    id: string;

    label: string;

    action: string;

    visible?: boolean;

    class: string;
  }[];
}

interface QuickAction {
  id: number;
  label: string;
  icon?: string;
}

export interface TaskItem extends Record<string, unknown> {
  id: string;

  customerName: string;

  loanId: string;

  priority: string;

  type: string;

  purpose: string;

  scheduledAt: string;

  completed: boolean;

  status: string;
}

interface TaskTabState {
  data: TaskItem[];

  loading: boolean;

  page: number;

  hasMore: boolean;

  initialized: boolean;

  count?: number;
}
interface TaskApiResponse {
  data: TaskItem[];
  count: number;
}

/* ==========================================================================
   UI CONFIG
========================================================================== */
const UI_CONFIG_SMART_ASSISTENT = {
  reminder: {
    title: 'Upcoming Reminder',

    icon: IMAGES.NOTIFICATION_ICON,

    wrapperClass: 'border-yellow-200 bg-[#F0F9F4]',

    iconClass: 'bg-yellow-100',

    textClass: 'text-amber-800',

    buttons: [
      // {
      //   id: "remind",
      //   label: "Remind Me",
      //   action: "remind",
      //   class: "text-amber-600 hover:text-amber-700",
      // },
    ],
  },

  followup: {
    title: 'Missed Follow-Ups',

    icon: IMAGES.ERROR,

    wrapperClass: 'border-red-200 bg-[#EFF6FF]',

    iconClass: 'bg-red-100',

    textClass: 'text-red-800',

    buttons: [
      {
        id: 'view',

        label: 'View All',

        action: 'view_followups',

        class: 'text-red-600  hover:text-red-700',
      },
    ],
  },

  sync: {
    title: 'Auto-Sync Active',

    icon: '🔄',

    wrapperClass: 'border-blue-200 bg-blue-50',

    iconClass: 'bg-blue-100',

    textClass: 'text-blue-700',

    buttons: [
      // {
      //   id: "sync",
      //   label: "Sync Now",
      //   action: "sync_now",
      //   class: "text-blue-600 hover:text-blue-700",
      // },
    ],
  },

  suggestion: {
    title: 'AI Suggestion',

    icon: '💡',

    wrapperClass: 'border-green-200 bg-green-50',

    iconClass: 'bg-green-100',

    textClass: 'text-green-700',

    buttons: [
      // {
      //   id: "call",
      //   label: "Call Now",
      //   action: "call_customer",
      //   class: "text-green-600  hover:text-green-700",
      // },
      // {
      //   id: "later",
      //   label: "Later",
      //   action: "schedule_later",
      //   class: "border border-slate-300 bg-white text-slate-700",
      // },
    ],
  },
} as const;

@Component({
  selector: 'app-follow-up-manager',

  standalone: true,

  imports: [
    CommonModule,
    DashboardTabComponent,
    DashboardListComponent,
    IconComponent,
    RecSummuryCardComponent,
    ButtonComponent,
    DateinputComponent,
    DropdownComponent,
  ],

  templateUrl: './follow-up-manager.component.html',

  styleUrl: './follow-up-manager.component.scss',

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FollowUpManagerComponent implements OnInit {
  /**
   * Backend Response
   */
  img = IMAGES;
  private readonly pageSize = 5;
  protected readonly taskTabs = signal<Record<string, TaskTabState>>({
    due: {
      data: [],
      loading: false,
      page: 1,
      hasMore: true,
      initialized: false,
      count: 0,
    },

    upcoming: {
      data: [],
      loading: false,
      page: 1,
      hasMore: true,
      initialized: false,
      count: 0,
    },

    missed: {
      data: [],
      loading: false,
      page: 1,
      hasMore: true,
      initialized: false,
      count: 0,
    },

    completed: {
      data: [],
      loading: false,
      page: 1,
      hasMore: true,
      initialized: false,
      count: 0,
    },
  });

  /**
   * Active Tab
   */

  protected readonly activeTabId = signal('due');

  /**
   * Tabs
   */

  protected readonly tabs = computed<DashboardTab[]>(() => {
    const state = this.taskTabs();
    return [
      {
        id: 'due',

        label: 'Due Today',
        count: state['due'].count || 0,

        // data: state['due'].data,
      },

      {
        id: 'upcoming',

        label: 'Upcoming',
        count: state['upcoming'].count || 0,
        // data: state['upcoming'].data,
      },

      {
        id: 'missed',

        label: 'Missed',
        count: state['missed'].count || 0,
        // data: state['missed'].data,
      },

      {
        id: 'completed',

        label: 'Completed',
        count: state['completed'].count || 0,
        // data: state['completed'].data,
      },
    ];
  });

  protected selectedItems = computed(() => {
    const state = this.taskTabs();
    return state[this.activeTabId()]?.data ?? [];
  });

  /**
   * Dashboard Config
   */

  protected readonly config: DashboardListConfig = {
    titleField: 'customerName',

    subtitle: {
      label: 'Loan ID',

      field: 'loanId',
    },

    avatarField: 'customerName',

    badgeField: 'status',

    fields: [
      {
        id: 'type',

        label: 'Type',

        field: 'type',

        icon: 'call',

        iconClass: 'text-green-600',
      },

      {
        id: 'scheduledAt',

        label: 'Time Slot',

        field: 'scheduledAt',

        helperField: 'remaining',
      },

      {
        id: 'purpose',

        label: 'Purpose',

        field: 'purpose',
      },
    ],

    actions: [
      {
        id: 'call',

        label: 'Call Now',

        icon: this.img.LANDLINE_FILL_WHITE,

        variant: 'primary',

        type: 'primary',
      },

      {
        id: 'navigate',

        label: 'Navigate',

        icon: this.img.LOCATION_HOLLOW_ORANGE,

        variant: 'secondary',

        type: 'primary',
      },

      {
        id: 'email',

        label: 'Send Email',

        icon: this.img.SEND,

        variant: 'secondary',

        type: 'primary',
      },

      {
        id: 'reschedule',

        label: 'Reschedule',

        icon: 'schedule',

        variant: 'secondary',

        type: 'secondary',
      },

      {
        id: 'log',

        label: 'Add Log',

        icon: 'note_add',

        variant: 'secondary',

        type: 'secondary',
      },

      {
        id: 'escalate',

        label: 'Escalate',

        icon: 'warning',

        variant: 'warning',

        type: 'secondary',

        visibleStatuses: ['OVERDUE'],
      },
    ],
  };

  /**
   * Tab Change
   */

  protected setActiveTab(tabId: string): void {
    this.activeTabId.set(tabId);

    const tabState = this.taskTabs()[tabId];

    if (!tabState.initialized) {
      this.loadTasks(tabId);
    }
  }

  // protected loadTasks(tabId: string, loadMore = false): void {
  //   const currentState = this.taskTabs()[tabId];

  //   if (currentState.loading || !currentState.hasMore) {
  //     return;
  //   }

  //   this.updateTabState(tabId, {
  //     loading: true,
  //   });

  //   const nextPage = loadMore ? currentState.page + 1 : 1;

  //   /**
  //    * Replace with actual API
  //    */

  //   this.mockTaskApi(tabId, nextPage)
  //     .pipe(delay(500))
  //     .subscribe((response) => {
  //       this.updateTabState(tabId, {
  //         data: loadMore ? [...currentState.data, ...response] : response,

  //         loading: false,

  //         initialized: true,

  //         page: nextPage,

  //         hasMore: response.length > 0,
  //         count: response.count,
  //       });
  //     });
  // }

  private updateTabState(tabId: string, partial: Partial<TaskTabState>): void {
    this.taskTabs.update((state) => ({
      ...state,

      [tabId]: {
        ...state[tabId],

        ...partial,
      },
    }));
  }

  // private mockTaskApi(tabId: string, page: number) {
  //   const mockData: Record<string, TaskItem[] > = {
  //     due: [
  //       {
  //         id: '1',
  //         customerName: 'Rajesh Patel',
  //         loanId: 'LN-2024-1001',
  //         priority: 'HIGH',
  //         type: 'Call',
  //         purpose: 'Payment confirmation',
  //         scheduledAt: '2026-05-27T10:30:00',
  //         completed: false,
  //         status: 'DUE_NOW',
  //       },

  //       {
  //         id: '2',
  //         customerName: 'Rohan Joshi',
  //         loanId: 'LN-2024-1002',
  //         priority: 'HIGH',
  //         type: 'Call',
  //         purpose: 'EMI Collection',
  //         scheduledAt: '2026-05-27T11:00:00',
  //         completed: false,
  //         status: 'Inprogress',
  //       },

  //       {
  //         id: '3',
  //         customerName: 'Priya Nair',
  //         loanId: 'LN-2024-1003',
  //         priority: 'MEDIUM',
  //         type: 'Email',
  //         purpose: 'Reminder',
  //         scheduledAt: '2026-05-27T11:30:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '4',
  //         customerName: 'Vikram Singh',
  //         loanId: 'LN-2024-1004',
  //         priority: 'HIGH',
  //         type: 'Call',
  //         purpose: 'Payment Follow-Up',
  //         scheduledAt: '2026-05-27T12:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '5',
  //         customerName: 'Anjali Desai',
  //         loanId: 'LN-2024-1005',
  //         priority: 'LOW',
  //         type: 'Email',
  //         purpose: 'Reminder Mail',
  //         scheduledAt: '2026-05-27T12:30:00',
  //         completed: false,
  //         status: 'DUE_NOW',
  //       },

  //       {
  //         id: '6',
  //         customerName: 'Karan Shah',
  //         loanId: 'LN-2024-1006',
  //         priority: 'HIGH',
  //         type: 'Visit',
  //         purpose: 'Document Collection',
  //         scheduledAt: '2026-05-27T01:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '7',
  //         customerName: 'Neha Kapoor',
  //         loanId: 'LN-2024-1007',
  //         priority: 'MEDIUM',
  //         type: 'Email',
  //         purpose: 'EMI Alert',
  //         scheduledAt: '2026-05-27T01:30:00',
  //         completed: false,
  //         status: 'Inprogress',
  //       },

  //       {
  //         id: '8',
  //         customerName: 'Deepak Yadav',
  //         loanId: 'LN-2024-1008',
  //         priority: 'HIGH',
  //         type: 'Call',
  //         purpose: 'Collection Reminder',
  //         scheduledAt: '2026-05-27T02:00:00',
  //         completed: false,
  //         status: 'Inprogress',
  //       },

  //       {
  //         id: '9',
  //         customerName: 'Asha Kulkarni',
  //         loanId: 'LN-2024-1009',
  //         priority: 'MEDIUM',
  //         type: 'Email',
  //         purpose: 'Due Reminder',
  //         scheduledAt: '2026-05-27T02:30:00',
  //         completed: false,
  //         status: 'Inprogress',
  //       },

  //       {
  //         id: '10',
  //         customerName: 'Manoj Gupta',
  //         loanId: 'LN-2024-1010',
  //         priority: 'HIGH',
  //         type: 'Call',
  //         purpose: 'Urgent Collection',
  //         scheduledAt: '2026-05-27T03:00:00',
  //         completed: false,
  //         status: 'DUE_NOW',
  //       },
  //     ],

  //     upcoming: [
  //       {
  //         id: '11',
  //         customerName: 'Sneha Mehta',
  //         loanId: 'LN-2024-1011',
  //         priority: 'LOW',
  //         type: 'Email',
  //         purpose: 'EMI Reminder',
  //         scheduledAt: '2026-05-28T10:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '12',
  //         customerName: 'Amit Sharma',
  //         loanId: 'LN-2024-1012',
  //         priority: 'HIGH',
  //         type: 'Visit',
  //         purpose: 'Recovery Visit',
  //         scheduledAt: '2026-05-28T11:00:00',
  //         completed: false,
  //         status: 'OVERDUE',
  //       },

  //       {
  //         id: '13',
  //         customerName: 'Pooja Verma',
  //         loanId: 'LN-2024-1013',
  //         priority: 'MEDIUM',
  //         type: 'Call',
  //         purpose: 'Reminder',
  //         scheduledAt: '2026-05-28T12:00:00',
  //         completed: false,
  //         status: 'OVERDUE',
  //       },

  //       {
  //         id: '14',
  //         customerName: 'Suresh Rao',
  //         loanId: 'LN-2024-1014',
  //         priority: 'HIGH',
  //         type: 'Visit',
  //         purpose: 'Recovery',
  //         scheduledAt: '2026-05-29T01:00:00',
  //         completed: false,
  //         status: 'OVERDUE',
  //       },

  //       {
  //         id: '15',
  //         customerName: 'Isha Jain',
  //         loanId: 'LN-2024-1015',
  //         priority: 'LOW',
  //         type: 'Email',
  //         purpose: 'Follow-Up',
  //         scheduledAt: '2026-05-29T02:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '16',
  //         customerName: 'Rakesh Kumar',
  //         loanId: 'LN-2024-1016',
  //         priority: 'MEDIUM',
  //         type: 'Email',
  //         purpose: 'Reminder',
  //         scheduledAt: '2026-05-29T03:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '17',
  //         customerName: 'Nikita Shah',
  //         loanId: 'LN-2024-1017',
  //         priority: 'HIGH',
  //         type: 'Call',
  //         purpose: 'Payment Discussion',
  //         scheduledAt: '2026-05-30T10:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '18',
  //         customerName: 'Harsh Patil',
  //         loanId: 'LN-2024-1018',
  //         priority: 'MEDIUM',
  //         type: 'Visit',
  //         purpose: 'Verification',
  //         scheduledAt: '2026-05-30T11:00:00',
  //         completed: false,
  //         status: 'Inprogress',
  //       },

  //       {
  //         id: '19',
  //         customerName: 'Kunal Joshi',
  //         loanId: 'LN-2024-1019',
  //         priority: 'LOW',
  //         type: 'Email',
  //         purpose: 'Document Reminder',
  //         scheduledAt: '2026-05-30T12:00:00',
  //         completed: false,
  //         status: 'Inprogress',
  //       },

  //       {
  //         id: '20',
  //         customerName: 'Meera Nair',
  //         loanId: 'LN-2024-1020',
  //         priority: 'HIGH',
  //         type: 'Call',
  //         purpose: 'Payment Reminder',
  //         scheduledAt: '2026-05-31T01:00:00',
  //         completed: false,
  //         status: 'Inprogress',
  //       },
  //     ],

  //     missed: [
  //       {
  //         id: '21',
  //         customerName: 'Ajay Singh',
  //         loanId: 'LN-2024-1021',
  //         priority: 'HIGH',
  //         type: 'Visit',
  //         purpose: 'Missed Recovery',
  //         scheduledAt: '2026-05-20T10:00:00',
  //         completed: false,
  //         status: 'OVERDUE',
  //       },

  //       {
  //         id: '22',
  //         customerName: 'Ritu Sharma',
  //         loanId: 'LN-2024-1022',
  //         priority: 'MEDIUM',
  //         type: 'Call',
  //         purpose: 'Missed Follow-Up',
  //         scheduledAt: '2026-05-20T11:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '23',
  //         customerName: 'Sameer Khan',
  //         loanId: 'LN-2024-1023',
  //         priority: 'HIGH',
  //         type: 'Visit',
  //         purpose: 'Recovery Pending',
  //         scheduledAt: '2026-05-21T12:00:00',
  //         completed: false,
  //         status: 'OVERDUE',
  //       },

  //       {
  //         id: '24',
  //         customerName: 'Aditi Rao',
  //         loanId: 'LN-2024-1024',
  //         priority: 'LOW',
  //         type: 'Email',
  //         purpose: 'Reminder Missed',
  //         scheduledAt: '2026-05-21T01:00:00',
  //         completed: false,
  //         status: 'OVERDUE',
  //       },

  //       {
  //         id: '25',
  //         customerName: 'Rahul Patil',
  //         loanId: 'LN-2024-1025',
  //         priority: 'HIGH',
  //         type: 'Call',
  //         purpose: 'Collection Missed',
  //         scheduledAt: '2026-05-22T02:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '26',
  //         customerName: 'Komal Jain',
  //         loanId: 'LN-2024-1026',
  //         priority: 'MEDIUM',
  //         type: 'Email',
  //         purpose: 'Pending Reminder',
  //         scheduledAt: '2026-05-22T03:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '27',
  //         customerName: 'Nitin Deshmukh',
  //         loanId: 'LN-2024-1027',
  //         priority: 'HIGH',
  //         type: 'Visit',
  //         purpose: 'Overdue Visit',
  //         scheduledAt: '2026-05-23T04:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '28',
  //         customerName: 'Shweta Kulkarni',
  //         loanId: 'LN-2024-1028',
  //         priority: 'LOW',
  //         type: 'Email',
  //         purpose: 'Pending Closure',
  //         scheduledAt: '2026-05-23T05:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '29',
  //         customerName: 'Tarun Verma',
  //         loanId: 'LN-2024-1029',
  //         priority: 'HIGH',
  //         type: 'Call',
  //         purpose: 'Payment Overdue',
  //         scheduledAt: '2026-05-24T06:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },

  //       {
  //         id: '30',
  //         customerName: 'Pallavi Shah',
  //         loanId: 'LN-2024-1030',
  //         priority: 'MEDIUM',
  //         type: 'Email',
  //         purpose: 'Recovery Reminder',
  //         scheduledAt: '2026-05-24T07:00:00',
  //         completed: false,
  //         status: 'PENDING',
  //       },
  //     ],

  //     completed: [
  //       {
  //         id: '31',
  //         customerName: 'Arjun Mehta',
  //         loanId: 'LN-2024-1031',
  //         priority: 'LOW',
  //         type: 'Email',
  //         purpose: 'Loan Closure',
  //         scheduledAt: '2026-05-18T10:00:00',
  //         completed: true,
  //         status: 'COMPLETED',
  //       },

  //       {
  //         id: '32',
  //         customerName: 'Kavita Joshi',
  //         loanId: 'LN-2024-1032',
  //         priority: 'MEDIUM',
  //         type: 'Call',
  //         purpose: 'Payment Received',
  //         scheduledAt: '2026-05-18T11:00:00',
  //         completed: true,
  //         status: 'COMPLETED',
  //       },

  //       {
  //         id: '33',
  //         customerName: 'Vivek Sharma',
  //         loanId: 'LN-2024-1033',
  //         priority: 'HIGH',
  //         type: 'Visit',
  //         purpose: 'Recovery Completed',
  //         scheduledAt: '2026-05-18T12:00:00',
  //         completed: true,
  //         status: 'COMPLETED',
  //       },

  //       {
  //         id: '34',
  //         customerName: 'Simran Kaur',
  //         loanId: 'LN-2024-1034',
  //         priority: 'LOW',
  //         type: 'Email',
  //         purpose: 'Confirmation',
  //         scheduledAt: '2026-05-19T01:00:00',
  //         completed: true,
  //         status: 'COMPLETED',
  //       },

  //       {
  //         id: '35',
  //         customerName: 'Nilesh Patil',
  //         loanId: 'LN-2024-1035',
  //         priority: 'HIGH',
  //         type: 'Call',
  //         purpose: 'Collection Completed',
  //         scheduledAt: '2026-05-19T02:00:00',
  //         completed: true,
  //         status: 'COMPLETED',
  //       },

  //       {
  //         id: '36',
  //         customerName: 'Preeti Jain',
  //         loanId: 'LN-2024-1036',
  //         priority: 'MEDIUM',
  //         type: 'Email',
  //         purpose: 'Reminder Closed',
  //         scheduledAt: '2026-05-19T03:00:00',
  //         completed: true,
  //         status: 'COMPLETED',
  //       },

  //       {
  //         id: '37',
  //         customerName: 'Yash Kulkarni',
  //         loanId: 'LN-2024-1037',
  //         priority: 'LOW',
  //         type: 'Email',
  //         purpose: 'Closure',
  //         scheduledAt: '2026-05-19T04:00:00',
  //         completed: true,
  //         status: 'COMPLETED',
  //       },

  //       {
  //         id: '38',
  //         customerName: 'Tanvi Shah',
  //         loanId: 'LN-2024-1038',
  //         priority: 'HIGH',
  //         type: 'Visit',
  //         purpose: 'Recovery Done',
  //         scheduledAt: '2026-05-20T05:00:00',
  //         completed: true,
  //         status: 'COMPLETED',
  //       },

  //       {
  //         id: '39',
  //         customerName: 'Mohit Verma',
  //         loanId: 'LN-2024-1039',
  //         priority: 'MEDIUM',
  //         type: 'Call',
  //         purpose: 'Completed Reminder',
  //         scheduledAt: '2026-05-20T06:00:00',
  //         completed: true,
  //         status: 'COMPLETED',
  //       },

  //       {
  //         id: '40',
  //         customerName: 'Sakshi Rao',
  //         loanId: 'LN-2024-1040',
  //         priority: 'LOW',
  //         type: 'Email',
  //         purpose: 'Closed Follow-Up',
  //         scheduledAt: '2026-05-20T07:00:00',
  //         completed: true,
  //         status: 'COMPLETED',
  //       },
  //     ],

  //   };

  //   return of(mockData[tabId] || []);
  // }

  // private mockTaskApi(tabId: string, page: number) {
  //   const allMockData: Record<string, TaskItem[]> = { ...your data... };

  //   const pageSize = 10;
  //   const allItems = allMockData[tabId] || [];
  //   const start = (page - 1) * pageSize;
  //   const paginated = allItems.slice(start, start + pageSize);

  //   return of<TaskApiResponse>({
  //     data: paginated,
  //     count: allItems.length   // ← total count for tab badge
  //   });
  // }
  private fetchTasksApi(tabId: string, page: number): Observable<{ data: TaskItem[]; count: number }> {
    return this.recoveryApi.listFollowUps().pipe(
      map((res: any) => {
        const list = Array.isArray(res?.followUps) ? res.followUps : [];
        const mapped: TaskItem[] = list.map((f: any, idx: number): TaskItem => {
          const rawStatus = String(f.status || 'PENDING').toUpperCase();
          return {
            id: String(f.id || idx + 1),
            customerName: String(f.customerName || f.borrowerName || '-'),
            loanId: String(f.loanId || f.caseId || '-'),
            priority: String(f.priority || 'MEDIUM').toUpperCase(),
            type: String(f.type || 'Call'),
            purpose: String(f.purpose || f.remarks || 'Follow-Up'),
            scheduledAt: String(f.scheduledAt || new Date().toISOString()),
            completed: rawStatus === 'COMPLETED',
            status: rawStatus,
          };
        });
        const filtered = mapped.filter((item) => {
          const st = String(item.status || '').toUpperCase();
          if (tabId === 'completed') return item.completed || st === 'COMPLETED';
          if (tabId === 'missed') return st === 'OVERDUE' || st === 'MISSED';
          if (tabId === 'upcoming') return st === 'PENDING';
          return !item.completed && st !== 'OVERDUE' && st !== 'MISSED';
        });
        const activeItems = filtered.length > 0 ? filtered : tabId === 'due' ? mapped.filter((m) => !m.completed) : [];
        const start = (page - 1) * this.pageSize;
        return {
          data: activeItems.slice(start, start + this.pageSize),
          count: activeItems.length,
        };
      }),
      catchError(() => of({ data: [], count: 0 })),
    );
  }

  protected loadTasks(tabId: string, loadMore = false): void {
    const currentState = this.taskTabs()[tabId];

    if (currentState.loading || (!loadMore && currentState.initialized)) return;
    if (loadMore && !currentState.hasMore) return;

    this.updateTabState(tabId, { loading: true });

    const nextPage = loadMore ? currentState.page + 1 : 1;

    this.fetchTasksApi(tabId, nextPage).subscribe((response) => {
      this.updateTabState(tabId, {
        data: loadMore ? [...currentState.data, ...response.data] : response.data,
        loading: false,
        initialized: true,
        page: nextPage,
        hasMore: response.data.length === this.pageSize,
        count: response.count,
      });
    });
  }
  /**
   * Action Click
   */

  protected onScroll(event: Event): void {
    const el = event.target as HTMLElement;
    const nearBottom = el.scrollHeight - el.scrollTop <= el.clientHeight + 100;

    if (nearBottom) {
      const tabId = this.activeTabId();
      const state = this.taskTabs()[tabId];

      if (!state.loading && state.hasMore) {
        this.loadTasks(tabId, true); //  triggers next 5 records
      }
    }
  }

  protected onAction(event: {
    actionId: string;

    item: Record<string, unknown>;
  }): void {
    console.log(event);

    /**
     * ngrx ready
     *
     * future:
     *
     * this.store.dispatch(...)
     */
  }

  private recoveryApi = inject(RecoveryApiService);
  protected readonly loading = signal<boolean>(true);

  private readonly apiData = signal<AssistantApiItem[]>([]);

  protected readonly quickActions = signal<QuickAction[]>([
    {
      id: 1,
      label: 'Schedule Follow-Up',
    },

    {
      id: 2,
      label: "Export Today's Log",
    },

    {
      id: 3,
      label: 'Custom Filter',
    },
  ]);

  /* ==========================================================================
     VIEW MODEL
  ========================================================================== */

  protected readonly cards = computed<AssistantCardVm[]>(() => {
    return this.apiData().map((item) => {
      const config = UI_CONFIG_SMART_ASSISTENT[item.type];

      return {
        id: item.id,

        title: config.title,

        description: this.buildDescription(item),

        icon: config.icon,

        wrapperClass: config.wrapperClass,

        // iconClass: config.iconClass,

        textClass: config.textClass,

        buttons:
          config?.buttons.map((btn) => ({
            ...btn,
            // visible: btn.visible || true,
          })) ?? [],
      };
    });
  });

  ngOnInit() {
    this.loadDashboard();
    this.loadTasks('due');
  }

  /* ==========================================================================
     MOCK BACKEND
  ========================================================================== */

  private loadDashboard(): void {
    forkJoin({
      dash: this.recoveryApi.getDashboard('OFFICER').pipe(catchError(() => of(null))),
      followUps: this.recoveryApi.listFollowUps().pipe(catchError(() => of({ followUps: [] }))),
    }).subscribe(({ dash, followUps }: any) => {
      const list = Array.isArray(followUps?.followUps) ? followUps.followUps : [];
      const completedCount = list.filter((f: any) => String(f.status).toUpperCase() === 'COMPLETED').length;
      const missedCount = list.filter((f: any) => ['OVERDUE', 'MISSED'].includes(String(f.status).toUpperCase())).length;
      const upcomingCount = list.filter((f: any) => String(f.status).toUpperCase() === 'PENDING').length;
      const dueCount = Math.max(0, list.length - completedCount - missedCount);

      this.dashboardApiResponse.set([
        { id: 'due-today', value: dueCount, subtitle: `${completedCount} completed • ${Math.max(0, dueCount - completedCount)} pending` },
        { id: 'upcoming', value: upcomingCount, subtitle: 'Next 7 days' },
        { id: 'missed', value: missedCount, subtitle: 'Requires attention' },
        { id: 'completed', value: completedCount, subtitle: 'This month' },
      ]);

      const first = list[0];
      const escalatedCount = Number(dash?.kpis?.escalatedCases || 0);
      const assistantItems: AssistantApiItem[] = [];
      if (first) {
        assistantItems.push({
          id: 1,
          type: 'reminder',
          data: {
            customerName: String(first.customerName || first.borrowerName || 'Customer'),
            time: 'today',
          },
        });
      }
      assistantItems.push(
        { id: 2, type: 'followup', data: { total: String(list.length) } },
        { id: 3, type: 'sync', data: { syncTime: 'Just now' } },
        {
          id: 4,
          type: 'suggestion',
          data: {
            customerName: String(first?.customerName || 'Priority Accounts'),
            bestTime: escalatedCount > 0 ? `${escalatedCount} escalated cases` : '10 AM - 12 PM',
          },
        },
      );
      this.apiData.set(assistantItems);
      this.loading.set(false);
    });
  }

  /* ==========================================================================
     DESCRIPTION BUILDER
  ========================================================================== */

  private buildDescription(item: AssistantApiItem): string {
    switch (item.type) {
      case 'reminder':
        return `${item.data['customerName']} call in ${item.data['time']}`;

      case 'followup':
        return `${item.data['total']} follow-ups require attention`;

      case 'sync':
        return `Last synced ${item.data['syncTime']}`;

      case 'suggestion':
        return `Best time to contact ${item.data['customerName']}: ${item.data['bestTime']} based on past response patterns`;

      default:
        return '';
    }
  }

  protected onButtonClick(action: string, card: AssistantCardVm): void {
    switch (action) {
      case 'call_customer':
        console.log('Call customer', card);
        break;

      case 'schedule_later':
        console.log('Schedule later', card);
        break;

      case 'sync_now':
        console.log('Sync');
        break;

      case 'view_followups':
        console.log('Open followups');
        break;
    }
  }

  protected readonly cardUiConfig: RecoveryCardConfig[] = [
    {
      id: 'due-today',

      title: 'Due Today',

      // variant: 'success',

      icon: this.img.FILL_CLOCK,

      iconClass: 'w-4 h-4',

      // iconWrapperClass:
      //   '!bg-[#2FA36B]',

      iconColor: '#2F9D66',

      valuePosition: 'midcenter',

      iconPosition: 'topright',

      customCardClass: `
        min-h-[145px]
        rounded-xl
        px-6 py-5
        border-l-4
        border-l-[#2FA36B]
        bg-[linear-gradient(135deg,_#F0F9F4_0%,_#FFFFFF_100%)]
      `,

      titleClass: `
        text-[#4B5563]
        text-[15px]
        font-medium
      `,

      valueClass: `
        text-[#1F2937]
        text-[42px]
        leading-none
        font-bold
      `,

      subtitleClass: `
        text-[#6B7280]
        text-sm
        font-medium
      `,
    },

    {
      id: 'upcoming',

      title: 'Upcoming',

      // variant: 'primary',

      icon: this.img.CALENDAR_BLUE,

      iconClass: 'w-4 h-4',

      // iconWrapperClass:
      //   '!bg-[#3B82F6]',

      iconColor: '#2F9D66',

      valuePosition: 'midcenter',

      iconPosition: 'topright',

      customCardClass: `
        min-h-[145px]
        rounded-xl
        px-6 py-5
        border-l-4
        border-l-[#3B82F6]
        bg-[linear-gradient(135deg,_#EFF6FF_0%,_#FFFFFF_100%)]
      `,

      titleClass: `
        text-[#4B5563]
        text-[15px]
        font-medium
      `,

      valueClass: `
        text-[#1F2937]
        text-[42px]
        leading-none
        font-bold
      `,

      subtitleClass: `
        text-[#6B7280]
        text-sm
        font-medium
      `,
    },

    {
      id: 'missed',

      title: 'Missed',

      // variant: 'rejected',

      icon: this.img.WARNING_TRIANGLE_BLUE,

      iconClass: 'w-4 h-4',

      // iconWrapperClass:
      //   '!bg-[#EF4444]',

      iconColor: '#bc2828',

      valuePosition: 'midcenter',

      iconPosition: 'topright',

      customCardClass: `
        min-h-[145px]
        rounded-xl
        px-6 py-5
        border-l-4
        border-l-[#EF4444]
        bg-[linear-gradient(135deg,_#EFF6FF_0%,_#FFFFFF_100%)]
      `,

      titleClass: `
        text-[#4B5563]
        text-[15px]
        font-medium
      `,

      valueClass: `
        text-[#1F2937]
        text-[42px]
        leading-none
        font-bold
      `,

      subtitleClass: `
        text-[#EF4444]
        text-sm
        font-medium
      `,
    },

    {
      id: 'completed',

      title: 'Completed',

      // variant: 'success',

      icon: this.img.Right_Round_Tick,

      iconClass: 'w-4 h-4',

      // iconWrapperClass:
      //   '!bg-[#10B981]',

      iconColor: '#10B981',

      valuePosition: 'midcenter',

      iconPosition: 'topright',

      customCardClass: `
        min-h-[145px]
        rounded-xl
        px-6 py-5
        border-l-4
        border-l-[#10B981]
       bg-[linear-gradient(135deg,_#F0F9F4_0%,_#FFFFFF_100%)]
      `,

      titleClass: `
        text-[#4B5563]
        text-[15px]
        font-medium
      `,

      valueClass: `
        text-[#1F2937]
        text-[42px]
        leading-none
        font-bold
      `,

      subtitleClass: `
        text-[#6B7280]
        text-sm
        font-medium
      `,
    },
  ];

  /* ==========================================================================
   REAL BACKEND RESPONSE
========================================================================== */

  private readonly dashboardApiResponse = signal<RecoveryCardApiResponse[]>([
    { id: 'due-today', value: 0, subtitle: 'Loading...' },
    { id: 'upcoming', value: 0, subtitle: 'Next 7 days' },
    { id: 'missed', value: 0, subtitle: 'Requires attention' },
    { id: 'completed', value: 0, subtitle: 'This month' },
  ]);

  /* ==========================================================================
   FINAL COMBINED DATA
========================================================================== */

  protected readonly cardsData = computed<RecoveryCardConfig[]>(() => {
    return this.dashboardApiResponse().map((apiItem) => {
      const uiConfig = this.cardUiConfig.find((config) => config.id === apiItem.id);

      return {
        ...uiConfig!,
        value: apiItem.value,
        subtitle: apiItem.subtitle,
      };
    });
  });
}
