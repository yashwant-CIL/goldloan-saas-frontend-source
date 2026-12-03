import type { BadgeTone } from '../../../shared/ui/badge/badge.component';
import type { IconName } from '../../../shared/ui/icon/icon.paths';

export type TabId =
  | 'overview'
  | 'legal'
  | 'registrations'
  | 'addresses'
  | 'contacts'
  | 'access'
  | 'declaration';

export type HeaderAction =
  | 'edit'
  | 'suspend'
  | 'activate'
  | 'approve'
  | 'reject'
  | 'plan'
  | 'runtime'
  | 'notify'
  | 'pdf'
  | 'audit';

export type VerificationStatus =
  | 'UNVERIFIED'
  | 'PENDING'
  | 'VERIFIED'
  | 'FAILED'
  | 'EXPIRED'
  | 'REVIEW_REQUIRED';

export interface TenantProfile {
  tenant_code: string;
  display_name: string;
  short_name: string;
  tenant_category: string;
  contract_reference: string | null;
  external_reference: string | null;
  deployment_model: string;
  environment_class: string;
  subscription_plan_code: string;
  risk_tier: string;
  default_country_code: string;
  default_currency_code: string;
  default_language_tag: string;
  default_timezone: string;
  data_residency_country_code: string;
  onboarding_status: string;
  tenant_status: string;
  target_go_live_date: string | null;
  go_live_at: string | null;
  suspended_at: string | null;
  suspension_reason_code: string | null;
  created_by_service: string;
  created_by_user_id: string;
  created_at: string;
  updated_by_user_id: string;
  updated_at: string;
  brand_logo_object_key: string | null;
}

export interface LegalEntity {
  legal_name: string;
  trade_name: string | null;
  legal_entity_code: string;
  is_primary: boolean;
  record_status: string;
  verification_status: VerificationStatus;
  former_legal_name: string | null;
  constitution_type: string;
  company_class: string | null;
  company_subcategory: string | null;
  incorporation_date: string;
  business_commencement_date: string | null;
  incorporation_country_code: string;
  incorporation_state_ut_code: string | null;
  listed_status: string | null;
  regulated_entity_type: string;
  rbi_regulated_flag: boolean;
  nbfc_layer: string | null;
  deposit_taking_flag: boolean;
  nic_code: string | null;
  business_description: string | null;
  website_url: string | null;
  brand_logo_object_key: string | null;
  dpdp_role: string;
  significant_data_fiduciary_flag: boolean;
  dpo_required_flag: boolean;
  privacy_notice_url: string | null;
  privacy_notice_version: string | null;
  privacy_notice_effective_date: string | null;
  valid_from: string;
  valid_to: string | null;
}

export interface RegistrationRecord {
  id: string;
  registration_type: string;
  registration_label: string;
  is_primary: boolean;
  registration_status: string;
  verification_status: VerificationStatus;
  data_classification: 'PUBLIC' | 'CONFIDENTIAL' | 'RESTRICTED';
  registration_number_public?: string | null;
  registration_number_masked: string;
  registration_number_revealed?: string;
  issuing_authority_code: string;
  issuing_authority_name: string;
  jurisdiction_country_code: string;
  jurisdiction_state_ut_code: string | null;
  licence_category: string | null;
  registration_date: string | null;
  effective_from: string | null;
  effective_to: string | null;
  renewal_required_flag: boolean;
  renewal_due_date: string | null;
  registration_attributes: Record<string, string>;
}

export interface AddressRecord {
  id: string;
  address_type: string;
  address_label: string;
  is_primary: boolean;
  operational_flag: boolean;
  verification_status: VerificationStatus;
  unit_flat_office_no: string | null;
  floor: string | null;
  building_premise_name: string | null;
  plot_house_number: string | null;
  street_road: string | null;
  locality_area: string | null;
  landmark: string | null;
  village_town_city: string;
  subdistrict_tehsil_taluka: string | null;
  district: string;
  pin_code: string;
  state_ut_code: string;
  country_code: string;
  care_of_name: string | null;
  post_office_name: string | null;
  digipin: string | null;
  latitude: number | null;
  longitude: number | null;
  geocode_source: string | null;
  geocode_accuracy_metres: number | null;
  address_proof_document_id: string | null;
}

