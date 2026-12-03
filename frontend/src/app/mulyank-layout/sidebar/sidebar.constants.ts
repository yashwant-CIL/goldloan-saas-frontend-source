import { IMAGES } from '../../../utils/images.constants';

export interface MenuItem {
  label: string;
  icon: string;
  route?: string;
  accessId: string;
  isDashboard?: boolean; // Specific flag for role-wise dashboards
  children?: MenuItem[];
  expanded?: boolean;
}

export interface MenuSection {
  title: string;
  accessId: string; // The role key or module group key
  items: MenuItem[];
}

/* PREVIOUS SIDEBAR_CONFIG - REPLACED TO MATCH ALL PROJECT MODULES AND DB.JSON ACCESS_IDS
export const SIDEBAR_CONFIG: MenuSection[] = [
  {
    title: 'MAKER',
    accessId: 'maker',
    items: [
      {
        label: 'Maker Dashboard',
        icon: IMAGES.DASHBOARD_HOME,
        route: '/maker/dashboard',
        accessId: 'maker',
        isDashboard: true,
      },
      {
        label: 'New Application',
        icon: IMAGES.NEW_APPLICATION,
        route: '/maker/new-application',
        accessId: 'new-application',
      },
      {
        label: 'Customer Onboarding',
        icon: IMAGES.NEW_APPLICATION,
        accessId: 'customer-onboarding',
        children: [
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
            accessId: 'customer-onboarding-form',
          },
          {
            label: 'KYC Detail Form',
            icon: IMAGES.PLUS,
            route: '/maker/kyc-detail-form',
            accessId: 'kyc-detail-form',
          },
        ],
      },
    ],
  },
  {
    title: 'CHECKER',
    accessId: 'checker',
    items: [
      {
        label: 'Checker Dashboard',
        icon: IMAGES.DASHBOARD_HOME,
        route: '/checker/dashboard',
        accessId: 'checker',
        isDashboard: true,
      },
      {
        label: 'Application Management',
        icon: IMAGES.SETTINGS,
        route: '/checker-application-management',
        accessId: 'checker-app-mgmt',
      },
    ],
  },
  // ... other sections omitted in this comment for brevity
];
*/

/* PREVIOUS COMPREHENSIVE CONFIG (v2) - EXPANDING FURTHER
export const SIDEBAR_CONFIG: MenuSection[] = [
  {
    title: 'DASHBOARD',
    accessId: 'dashboard',
    items: [
      {
        label: 'Dashboard Home',
        icon: IMAGES.DASHBOARD_HOME,
        route: '/dashboard',
        accessId: 'dashboard',
      },
    ],
  },
  {
    title: 'MAKER',
    accessId: 'role_1', // Matches ROLE_1
    items: [
      {
        label: 'Maker Dashboard',
        icon: IMAGES.DASHBOARD_HOME,
        route: '/maker/dashboard',
        accessId: 'maker',
        isDashboard: true,
      },
      {
        label: 'New Application',
        icon: IMAGES.NEW_APPLICATION,
        route: '/maker/new-application',
        accessId: 'new-application',
      },
      {
        label: 'Customer Onboarding',
        icon: IMAGES.NEW_APPLICATION,
        accessId: 'customer-onboarding',
        children: [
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
    ],
  },
  {
    title: 'CHECKER',
    accessId: 'role_2', // Matches ROLE_2
    items: [
      {
        label: 'Checker Dashboard',
        icon: IMAGES.DASHBOARD_HOME,
        route: '/checker/dashboard',
        accessId: 'checker',
        isDashboard: true,
      },
      {
        label: 'Application Management',
        icon: IMAGES.SETTINGS,
        route: '/checker-application-management',
        accessId: 'checker-application-management',
      },
    ],
  },
  {
    title: 'WORKFLOW',
    accessId: 'workflow',
    items: [
      {
        label: 'KYC & Verification',
        icon: IMAGES.KYC_VERIFICATION,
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
            accessId: 'scheme-configuration',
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
        ],
      },
    ],
  },
  {
    title: 'MASTER DATA',
    accessId: 'master-data',
    items: [
      {
        label: 'Customers',
        icon: IMAGES.CUSTOMERS,
        route: '/customers',
        accessId: 'customers',
      },
      {
        label: 'Staff Management',
        icon: IMAGES.STAFF_MANAGEMENT,
        accessId: 'staff-management',
        children: [
          {
            label: 'Employees Registration',
            icon: IMAGES.PLUS,
            route: '/staff-management/employee-registration',
            accessId: 'staff-management',
          },
          {
            label: 'Access & Permissions',
            icon: IMAGES.SHIELD_ICON,
            route: '/staff-management/access-permission-setup',
            accessId: 'staff-management',
          },
        ],
      },
      {
        label: 'Settings',
        icon: IMAGES.SETTINGS,
        route: '/settings',
        accessId: 'settings',
      },
    ],
  },
];
*/

