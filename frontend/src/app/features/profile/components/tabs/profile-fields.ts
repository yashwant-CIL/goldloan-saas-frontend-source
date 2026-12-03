import type { FieldSpec } from '../../models/profile.models';

export const IDENTITY_FIELDS: readonly FieldSpec[] = [
  {
    key: 'tenant_code',
    label: 'Tenant code',
    kind: 'mono',
    copy: true,
    readonly: true,
    hint: 'Assigned at creation and never changes.',
  },
  { key: 'display_name', label: 'Display name', kind: 'text', required: true, maxLength: 120 },
  { key: 'short_name', label: 'Short name', kind: 'text', required: true, maxLength: 40 },
  {
    key: 'tenant_category',
    label: 'Tenant category',
    kind: 'enum',
    enumName: 'tenant_category',
    required: true,
  },
  {
    key: 'contract_reference',
    label: 'Contract reference',
    kind: 'mono',
    copy: true,
    pattern: /^[A-Z]{2,5}-\d{4}-\d{4}$/,
    patternMsg: 'Use the format MSA-2025-0187.',
    placeholder: 'MSA-2025-0187',
  },
  {
    key: 'external_reference',
    label: 'External reference',
    kind: 'mono',
    copy: true,
    placeholder: 'CRM or ERP id',
  },
];

export const DEPLOYMENT_FIELDS: readonly FieldSpec[] = [
  {
    key: 'deployment_model',
    label: 'Deployment model',
    kind: 'enum',
    enumName: 'deployment_model',
    readonly: 'Changing the model needs a migration.',
    hint: 'Changing the model needs a migration. Raise a platform request.',
  },
  {
    key: 'environment_class',
    label: 'Environment',
    kind: 'enum',
    enumName: 'environment_class',
    required: true,
  },
  {
    key: 'subscription_plan_code',
    label: 'Subscription plan',
    kind: 'enum',
    enumName: 'subscription_plan_code',
    readonly: 'Use Change plan.',
    hint: 'Use Change plan in the more menu so billing is updated.',
  },
  { key: 'risk_tier', label: 'Risk tier', kind: 'enum', enumName: 'risk_tier', required: true },
];

export const REGIONAL_FIELDS: readonly FieldSpec[] = [
  { key: 'default_country_code', label: 'Default country', kind: 'country', required: true },
  { key: 'default_currency_code', label: 'Default currency', kind: 'currency', required: true },
  { key: 'default_language_tag', label: 'Default language', kind: 'language', required: true },
  { key: 'default_timezone', label: 'Default timezone', kind: 'timezone', required: true },
  {
    key: 'data_residency_country_code',
    label: 'Data residency',
    kind: 'country',
    required: true,
    shield: true,
    hint: 'Where tenant data is stored. Changing it triggers a data move.',
  },
];

export const LIFECYCLE_FIELDS: readonly FieldSpec[] = [
  {
    key: 'onboarding_status',
    label: 'Onboarding status',
    kind: 'enum',
    enumName: 'onboarding_status',
    readonly: 'Changed by approval actions.',
    hint: 'Changed through Approve and Reject.',
  },
  {
    key: 'tenant_status',
    label: 'Tenant status',
    kind: 'enum',
    enumName: 'tenant_status',
    readonly: 'Changed by lifecycle actions.',
    hint: 'Changed through Suspend and Activate.',
  },
  { key: 'target_go_live_date', label: 'Target go-live date', kind: 'date', required: true },
  {
    key: 'go_live_at',
    label: 'Actual go-live date',
    kind: 'datetime',
    readonly: 'Set when the tenant goes live.',
    emptyText: 'Not live yet',
    customKind: 'go_live_at',
  },
  {
    key: 'suspended_at',
    label: 'Suspended at',
    kind: 'datetime',
    conditional: true,
    readonly: true,
    showIf: (r) => r['tenant_status'] === 'SUSPENDED',
  },
  {
    key: 'suspension_reason_code',
    label: 'Suspension reason',
    kind: 'enum',
    enumName: 'suspension_reason_code',
    conditional: true,
    readonly: true,
    showIf: (r) => r['tenant_status'] === 'SUSPENDED',
  },
];

export const AUDIT_FIELDS: readonly FieldSpec[] = [
  { key: 'created_by_service', label: 'Created by service', kind: 'mono' },
  { key: 'created_by_user_id', label: 'Created by user', kind: 'user' },
  { key: 'created_at', label: 'Created at', kind: 'datetime' },
  { key: 'updated_by_user_id', label: 'Updated by user', kind: 'user' },
  { key: 'updated_at', label: 'Updated at', kind: 'datetime' },
];