export interface ContactRecord {
  id: string;
  contact_display_name: string;
  contact_type: string;
  contact_kind: string;
  is_primary: boolean;
  data_classification: 'PUBLIC' | 'CONFIDENTIAL' | 'RESTRICTED';
  person_name_public: string | null;
  person_name_masked: string | null;
  person_name_revealed?: string;
  employee_reference_id: string | null;
  designation: string | null;
  department: string | null;
  email_public: string | null;
  email_masked: string | null;
  email_revealed?: string;
  mobile_public_e164: string | null;
  mobile_masked: string | null;
  mobile_revealed?: string;
  landline_country_code: string | null;
  landline_std_code: string | null;
  landline_number: string | null;
  extension_number: string | null;
  toll_free_number: string | null;
  preferred_channel: string | null;
  preferred_language_tag: string | null;
  availability_text: string | null;
  public_display_flag: boolean;
  publication_basis: string | null;
}

export interface AdminAccount {
  email_masked: string;
  email_revealed: string;
  role: string;
  password_set: boolean;
}

export interface DeclarationRecord {
  statutory_declaration: boolean;
  declaration_text: string;
}

export interface ProfileActivity {
  id: string;
  text: string;
  actor: string;
  at: string;
  kind: 'verify' | 'edit' | 'plan' | 'live' | 'approve';
}

export type FieldKind =
  | 'text'
  | 'mono'
  | 'enum'
  | 'date'
  | 'datetime'
  | 'bool'
  | 'country'
  | 'state'
  | 'url'
  | 'longtext'
  | 'user'
  | 'currency'
  | 'language'
  | 'timezone'
  | 'phone';

export type ProfileRecord = Record<string, unknown>;

export interface FieldSpec {
  key: string;
  label: string;
  kind: FieldKind;
  enumName?: EnumName;
  copy?: boolean;
  conditional?: boolean;
  showIf?: (rec: ProfileRecord) => boolean;
  readonly?: boolean | string;
  required?: boolean;
  full?: boolean;
  emptyText?: string;
  hint?: string;
  placeholder?: string;
  pattern?: RegExp;
  patternMsg?: string;
  validate?: (v: unknown, rec: ProfileRecord) => string | undefined;
  customKind?: 'go_live_at' | 'regulated_entity_type' | 'nic_code' | 'brand_logo';
  shield?: boolean;
  maxLength?: number;
}