/* PREVIOUS COMPREHENSIVE CONFIG (v3) - ADDING REVIEW ITEMS TO ROLE_2
export const SIDEBAR_CONFIG: MenuSection[] = [
  ... (rest of v3)
];
*/

// FINAL COMPREHENSIVE SIDEBAR CONFIGURATION (v4)
/* PREVIOUS COMPREHENSIVE CONFIG (v4) - REFINED DASHBOARD ROUTES AND ACCESS_IDS
export const SIDEBAR_CONFIG: MenuSection[] = [
  ... (preserved below in v5)
];
*/

/* PREVIOUS COMPREHENSIVE CONFIG (v8) - GENERAL SECTION ROUTING AND ACCESS_IDS
export const SIDEBAR_CONFIG: MenuSection[] = [
  ... (preserved below in v9)
];
*/

export const ADMIN_CONSOLE_SIDEBAR_CONFIG: MenuSection[] = [
  {
    title: 'ADMIN CONSOLE',
    accessId: 'admin-console',
    items: [
      {
        label: 'Admin Console Home',
        icon: IMAGES.SETTINGS,
        route: '/admin-console',
        accessId: 'admin-console',
        isDashboard: true,
      },
      {
        label: 'Organization Setup',
        icon: IMAGES.BUILDING_OFFICE,
        route: '/admin-console/organization-setup',
        accessId: 'admin-console',
      },
      {
        label: 'Functional Setup',
        icon: IMAGES.LIST,
        route: '/admin-console/functional-setup',
        accessId: 'admin-console',
      },
    ],
  },
  {
    title: 'BRANCHES & WORKFORCE',
    accessId: 'admin-console',
    items: [
      {
        label: 'Branch Management',
        icon: IMAGES.BUILDING_OFFICE,
        route: '/admin-console/branches',
        accessId: 'admin-console',
      },
      {
        label: 'Manage Users',
        icon: IMAGES.CUSTOMERS,
        route: '/admin-console/users',
        accessId: 'admin-console',
      },
      {
        label: 'Roles & Page Permissions',
        icon: IMAGES.SHIELD_ICON,
        route: '/admin-console/roles',
        accessId: 'admin-console',
      },
      {
        label: 'Employee Hierarchy',
        icon: IMAGES.STAFF_MANAGEMENT,
        route: '/admin-console/employee-hierarchy',
        accessId: 'admin-console',
      },
    ],
  },
  {
    title: 'PRODUCTS, RATES & RULES',
    accessId: 'admin-console',
    items: [
      {
        label: 'Products & Schemes',
        icon: IMAGES.HAND_BAG_FILL,
        route: '/admin-console/products',
        accessId: 'admin-console',
      },
      {
        label: 'Gold Rates',
        icon: IMAGES.MONEY_INCOME,
        route: '/admin-console/gold-rates',
        accessId: 'admin-console',
      },
      {
        label: 'Fees & Charges',
        icon: IMAGES.MONEY_INCOME,
        route: '/admin-console/fees-charges',
        accessId: 'admin-console',
      },
      {
        label: 'Calendar & Holidays',
        icon: IMAGES.FILL_CLOCK,
        route: '/admin-console/holiday-calendar',
        accessId: 'admin-console',
      },
      {
        label: 'System Data Masters',
        icon: IMAGES.SETTINGS,
        route: '/maintenance',
        accessId: 'admin-console',
      },
    ],
  },
  {
    title: 'WORKFLOWS, COMMS & SECURITY',
    accessId: 'admin-console',
    items: [
      {
        label: 'Workflow & Approvals',
        icon: IMAGES.SETTINGS,
        route: '/admin-console/workflows',
        accessId: 'admin-console',
      },
      {
        label: 'Communication Templates',
        icon: IMAGES.FILE_TEXT_PLANE_FOLD,
        route: '/admin-console/communication-templates',
        accessId: 'admin-console',
      },
      {
        label: 'Document Templates',
        icon: IMAGES.LIST,
        route: '/admin-console/document-templates',
        accessId: 'admin-console',
      },
      {
        label: 'Integration Setup',
        icon: IMAGES.PLUS,
        route: '/admin-console/integration-setup',
        accessId: 'admin-console',
      },
      {
        label: 'Authentication & Session',
        icon: IMAGES.SHIELD_ICON,
        route: '/admin-console/authentication-policies',
        accessId: 'admin-console',
      },
      {
        label: 'Audit Logs',
        icon: IMAGES.AUDIT_TRAIL,
        route: '/audit-trail',
        accessId: 'admin-console',
      },
    ],
  },
];

