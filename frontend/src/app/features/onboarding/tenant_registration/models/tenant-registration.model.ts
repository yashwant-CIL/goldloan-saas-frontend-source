/**
 * Data contracts and models for Tenant Registration Form
 * - xxla_core.xxla_tenant (Core Tenant Information - 20 fields)
 * - xxla_core.xxla_tenant_legal_entity (Legal Entity Details - 17 fields)
 * - xxla_core.xxla_tenant_registration (Statutory Registrations & Licences - 10 fields)
 * - xxla_core.xxla_tenant_address (Physical & Registered Addresses - 21 fields)
 * - xxla_core.xxla_tenant_contact (Key Contacts & Nodal Officers - 19 fields)
 */

export interface TenantCore {
  display_name: string;
  short_name?: string;
  tenant_category: string;
  deployment_model: string;
  environment_class: string;
  default_country_code: string;
  default_currency_code: string;
  default_language_tag: string;
  default_timezone: string;
  data_residency_country_code: string;
  subscription_plan_code?: string;
  risk_tier?: string;
  contract_reference?: string | null;
  external_reference?: string | null;
  target_go_live_date?: string | null;
}

export interface TenantLegalEntity {
  legal_entity_code: string;
  legal_name: string;
  trade_name?: string | null;
  former_legal_name?: string | null;
  constitution_type: string;
  company_class?: string | null;
  company_subcategory?: string | null;
  incorporation_date: string;
  business_commencement_date?: string | null;
  incorporation_country_code: string;
  incorporation_state_ut_code: string;
  regulated_entity_type: string;
  rbi_regulated_flag: boolean;
  nbfc_layer?: string | null;
  deposit_taking_flag?: boolean | null;
  listed_status?: string;
  nic_code?: string | null;
  business_description?: string | null;
  website_url?: string | null;
  brand_logo_object_key?: string | File | null;
  dpdp_role: string;
  significant_data_fiduciary_flag: boolean;
  dpo_required_flag: boolean;
  privacy_notice_url?: string | null;
  privacy_notice_version?: string | null;
  privacy_notice_effective_date?: string | null;
  is_primary: boolean;
  // verification_status?: string;
  valid_from?: string | null;
  valid_to?: string | null;
  // record_status?: string;
}

export interface TenantRegistrationItem {
  legal_entity_id?: string | number | null;
  registration_type: string;
  registration_label?: string;
  data_classification: string;
  registration_number_public: string;
  registration_number_vault_token?: string;
  registration_number_hmac?: string;
  canonicalisation_version: number;
  issuing_authority_code?: string;
  issuing_authority_name?: string;
  jurisdiction_country_code: string;
  jurisdiction_state_ut_code?: string | null;
  licence_category?: string | null;
  registration_date?: string;
  effective_from?: string;
  effective_to?: string | null;
  renewal_required_flag: boolean;
  renewal_due_date?: string | null;
  is_primary: boolean;
  registration_attribute_value?: string;
  registration_attributes: Record<string, unknown>;
}

export interface TenantAddressItem {
  address_type: string;
  address_label?: string;
  care_of_name?: string | null;
  unit_flat_office_no?: string;
  floor?: string;
  building_premise_name?: string;
  plot_house_number?: string;
  street_road?: string;
  locality_area?: string;
  landmark?: string;
  village_town_city: string;
  subdistrict_tehsil_taluka?: string;
  district: string;
  post_office_name?: string;
  state_ut_code: string;
  pin_code: string;
  country_code: string;
  digipin?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  geocode_source?: string | null;
  geocode_accuracy_metres?: number | null;
  is_primary: boolean;
  operational_flag: boolean;
}

export interface TenantContactItem {
  contact_type: string;
  contact_kind: string;
  contact_display_name: string;
  person_name_public?: string;
  employee_reference_id?: string | null;
  designation?: string;
  department?: string;
  data_classification: string;
  email_public: string;
  mobile_public_e164?: string | null;
  landline_country_code?: string;
  landline_std_code?: string;
  landline_number?: string;
  extension_number?: string;
  toll_free_number?: string;
  preferred_channel: string;
  preferred_language_tag?: string;
  availability_text?: string;
  is_primary?: boolean;
  public_display_flag: boolean;
  publication_basis?: string;
}

export interface TenantSuperUserCredentials {
  username?: string;
  full_name?: string;
  mobile?: string | null;
  email: string;
  password?: string;
  confirm_password?: string;
  role: string;
}

export interface TenantRegistrationFormPayload {
  tenant: TenantCore;
  legalEntity: TenantLegalEntity;
  registrations: TenantRegistrationItem[];
  addresses: TenantAddressItem[];
  contacts: TenantContactItem[];
  credentials?: TenantSuperUserCredentials;
  statutory_declaration?: boolean;
  declaration_text?: string;
}

export interface FinalTenantRegistrationPayload {
  display_name: string;
  short_name?: string;
  tenant_category: string;
  deployment_model: string;
  environment_class: string;
  default_country_code: string;
  default_currency_code: string;
  default_language_tag: string;
  default_timezone: string;
  data_residency_country_code: string;
  subscription_plan_code?: string;
  risk_tier?: string;
  contract_reference?: string | null;
  external_reference?: string | null;
  target_go_live_date?: string | null;
  legal_entities: TenantLegalEntity[];
  registrations: TenantRegistrationItem[];
  addresses: TenantAddressItem[];
  contacts: TenantContactItem[];
  username: string;
  full_name: string;
  mobile?: string | null;
  email: string;
  password: string;
  statutory_declaration: boolean;
  declaration_text: string;
}

export interface RegistrationStepMeta {
  id: number;
  key: 'profile' | 'legal' | 'registrations' | 'addresses' | 'contacts' | 'credentials' | 'review';
  label: string;
  shortDescription: string;
  badge?: string;
}

export interface TenantRegistrationResponseDto {
  tenant_id?: string | number;
  tenant_code?: string;
  display_name?: string;
  status?: string;
  onboarding_status?: string;
  created_at?: string;
  message?: string;
  [key: string]: unknown;
}