export const ENUMS = {
  tenant_status: ['PENDING', 'ACTIVE', 'SUSPENDED', 'BLOCKED', 'CLOSING', 'CLOSED', 'ARCHIVED'],
  tenant_category: ['GOLD_LOAN_LENDER', 'MULTI_PRODUCT_LENDER', 'PLATFORM_OPERATOR', 'SANDBOX'],
  environment_class: ['PRODUCTION', 'UAT', 'SANDBOX', 'TRAINING'],
  risk_tier: ['LOW', 'STANDARD', 'HIGH', 'RESTRICTED'],
  subscription_plan_code: [
    'ENTERPRISE_LENDER_ANNUAL',
    'GROWTH_TIER',
    'STANDARD_MONTHLY',
    'STARTER_EXPLORER',
  ],
  deployment_model: ['SHARED', 'DEDICATED_DATABASE', 'DEDICATED_STACK'],
  onboarding_status: [
    'DRAFT',
    'SUBMITTED',
    'UNDER_REVIEW',
    'APPROVED',
    'COMPLETED',
    'CHANGES_REQUIRED',
    'REJECTED',
  ],
  suspension_reason_code: ['COMPLIANCE_REVIEW', 'SECURITY_INCIDENT', 'CONTRACT', 'ADMINISTRATIVE'],
  verification_status: [
    'UNVERIFIED',
    'PENDING',
    'VERIFIED',
    'FAILED',
    'EXPIRED',
    'REVIEW_REQUIRED',
  ],
  record_status: ['ACTIVE', 'INACTIVE', 'ARCHIVED'],
  constitution_type: [
    'PUBLIC_LIMITED',
    'PRIVATE_LIMITED',
    'BANKING_COMPANY',
    'COOPERATIVE_SOCIETY',
    'LLP',
    'PARTNERSHIP',
    'SOLE_PROPRIETORSHIP',
    'TRUST',
    'GOVERNMENT_ENTITY',
    'OTHER',
  ],
  company_class: ['PUBLIC', 'PRIVATE', 'ONE_PERSON_COMPANY'],
  company_subcategory: [
    'NON_GOVERNMENT',
    'UNION_GOVERNMENT',
    'STATE_GOVERNMENT',
    'SUBSIDIARY_OF_FOREIGN_COMPANY',
    'GUARANTEE_COMPANY',
  ],
  listed_status: ['UNLISTED', 'LISTED', 'NOT_APPLICABLE'],
  regulated_entity_type: [
    'NBFC',
    'COMMERCIAL_BANK',
    'SMALL_FINANCE_BANK',
    'HFC',
    'UCB',
    'STCB',
    'CCB',
    'RRB',
    'LOCAL_AREA_BANK',
    'OTHER_REGULATED_ENTITY',
  ],
  nbfc_layer: ['BASE', 'MIDDLE', 'UPPER', 'TOP'],
  dpdp_role: ['DATA_FIDUCIARY', 'DATA_PROCESSOR', 'BOTH'],
  registration_type: [
    'PAN',
    'CIN',
    'GSTIN',
    'RBI_COR',
    'LEI',
    'TAN',
    'LLPIN',
    'UDYAM',
    'FIU_IND',
    'CERSAI',
    'CKYCR',
    'SHOPS_ESTABLISHMENT',
    'PROFESSIONAL_TAX',
    'MONEY_LENDING_LICENCE',
    'OTHER',
  ],
  registration_status: [
    'ACTIVE',
    'PENDING',
    'SUSPENDED',
    'EXPIRED',
    'REVOKED',
    'SURRENDERED',
    'ARCHIVED',
  ],
  data_classification: ['PUBLIC', 'CONFIDENTIAL', 'RESTRICTED'],
  issuing_authority_code: [
    'MCA',
    'CBDT',
    'GSTN',
    'RBI',
    'LEIL',
    'STATE_GOVT',
    'CERSAI',
    'CKYCR',
    'OTHER',
  ],
  address_type: [
    'REGISTERED',
    'CORPORATE_OFFICE',
    'CORRESPONDENCE',
    'GST_PRINCIPAL_PLACE',
    'GST_ADDITIONAL_PLACE',
    'RECORDS_OFFICE',
    'WAREHOUSE',
    'OTHER',
  ],
  geocode_source: ['GOOGLE_MAPS', 'FIELD_CAPTURE', 'INDIA_POST', 'MANUAL'],
  contact_type: [
    'AUTHORISED_SIGNATORY',
    'COMPLIANCE',
    'NODAL_OFFICER',
    'GRIEVANCE_OFFICER',
    'DPO',
    'KYC_AML',
    'INFORMATION_SECURITY',
    'CUSTOMER_CARE',
    'FINANCE',
    'LEGAL',
    'COLLECTIONS_ESCALATION',
    'EMERGENCY',
    'GENERAL',
  ],
  contact_kind: ['NAMED_PERSON', 'ROLE_MAILBOX', 'SERVICE_DESK', 'TOLL_FREE'],
  preferred_channel: ['EMAIL', 'MOBILE', 'LANDLINE', 'PORTAL', 'POSTAL'],
  publication_basis: ['LEGAL_OBLIGATION', 'CONSENT', 'OFFICIAL_BUSINESS_CONTACT', 'NOT_PUBLIC'],
} as const;