// FINAL COMPREHENSIVE SIDEBAR CONFIGURATION (v9)
export const SIDEBAR_CONFIG: MenuSection[] = [
  {
    title: 'WORKSPACE & WORK TRAY',
    accessId: 'dashboard',
    items: [
      {
        label: 'Admin Console',
        icon: IMAGES.SETTINGS,
        route: '/admin-console',
        accessId: 'dashboard',
        isDashboard: true,
      },
      {
        label: 'Operations Hub & Work Tray',
        icon: IMAGES.DASHBOARD_HOME,
        route: '/dashboard',
        accessId: 'dashboard',
        isDashboard: true,
      },
      {
        label: 'Tenant Console & Profile',
        icon: IMAGES.BUILDING_OFFICE,
        route: '/tenant',
        accessId: 'common',
      },
    ],
  },
  {
    title: 'MAKER (ORIGINATION)',
    accessId: 'maker',
    items: [
      {
        label: 'Maker Applications Tray',
        icon: IMAGES.DASHBOARD_HOME,
        route: '/maker/new-application',
        accessId: 'maker',
        isDashboard: true,
      },
      {
        label: 'Create Loan Application',
        icon: IMAGES.PLUS,
        route: '/maker/new-application/create',
        accessId: 'new-application',
      },
      {
        label: 'Customer Onboarding',
        icon: IMAGES.NEW_APPLICATION,
        accessId: 'customer-onboarding',
        expanded: true,
        children: [
          {
            label: 'Onboarding Dashboard',
            icon: IMAGES.DASHBOARD_HOME,
            route: '/maker/customer-onboarding-dashboard',
            accessId: 'customer-onboarding',
          },
          {
            label: 'Onboarding Wizard',
            icon: IMAGES.PLUS,
            route: '/maker/customer-onboarding',
            accessId: 'customer-onboarding',
          },
          {
            label: 'New Customer Form',
            icon: IMAGES.PLUS,
            route: '/maker/customer-onboarding-form',
            accessId: 'customer-onboarding',
          },
          {
            label: 'KYC Detail Form',
            icon: IMAGES.KYC_VERIFICATION,
            route: '/maker/kyc-detail-form',
            accessId: 'customer-onboarding',
          },
        ],
      },
      {
        label: 'KYC & Verification Queue',
        icon: IMAGES.KYC_VERIFICATION,
        route: '/kyc-verification',
        accessId: 'kyc-verification',
      },
      {
        label: 'Customers Directory',
        icon: IMAGES.CUSTOMERS,
        route: '/customers',
        accessId: 'customers',
      },
    ],
  },
  {
    title: 'EVALUATOR (GOLD APPRAISAL)',
    accessId: 'gold-appraiser',
    items: [
      {
        label: 'Appraiser Work Tray',
        icon: IMAGES.DASHBOARD_HOME,
        route: '/gold-appraiser/gold-appraiser-dashboard',
        accessId: 'gold-appraiser',
        isDashboard: true,
      },
      {
        label: 'Gold Valuation & Assay Form',
        icon: IMAGES.PLUS,
        route: '/gold-appraiser/gold-appraiser-form',
        accessId: 'gold-appraiser',
      },
      {
        label: 'Valuation Review & History',
        icon: IMAGES.LIST,
        route: '/gold-appraiser/gold-appraiser-review',
        accessId: 'gold-appraiser',
      },
    ],
  },
  {
    title: 'CHECKER (APPROVALS)',
    accessId: 'checker',
    items: [
      {
        label: 'Checker Dashboard',
        icon: IMAGES.DASHBOARD_HOME,
        route: '/checker-dashboard',
        accessId: 'checker',
        isDashboard: true,
      },
      {
        label: 'Approvals Work Tray',
        icon: IMAGES.LIST,
        route: '/application-management-dashboard',
        accessId: 'application-management-dashboard',
      },
      {
        label: 'Application Review Workbench',
        icon: IMAGES.SETTINGS,
        route: '/checker-application-management/information',
        accessId: 'checker-application-management',
      },
      {
        label: 'Gold & Collateral Verification',
        icon: IMAGES.HAND_BAG_FILL,
        route: '/checker-application-management/checker-applicant-gold-verification',
        accessId: 'checker-application-management',
      },
      {
        label: 'Sanction & Decision Panel',
        icon: IMAGES.AUDIT_TRAIL,
        route: '/checker-application-management/discussion',
        accessId: 'checker-application-management',
      },
    ],
  },
  {
    title: 'MANAGER (PRODUCTS & SCHEMES)',
    accessId: 'product_manager',
    items: [
      {
        label: 'Create Loan Product',
        icon: IMAGES.PLUS,
        route: '/loan-configuration',
        accessId: 'loan-configuration',
      },
      {
        label: 'Review Loan Products',
        icon: IMAGES.LIST,
        route: '/review-loan-scheme',
        accessId: 'review-loan-scheme',
      },
      {
        label: 'Create Loan Scheme',
        icon: IMAGES.PLUS,
        route: '/scheme-configuration',
        accessId: 'scheme-configuration',
      },
      {
        label: 'Review Loan Schemes',
        icon: IMAGES.LIST,
        route: '/scheme-review',
        accessId: 'scheme-review',
      },
    ],
  },
  {
    title: 'COLLECTION & RECOVERY (MANAGER)',
    accessId: 'manager-recovery-workflow',
    items: [
      {
        label: 'Collection Recovery Dashboard',
        icon: IMAGES.FILE_TEXT_PLANE_FOLD,
        route: '/collection-recovery-dashboard',
        accessId: 'collection-recovery-dashboard',
        isDashboard: true,
      },
      {
        label: 'Recovery Case Queues',
        icon: IMAGES.FOLDER_SMALL,
        accessId: 'recovery-cases-workflow',
        expanded: true,
        children: [
          {
            label: 'All Cases',
            icon: IMAGES.LIST,
            route: '/recovery-cases/all-cases',
            accessId: 'all-cases',
          },
          {
            label: 'Pending Cases',
            icon: IMAGES.FILL_CLOCK,
            route: '/recovery-cases/pending-cases',
            accessId: 'pending-case',
          },
          {
            label: 'Assigned Cases',
            icon: IMAGES.PROFILE_DASH,
            route: '/recovery-cases/assigned-cases',
            accessId: 'recovery-cases-workflow',
          },
          {
            label: 'Escalated Cases',
            icon: IMAGES.FILL_TRIANGLE_INFO,
            route: '/recovery-cases/escalated-cases',
            accessId: 'recovery-cases-workflow',
          },
          {
            label: 'Closed Cases',
            icon: IMAGES.Right_Round_Tick,
            route: '/recovery-cases/closed-cases',
            accessId: 'recovery-cases-workflow',
          },
        ],
      },
      {
        label: 'Case 360 Review & Assign',
        icon: IMAGES.SEARCH_ICON,
        route: '/recovery-case-review',
        accessId: 'recovery-cases-workflow',
      },
      {
        label: 'Escalation Review & Legal',
        icon: IMAGES.HAND_BAG_FILL,
        route: '/mgr-escalation-review',
        accessId: 'mgr-escalation-review',
      },
      {
        label: 'Officer Performance Leaderboard',
        icon: IMAGES.GRAPH_BLUE,
        route: '/recovery-officer-performance-dashboard',
        accessId: 'recovery-officer-performance-dashboard',
      },
      {
        label: 'Officer Performance Details',
        icon: IMAGES.REPORTS_ANALYTICS,
        route: '/officer-performance-recovery-dashboard',
        accessId: 'officer-performance-recovery-dashboard',
      },
    ],
  },
  {
    title: 'COLLECTION & RECOVERY (OFFICER)',
    accessId: 'officer-recovery-workflow',
    items: [
      {
        label: 'Officer Work Tray',
        icon: IMAGES.REPORTS_ANALYTICS,
        route: '/rec-officer-dashboard',
        accessId: 'rec-officer-dashboard',
        isDashboard: true,
      },
      {
        label: 'Assigned Recovery Cases',
        icon: IMAGES.GRAPH_BLUE,
        route: '/officer-rec-cases',
        accessId: 'officer-rec-cases',
      },
      {
        label: 'Case Details & Log Follow-Up',
        icon: IMAGES.FILE_FOLD,
        route: '/officer-case-details',
        accessId: 'officer-case-details',
      },
      {
        label: 'Follow-Up Manager',
        icon: IMAGES.CALENDER_TICK_FILL,
        route: '/officer-follow-up-manager',
        accessId: 'officer-follow-up-manager',
      },
      {
        label: 'Follow-Up Activity Log',
        icon: IMAGES.LIST,
        route: '/officer-follow-up-activity-log',
        accessId: 'officer-follow-up-activity-log',
      },
      {
        label: 'Escalate Case',
        icon: IMAGES.FILL_TRIANGLE_INFO,
        route: '/officer-escalate-case',
        accessId: 'officer-escalate-case',
      },
      {
        label: 'My Escalations',
        icon: IMAGES.FILL_TRIANGLE_INFO,
        route: '/officer-my-Escalations',
        accessId: 'officer-my-Escalations',
      },
    ],
  },
  {
    title: 'STAFF, BRANCHES & MASTERS',
    accessId: 'master-data',
    items: [
      {
        label: 'Staff Management',
        icon: IMAGES.STAFF_MANAGEMENT,
        accessId: 'staff-management',
        children: [
          {
            label: 'Employees Registration',
            icon: IMAGES.PLUS,
            route: '/staff-management/employee-registration',
            accessId: 'staff-management',
          },
          {
            label: 'Access & Permissions',
            icon: IMAGES.SHIELD_ICON,
            route: '/staff-management/access-permission-setup',
            accessId: 'staff-management',
          },
        ],
      },
      {
        label: 'Branch Registration',
        icon: IMAGES.BUILDING_OFFICE,
        route: '/maintenance/branch-network/branch-registration',
        accessId: 'maintenance',
      },
      {
        label: 'System Data Masters',
        icon: IMAGES.SETTINGS,
        route: '/maintenance',
        accessId: 'maintenance',
      },
    ],
  },
  {
    title: 'ANALYTICS & AUDIT',
    accessId: 'support',
    items: [
      {
        label: 'Reports & MIS',
        icon: IMAGES.REPORTS_ANALYTICS,
        route: '/reports',
        accessId: 'reports',
      },
      {
        label: 'Audit Trail',
        icon: IMAGES.AUDIT_TRAIL,
        route: '/audit-trail',
        accessId: 'audit-trail',
      },
    ],
  },
  {
    title: 'DEVELOPMENT & TOOLS',
    accessId: 'dev',
    items: [
      {
        label: 'Icons',
        icon: IMAGES.SEARCH_ICON,
        route: '/icon',
        accessId: 'icon',
      },
      {
        label: 'Global Components',
        icon: IMAGES.LIST,
        route: '/demo-global-componentsdemo-global-components',
        accessId: 'demo-global-components',
      },
    ],
  },
];