export const CONSTITUTION_FIELDS: readonly FieldSpec[] = [
  { key: 'legal_name', label: 'Legal name', kind: 'text', required: true, maxLength: 150 },
  { key: 'trade_name', label: 'Trade name', kind: 'text' },
  { key: 'former_legal_name', label: 'Former legal name', kind: 'text', conditional: true },
  {
    key: 'constitution_type',
    label: 'Constitution type',
    kind: 'enum',
    enumName: 'constitution_type',
    required: true,
  },
  { key: 'company_class', label: 'Company class', kind: 'enum', enumName: 'company_class' },
  {
    key: 'company_subcategory',
    label: 'Company subcategory',
    kind: 'enum',
    enumName: 'company_subcategory',
  },
  { key: 'incorporation_date', label: 'Incorporation date', kind: 'date', required: true },
  { key: 'business_commencement_date', label: 'Business commencement date', kind: 'date' },
  {
    key: 'incorporation_country_code',
    label: 'Incorporation country',
    kind: 'country',
    required: true,
  },
  {
    key: 'incorporation_state_ut_code',
    label: 'Incorporation state / UT',
    kind: 'state',
    showIf: (r) => !r['incorporation_country_code'] || r['incorporation_country_code'] === 'IN',
  },
  { key: 'listed_status', label: 'Listed status', kind: 'enum', enumName: 'listed_status' },
];

export const REGULATORY_FIELDS: readonly FieldSpec[] = [
  {
    key: 'regulated_entity_type',
    label: 'Regulated entity type',
    kind: 'enum',
    enumName: 'regulated_entity_type',
    required: true,
    full: true,
    customKind: 'regulated_entity_type',
  },
  { key: 'rbi_regulated_flag', label: 'RBI regulated', kind: 'bool' },
  {
    key: 'nbfc_layer',
    label: 'NBFC layer',
    kind: 'enum',
    enumName: 'nbfc_layer',
    conditional: true,
    showIf: (r) => r['regulated_entity_type'] === 'NBFC',
    hint: 'Scale-Based Regulation layer assigned by RBI.',
  },
  { key: 'deposit_taking_flag', label: 'Deposit taking', kind: 'bool' },
  {
    key: 'nic_code',
    label: 'NIC code',
    kind: 'mono',
    pattern: /^\d{5}$/,
    patternMsg: 'NIC codes have 5 digits, for example 64920.',
    hint: 'National Industrial Classification 2008',
    customKind: 'nic_code',
  },
];

export const BUSINESS_FIELDS: readonly FieldSpec[] = [
  {
    key: 'business_description',
    label: 'Business description',
    kind: 'longtext',
    full: true,
    maxLength: 500,
  },
  { key: 'website_url', label: 'Website URL', kind: 'url', placeholder: 'https://www.example.in' },
  {
    key: 'brand_logo_object_key',
    label: 'Brand logo',
    kind: 'text',
    full: true,
    readonly: 'Use Replace.',
    hint: 'Use Replace to upload a new file.',
    customKind: 'brand_logo',
  },
];

export const DPDP_FIELDS: readonly FieldSpec[] = [
  { key: 'dpdp_role', label: 'DPDP role', kind: 'enum', enumName: 'dpdp_role', required: true },
  { key: 'significant_data_fiduciary_flag', label: 'Significant data fiduciary', kind: 'bool' },
  { key: 'dpo_required_flag', label: 'DPO required', kind: 'bool' },
  {
    key: 'privacy_notice_url',
    label: 'Privacy notice URL',
    kind: 'url',
    placeholder: 'https://www.example.in/privacy',
  },
  { key: 'privacy_notice_version', label: 'Privacy notice version', kind: 'text', placeholder: 'v3.2' },
  { key: 'privacy_notice_effective_date', label: 'Privacy notice effective date', kind: 'date' },
];

export const VALIDITY_FIELDS: readonly FieldSpec[] = [
  { key: 'valid_from', label: 'Valid from', kind: 'date', required: true },
  {
    key: 'valid_to',
    label: 'Valid to',
    kind: 'date',
    emptyText: 'Indefinite',
    hint: 'Leave empty for an indefinite record.',
    validate: (v, r) =>
      r['valid_from'] && typeof v === 'string' && v < String(r['valid_from'])
        ? 'Valid to must be on or after Valid from.'
        : undefined,
  },
];