export type EnumName = keyof typeof ENUMS;

const ACRONYMS = new Set([
  'NBFC',
  'HFC',
  'UCB',
  'STCB',
  'CCB',
  'RRB',
  'LLP',
  'LLPIN',
  'UAT',
  'DPO',
  'KYC',
  'AML',
  'RBI',
  'MCA',
  'CBDT',
  'GSTN',
  'LEI',
  'LEIL',
  'TAN',
  'PAN',
  'CIN',
  'GSTIN',
  'CERSAI',
  'CKYCR',
  'NIC',
]);

const LABEL_OVERRIDES: Record<string, string> = {
  RBI_COR: 'RBI CoR',
  KYC_AML: 'KYC / AML',
  FIU_IND: 'FIU-IND',
  NON_GOVERNMENT: 'Non-Government',
  ENTERPRISE_LENDER_ANNUAL: 'Enterprise Lender (Annual)',
  STANDARD_MONTHLY: 'Standard (Monthly)',
  SHOPS_ESTABLISHMENT: 'Shops & Establishment',
  STATE_GOVT: 'State Government',
  OFFICIAL_BUSINESS_CONTACT: 'Official Business Contact',
  TENANT_SUPERUSER: 'Tenant Superuser',
  UNDER_REVIEW: 'Under review',
  CHANGES_REQUIRED: 'Changes required',
};

export function enumLabel(k?: string | null): string {
  if (!k) return '—';
  const override = LABEL_OVERRIDES[k];
  if (override) return override;
  return k
    .split('_')
    .map((t, i) =>
      ACRONYMS.has(t)
        ? t
        : ['OF', 'AND'].includes(t) && i > 0
          ? t.toLowerCase()
          : t[0] + t.slice(1).toLowerCase(),
    )
    .join(' ');
}

export const TONES: Partial<Record<EnumName, Record<string, BadgeTone>>> = {
  tenant_status: {
    PENDING: 'warn',
    ACTIVE: 'ok',
    SUSPENDED: 'susp',
    BLOCKED: 'bad',
    CLOSING: 'warn',
    CLOSED: 'off',
    ARCHIVED: 'off',
  },
  environment_class: { PRODUCTION: 'ok', UAT: 'trial', SANDBOX: 'violet', TRAINING: 'off' },
  risk_tier: { LOW: 'ok', STANDARD: 'yel', HIGH: 'susp', RESTRICTED: 'bad' },
  onboarding_status: {
    DRAFT: 'off',
    SUBMITTED: 'trial',
    UNDER_REVIEW: 'warn',
    APPROVED: 'ok',
    COMPLETED: 'ok',
    CHANGES_REQUIRED: 'warn',
    REJECTED: 'bad',
  },
  suspension_reason_code: {
    COMPLIANCE_REVIEW: 'susp',
    SECURITY_INCIDENT: 'susp',
    CONTRACT: 'susp',
    ADMINISTRATIVE: 'susp',
  },
  verification_status: {
    UNVERIFIED: 'off',
    PENDING: 'warn',
    VERIFIED: 'ok',
    FAILED: 'bad',
    EXPIRED: 'bad',
    REVIEW_REQUIRED: 'susp',
  },
  record_status: { ACTIVE: 'ok', INACTIVE: 'off', ARCHIVED: 'off' },
  registration_status: {
    ACTIVE: 'ok',
    PENDING: 'warn',
    SUSPENDED: 'susp',
    EXPIRED: 'bad',
    REVOKED: 'bad',
    SURRENDERED: 'off',
    ARCHIVED: 'off',
  },
  data_classification: { PUBLIC: 'ok', CONFIDENTIAL: 'warn', RESTRICTED: 'bad' },
};