export const MAINTENANCE_SIDEBAR_CONFIG: MenuSection[] = [
  {
    title: '',
    accessId: 'maintenance',
    items: [
      {
        label: 'Maintenance',
        icon: IMAGES.SETTINGS,
        route: '/maintenance',
        accessId: 'maintenance',
      },
    ],
  },
  {
    title: 'General Master',
    accessId: 'general-master',
    items: [
      {
        label: 'Branch Registration',
        icon: IMAGES.BUILDING_OFFICE,
        route: '/maintenance/branch-network/branch-registration',
        accessId: 'branch-registration',
      },
    ],
  },
  {
    title: 'Customer Master',
    accessId: 'customer-master',
    items: [
      {
        label: 'Qualifications',
        icon: IMAGES.QUALIFICATION_FILL,
        route: '/maintenance/customer-master/qualification-config',
        accessId: 'qualification-config',
      },
      {
        label: 'Income Slabs',
        icon: IMAGES.MONEY_INCOME,
        route: '/maintenance/customer-master/income-slab-config',
        accessId: 'income-slab-config',
      },
      {
        label: 'Name Prefix',
        icon: IMAGES.VALTID,
        route: '/maintenance/customer-master/name-prefix-config',
        accessId: 'name-prefix-config',
      },
      {
        label: 'Name Suffix',
        icon: IMAGES.VALTID,
        route: '/maintenance/customer-master/name-suffix-config',
        accessId: 'name-prefix-config',
      },
      {
        label: 'Country',
        icon: IMAGES.FLAG_FILL,
        route: '/maintenance/customer-master/country-config',
        accessId: 'country-config',
      },
      {
        label: 'State',
        icon: IMAGES.STATE_FLAG,
        route: '/maintenance/customer-master/state-config',
        accessId: 'state-config',
      },
      {
        label: 'District',
        icon: IMAGES.FLAG_LOCATION_FILL,
        route: '/maintenance/customer-master/district-config',
        accessId: 'district-config',
      },
      {
        label: 'Tehsil / Taluka',
        icon: IMAGES.LOCATION_HOLLOW_ORANGE,
        route: '/maintenance/customer-master/tehsil-config',
        accessId: 'tehsil-config',
      },
      {
        label: 'City / Village',
        icon: IMAGES.BUILDING_FILL,
        route: '/maintenance/customer-master/city-village-config',
        accessId: 'city-village-config',
      },
      {
        label: 'Relations',
        icon: IMAGES.PEOPELES_PINK,
        route: '/maintenance/customer-master/relations-config',
        accessId: 'relations-config',
      },
      {
        label: 'Religion',
        icon: IMAGES.OM_FILL,
        route: '/maintenance/customer-master/religion-config',
        accessId: 'religion-config',
      },
      {
        label: 'Caste',
        icon: IMAGES.PEOPLES_FILL,
        route: '/maintenance/customer-master/caste-config',
        accessId: 'caste-config',
      },
      {
        label: 'Category',
        icon: IMAGES.CATEGORY_FILL,
        route: '/maintenance/customer-master/category-config',
        accessId: 'category-config',
      },
      {
        label: 'Language',
        icon: IMAGES.AB_FILL,
        route: '/maintenance/customer-master/language-config',
        accessId: 'language-config',
      },
    ],
  },
  {
    title: 'Loan Master',
    accessId: 'loan-master',
    items: [
      {
        label: 'Loan Products',
        icon: IMAGES.MONEY_INCOME,
        accessId: 'loan-master',
        children: [
          {
            label: 'New Loan Product',
            icon: IMAGES.PLUS,
            route: '/maintenance/loan-master/loan-product-config',
            accessId: 'loan-product-config',
          },
          {
            label: 'Assets',
            icon: IMAGES.HAND_BAG_FILL,
            route: '/maintenance/loan-master/loan-assets-config',
            accessId: 'loan-assets-config',
          },
        ],
      },

      {
        label: 'KYC Info',
        icon: IMAGES.LIST,
        route: '/maintenance/loan-master/kyc-info-config',
        accessId: 'income-slab-config',
      },
      {
        label: 'Purpose',
        icon: IMAGES.PROFILE_DASH,
        route: '/maintenance/loan-master/loan-purpose-config',
        accessId: 'loan-purpose-config',
      },
      {
        label: 'Credit bureau',
        icon: IMAGES.NOTIFICATION_ICON,
        route: '/maintenance',
        accessId: 'country-config',
      },
    ],
  },
];