export const ENUM_STYLE: Partial<Record<EnumName, 'status' | 'chip' | 'tag' | 'plain'>> = {
  tenant_status: 'status',
  environment_class: 'status',
  risk_tier: 'status',
  onboarding_status: 'status',
  suspension_reason_code: 'status',
  verification_status: 'status',
  record_status: 'status',
  registration_status: 'status',
  data_classification: 'status',
  tenant_category: 'chip',
  subscription_plan_code: 'chip',
  deployment_model: 'tag',
  regulated_entity_type: 'chip',
  registration_type: 'chip',
  issuing_authority_code: 'tag',
  address_type: 'chip',
  contact_type: 'chip',
  contact_kind: 'tag',
  publication_basis: 'tag',
};

export const TONE_ICON: Record<BadgeTone, IconName | null> = {
  ok: 'circle-check',
  warn: 'clock',
  susp: 'triangle-alert',
  bad: 'circle-x',
  off: 'circle-dashed',
  trial: null,
  violet: null,
  brand: null,
  yel: null,
};

export const ENUM_ICONS: Partial<Record<EnumName, Record<string, IconName>>> = {
  tenant_status: {
    PENDING: 'clock',
    ACTIVE: 'circle-check',
    SUSPENDED: 'circle-pause',
    BLOCKED: 'ban',
    CLOSING: 'hourglass',
    CLOSED: 'archive',
    ARCHIVED: 'archive',
  },
  verification_status: {
    UNVERIFIED: 'circle-help',
    PENDING: 'clock',
    VERIFIED: 'badge-check',
    FAILED: 'circle-x',
    EXPIRED: 'calendar-x',
    REVIEW_REQUIRED: 'file-search',
  },
  data_classification: {
    PUBLIC: 'globe',
    CONFIDENTIAL: 'shield-alert',
    RESTRICTED: 'lock',
  },
  onboarding_status: {
    DRAFT: 'circle-dashed',
    SUBMITTED: 'clock',
    UNDER_REVIEW: 'file-search',
    APPROVED: 'circle-check',
    COMPLETED: 'circle-check',
    CHANGES_REQUIRED: 'triangle-alert',
    REJECTED: 'circle-x',
  },
  registration_status: {
    ACTIVE: 'circle-check',
    PENDING: 'clock',
    SUSPENDED: 'circle-pause',
    EXPIRED: 'calendar-x',
    REVOKED: 'ban',
    SURRENDERED: 'archive',
    ARCHIVED: 'archive',
  },
  record_status: {
    ACTIVE: 'circle-check',
    INACTIVE: 'circle-dashed',
    ARCHIVED: 'archive',
  },
  suspension_reason_code: {},
};

export type DialogState =
  | { kind: 'suspend'; initial?: Partial<{ reason: string; note: string; typed: string }> }
  | { kind: 'activate'; reactivate?: boolean }
  | {
      kind: 'verify';
      type: 'entity' | 'reg' | 'addr';
      id?: string;
      initial?: Partial<{
        method: string;
        result: 'VERIFIED' | 'FAILED' | 'REVIEW_REQUIRED';
        remarks: string;
      }>;
    }
  | {
      kind: 'reveal';
      id: string;
      label: string;
      initial?: { reason?: string; details?: string };
    }
  | { kind: 'password'; mode: 'change' | 'reset' }
  | { kind: 'decision'; decision: 'approve' | 'reject' }
  | { kind: 'remove'; id: string };

export type SlideState = {
  kind: 'reg' | 'addr' | 'contact';
  id?: string;
  preset?: ProfileRecord;
  presetErrors?: boolean;
};

export interface ProfileDataBundle {
  tenant?: Partial<TenantProfile>;
  legal?: Partial<LegalEntity>;
  registrations?: RegistrationRecord[];
  addresses?: AddressRecord[];
  contacts?: ContactRecord[];
  admin?: AdminAccount;
  declaration?: DeclarationRecord;
  activity?: ProfileActivity[];
}
