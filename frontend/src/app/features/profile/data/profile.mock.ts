import type {
  AddressRecord,
  AdminAccount,
  ContactRecord,
  DeclarationRecord,
  LegalEntity,
  ProfileActivity,
  RegistrationRecord,
  TenantProfile,
} from '../models/profile.models';

export const NOW = new Date('2026-03-10T12:28:00+05:30');
export const TODAY_ISO = '2026-03-10';
const DAY_MS = 86400000;
const IST = 'Asia/Kolkata';

export const parseD = (d: string): Date =>
  new Date(d.length === 10 ? `${d}T00:00:00+05:30` : d);

export function fmtDate(d?: string | null): string {
  if (!d) return '—';
  return parseD(d).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: IST,
  });
}

export function fmtDateTime(d?: string | null): string {
  if (!d) return '—';
  const t = parseD(d);
  const time = t
    .toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: IST,
    })
    .toUpperCase();
  return `${fmtDate(d)}, ${time} IST`;
}

export function daysUntil(d: string): number {
  const a = Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
  const b = Date.UTC(
    +TODAY_ISO.slice(0, 4),
    +TODAY_ISO.slice(5, 7) - 1,
    +TODAY_ISO.slice(8, 10),
  );
  return Math.round((a - b) / DAY_MS);
}

export const COUNTRIES: Record<string, string> = {
  IN: 'India',
  US: 'United States',
  GB: 'United Kingdom',
  SG: 'Singapore',
  AE: 'United Arab Emirates',
};

export const STATES: Record<string, string> = {
  AN: 'Andaman and Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CG: 'Chhattisgarh',
  DN: 'Dadra and Nagar Haveli and Daman and Diu',
  DL: 'Delhi',
  GA: 'Goa',
  GJ: 'Gujarat',
  HR: 'Haryana',
  HP: 'Himachal Pradesh',
  JK: 'Jammu and Kashmir',
  JH: 'Jharkhand',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LD: 'Lakshadweep',
  MP: 'Madhya Pradesh',
  MH: 'Maharashtra',
  MN: 'Manipur',
  ML: 'Meghalaya',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OD: 'Odisha',
  PY: 'Puducherry',
  PB: 'Punjab',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TN: 'Tamil Nadu',
  TG: 'Telangana',
  TR: 'Tripura',
  UP: 'Uttar Pradesh',
  UK: 'Uttarakhand',
  WB: 'West Bengal',
};

export const LANGS: Record<string, string> = {
  'en-IN': 'English (India)',
  'hi-IN': 'Hindi (India)',
  'mr-IN': 'Marathi (India)',
  'ta-IN': 'Tamil (India)',
  'gu-IN': 'Gujarati (India)',
};

export const TIMEZONES: Record<string, string> = {
  'Asia/Kolkata': 'UTC+05:30',
  'Asia/Dubai': 'UTC+04:00',
  'Asia/Singapore': 'UTC+08:00',
  'Europe/London': 'UTC+00:00',
  'America/New_York': 'UTC−05:00',
};

export const CURRENCIES: Record<string, string> = {
  INR: '₹',
  USD: '$',
  GBP: '£',
  SGD: 'S$',
  AED: 'د.إ',
};

export const ONBOARDING_STEPS = [
  'DRAFT',
  'SUBMITTED',
  'UNDER_REVIEW',
  'APPROVED',
  'COMPLETED',
] as const;

export const STEP_INDEX: Record<string, number> = {
  DRAFT: 0,
  SUBMITTED: 1,
  UNDER_REVIEW: 2,
  APPROVED: 3,
  COMPLETED: 4,
  CHANGES_REQUIRED: 2,
  REJECTED: 2,
};

export const PROGRESS: Record<string, number> = {
  DRAFT: 20,
  SUBMITTED: 40,
  UNDER_REVIEW: 60,
  APPROVED: 80,
  COMPLETED: 100,
  CHANGES_REQUIRED: 50,
  REJECTED: 60,
};

export const USERS: Record<string, { name: string; hue: number }> = {
  usr_8f21c0: { name: 'Priya Nair', hue: 330 },
  usr_3b7d9a: { name: 'Anita Rao', hue: 230 },
  usr_5c10e4: { name: 'Vikram Desai', hue: 160 },
};

export const TENANT_MOCK: TenantProfile = {
  tenant_code: 'TNT001',
  display_name: 'Acme Finance Private Limited',
  short_name: 'Acme Finance',
  tenant_category: 'GOLD_LOAN_LENDER',
  contract_reference: 'MSA-2025-0187',
  external_reference: 'CRM-AF-30921',
  deployment_model: 'DEDICATED_DATABASE',
  environment_class: 'PRODUCTION',
  subscription_plan_code: 'ENTERPRISE_LENDER_ANNUAL',
  risk_tier: 'STANDARD',
  default_country_code: 'IN',
  default_currency_code: 'INR',
  default_language_tag: 'en-IN',
  default_timezone: 'Asia/Kolkata',
  data_residency_country_code: 'IN',
  onboarding_status: 'COMPLETED',
  tenant_status: 'ACTIVE',
  target_go_live_date: '2026-01-15',
  go_live_at: '2026-01-20T09:30:00+05:30',
  suspended_at: null,
  suspension_reason_code: null,
  created_by_service: 'tms-onboarding-service',
  created_by_user_id: 'usr_8f21c0',
  created_at: '2025-11-04T10:42:00+05:30',
  updated_by_user_id: 'usr_3b7d9a',
  updated_at: '2026-03-08T15:12:00+05:30',
  brand_logo_object_key: 'tenants/TNT001/brand/logo-v3.svg',
};

export const ONBOARDING_LOG: Record<string, string> = {
  DRAFT: '2025-11-04',
  SUBMITTED: '2025-11-06',
  UNDER_REVIEW: '2025-11-07',
  APPROVED: '2025-11-21',
  COMPLETED: '2026-01-20',
};

export const LEGAL_MOCK: LegalEntity = {
  legal_name: 'Acme Finance Private Limited',
  trade_name: 'Acme Finance',
  legal_entity_code: 'LE-ACME-01',
  is_primary: true,
  record_status: 'ACTIVE',
  verification_status: 'VERIFIED',
  former_legal_name: 'Acme Gold Credit Private Limited',
  constitution_type: 'PRIVATE_LIMITED',
  company_class: 'PRIVATE',
  company_subcategory: 'NON_GOVERNMENT',
  incorporation_date: '2018-08-14',
  business_commencement_date: '2018-10-01',
  incorporation_country_code: 'IN',
  incorporation_state_ut_code: 'MH',
  listed_status: 'UNLISTED',
  regulated_entity_type: 'NBFC',
  rbi_regulated_flag: true,
  nbfc_layer: 'MIDDLE',
  deposit_taking_flag: false,
  nic_code: '64920',
  business_description:
    'Acme Finance is a Mumbai-headquartered, RBI-registered non-deposit-taking NBFC that provides gold loans, loan-against-property and small-business credit through 412 branches across Maharashtra, Gujarat, Karnataka and Tamil Nadu.',
  website_url: 'https://www.acmefinance.in',
  brand_logo_object_key: 'tenants/TNT001/brand/logo-v3.svg',
  dpdp_role: 'DATA_FIDUCIARY',
  significant_data_fiduciary_flag: true,
  dpo_required_flag: true,
  privacy_notice_url: 'https://www.acmefinance.in/privacy',
  privacy_notice_version: 'v3.2',
  privacy_notice_effective_date: '2025-10-01',
  valid_from: '2025-11-04',
  valid_to: null,
};

export const REGS_MOCK: RegistrationRecord[] = [
  {
    id: 'reg_cin',
    registration_type: 'CIN',
    registration_label: 'Corporate Identification Number',
    is_primary: true,
    registration_status: 'ACTIVE',
    verification_status: 'UNVERIFIED',
    data_classification: 'PUBLIC',
    registration_number_public: 'U65929MH2018PTC123456',
    registration_number_masked: 'U659*********456',
    issuing_authority_code: 'MCA',
    issuing_authority_name: 'Ministry of Corporate Affairs',
    jurisdiction_country_code: 'IN',
    jurisdiction_state_ut_code: 'MH',
    licence_category: null,
    registration_date: '2018-08-14',
    effective_from: '2018-08-14',
    effective_to: null,
    renewal_required_flag: false,
    renewal_due_date: null,
    registration_attributes: {
      'RoC Office': 'RoC Mumbai',
      'MCA21 Company Status': 'Active',
      'Authorised Capital': '₹25,00,00,000',
    },
  },
  {
    id: 'reg_pan',
    registration_type: 'PAN',
    registration_label: 'Permanent Account Number',
    is_primary: false,
    registration_status: 'ACTIVE',
    verification_status: 'VERIFIED',
    data_classification: 'RESTRICTED',
    registration_number_masked: 'AABC****1F',
    registration_number_revealed: 'AABCA7391F',
    issuing_authority_code: 'CBDT',
    issuing_authority_name: 'Central Board of Direct Taxes',
    jurisdiction_country_code: 'IN',
    jurisdiction_state_ut_code: null,
    licence_category: null,
    registration_date: '2018-08-20',
    effective_from: '2018-08-20',
    effective_to: null,
    renewal_required_flag: false,
    renewal_due_date: null,
    registration_attributes: {
      'PAN Category': 'Company (C)',
      'Name on PAN': 'ACME FINANCE PRIVATE LIMITED',
    },
  },
  {
    id: 'reg_gstin',
    registration_type: 'GSTIN',
    registration_label: 'GST Identification Number (Maharashtra)',
    is_primary: false,
    registration_status: 'ACTIVE',
    verification_status: 'VERIFIED',
    data_classification: 'CONFIDENTIAL',
    registration_number_masked: '27AA********1Z5',
    registration_number_revealed: '27AABCA7391F1Z5',
    issuing_authority_code: 'GSTN',
    issuing_authority_name: 'Goods and Services Tax Network',
    jurisdiction_country_code: 'IN',
    jurisdiction_state_ut_code: 'MH',
    licence_category: null,
    registration_date: '2018-10-05',
    effective_from: '2018-10-05',
    effective_to: null,
    renewal_required_flag: false,
    renewal_due_date: null,
    registration_attributes: {
      'Taxpayer Type': 'Regular',
      'Constitution of Business': 'Private Limited Company',
    },
  },
  {
    id: 'reg_rbi',
    registration_type: 'RBI_COR',
    registration_label: 'RBI Certificate of Registration',
    is_primary: false,
    registration_status: 'ACTIVE',
    verification_status: 'VERIFIED',
    data_classification: 'PUBLIC',
    registration_number_public: 'N-13.02183',
    registration_number_masked: 'N-13.*****',
    issuing_authority_code: 'RBI',
    issuing_authority_name: 'Reserve Bank of India',
    jurisdiction_country_code: 'IN',
    jurisdiction_state_ut_code: 'MH',
    licence_category: 'NBFC-ICC',
    registration_date: '2019-03-12',
    effective_from: '2019-03-12',
    effective_to: null,
    renewal_required_flag: false,
    renewal_due_date: null,
    registration_attributes: {
      'RBI Regional Office': 'Mumbai',
      'Scale Based Regulation': 'Middle Layer',
      'Principal Business': 'Gold loan',
    },
  },
  {
    id: 'reg_lei',
    registration_type: 'LEI',
    registration_label: 'Legal Entity Identifier',
    is_primary: false,
    registration_status: 'ACTIVE',
    verification_status: 'VERIFIED',
    data_classification: 'PUBLIC',
    registration_number_public: '335800X2K9QW7MTNA531',
    registration_number_masked: '3358************531',
    issuing_authority_code: 'LEIL',
    issuing_authority_name: 'Legal Entity Identifier India Limited',
    jurisdiction_country_code: 'IN',
    jurisdiction_state_ut_code: null,
    licence_category: null,
    registration_date: '2021-04-09',
    effective_from: '2025-04-10',
    effective_to: '2026-04-09',
    renewal_required_flag: true,
    renewal_due_date: '2026-04-09',
    registration_attributes: {
      LOU: 'LEIL (3358)',
      'Registration Status (GLEIF)': 'Issued',
    },
  },
];

export const ADDRS_MOCK: AddressRecord[] = [
  {
    id: 'adr_reg',
    address_type: 'REGISTERED',
    address_label: 'Registered Office',
    is_primary: true,
    operational_flag: true,
    verification_status: 'VERIFIED',
    unit_flat_office_no: 'Office 502',
    floor: '5th Floor',
    building_premise_name: 'Trade Tower',
    plot_house_number: 'Plot 21',
    street_road: 'Link Road',
    locality_area: 'Andheri West',
    landmark: 'Near Metro Station',
    village_town_city: 'Mumbai',
    subdistrict_tehsil_taluka: 'Andheri',
    district: 'Mumbai Suburban',
    pin_code: '400053',
    state_ut_code: 'MH',
    country_code: 'IN',
    care_of_name: null,
    post_office_name: 'Andheri West S.O.',
    digipin: '4P3-JK8-52C7',
    latitude: 19.1197,
    longitude: 72.8468,
    geocode_source: 'GOOGLE_MAPS',
    geocode_accuracy_metres: 12,
    address_proof_document_id: 'doc_9f3a21',
  },
  {
    id: 'adr_pune',
    address_type: 'CORPORATE_OFFICE',
    address_label: 'Corporate Office',
    is_primary: false,
    operational_flag: true,
    verification_status: 'PENDING',
    unit_flat_office_no: 'Unit 1204',
    floor: '12th Floor',
    building_premise_name: 'Panchshil Business Park',
    plot_house_number: 'Survey No. 87',
    street_road: 'Baner Road',
    locality_area: 'Baner',
    landmark: 'Opposite Balewadi Stadium',
    village_town_city: 'Pune',
    subdistrict_tehsil_taluka: 'Haveli',
    district: 'Pune',
    pin_code: '411045',
    state_ut_code: 'MH',
    country_code: 'IN',
    care_of_name: 'C/o Acme Facilities Team',
    post_office_name: 'Baner S.O.',
    digipin: null,
    latitude: 18.5679,
    longitude: 73.7797,
    geocode_source: 'FIELD_CAPTURE',
    geocode_accuracy_metres: 25,
    address_proof_document_id: null,
  },
];

export const CONTACTS_MOCK: ContactRecord[] = [
  {
    id: 'ct_rajesh',
    contact_display_name: 'Mr. Rajesh Sharma',
    contact_type: 'NODAL_OFFICER',
    contact_kind: 'NAMED_PERSON',
    is_primary: true,
    data_classification: 'CONFIDENTIAL',
    person_name_public: null,
    person_name_masked: 'R***** S*****',
    person_name_revealed: 'Rajesh Sharma',
    employee_reference_id: 'EMP-10482',
    designation: 'Chief Compliance Officer',
    department: 'Compliance and Risk',
    email_public: null,
    email_masked: 'r*****.s*****@acmefinance.in',
    email_revealed: 'rajesh.sharma@acmefinance.in',
    mobile_public_e164: null,
    mobile_masked: '+91 ****3210',
    mobile_revealed: '+919820013210',
    landline_country_code: '+91',
    landline_std_code: '022',
    landline_number: '4567 8900',
    extension_number: '301',
    toll_free_number: null,
    preferred_channel: 'EMAIL',
    preferred_language_tag: 'en-IN',
    availability_text: 'Mon–Fri 9AM–6PM IST',
    public_display_flag: false,
    publication_basis: 'NOT_PUBLIC',
  },
  {
    id: 'ct_meera',
    contact_display_name: 'Ms. Meera Iyer',
    contact_type: 'GRIEVANCE_OFFICER',
    contact_kind: 'NAMED_PERSON',
    is_primary: false,
    data_classification: 'PUBLIC',
    person_name_public: 'Meera Iyer',
    person_name_masked: null,
    employee_reference_id: 'EMP-10917',
    designation: 'Head, Customer Grievance Redressal',
    department: 'Customer Experience',
    email_public: 'meera.iyer@acmefinance.in',
    email_masked: null,
    mobile_public_e164: '+919820055012',
    mobile_masked: null,
    landline_country_code: '+91',
    landline_std_code: '022',
    landline_number: '4567 8920',
    extension_number: '112',
    toll_free_number: null,
    preferred_channel: 'MOBILE',
    preferred_language_tag: 'en-IN',
    availability_text: 'Mon–Sat 10AM–6PM IST',
    public_display_flag: true,
    publication_basis: 'LEGAL_OBLIGATION',
  },
  {
    id: 'ct_care',
    contact_display_name: 'Acme Customer Care',
    contact_type: 'CUSTOMER_CARE',
    contact_kind: 'SERVICE_DESK',
    is_primary: false,
    data_classification: 'PUBLIC',
    person_name_public: null,
    person_name_masked: null,
    employee_reference_id: null,
    designation: null,
    department: null,
    email_public: 'care@acmefinance.in',
    email_masked: null,
    mobile_public_e164: null,
    mobile_masked: null,
    landline_country_code: null,
    landline_std_code: null,
    landline_number: null,
    extension_number: null,
    toll_free_number: '1800 267 4455',
    preferred_channel: 'LANDLINE',
    preferred_language_tag: 'hi-IN',
    availability_text: '24x7, all days',
    public_display_flag: true,
    publication_basis: 'OFFICIAL_BUSINESS_CONTACT',
  },
  {
    id: 'ct_dpo',
    contact_display_name: 'Data Protection Officer (DPO mailbox)',
    contact_type: 'DPO',
    contact_kind: 'ROLE_MAILBOX',
    is_primary: false,
    data_classification: 'PUBLIC',
    person_name_public: null,
    person_name_masked: null,
    employee_reference_id: null,
    designation: null,
    department: 'Legal and Privacy',
    email_public: 'dpo@acmefinance.in',
    email_masked: null,
    mobile_public_e164: null,
    mobile_masked: null,
    landline_country_code: null,
    landline_std_code: null,
    landline_number: null,
    extension_number: null,
    toll_free_number: null,
    preferred_channel: 'EMAIL',
    preferred_language_tag: 'en-IN',
    availability_text: 'Responses within 72 hours',
    public_display_flag: true,
    publication_basis: 'LEGAL_OBLIGATION',
  },
];

export const ADMIN_MOCK: AdminAccount = {
  email_masked: 'a***@acmefinance.in',
  email_revealed: 'admin@acmefinance.in',
  role: 'TENANT_SUPERUSER',
  password_set: true,
};

export const DECLARATION_MOCK: DeclarationRecord = {
  statutory_declaration: true,
  declaration_text: [
    'I, the undersigned authorised signatory of Acme Finance Private Limited, hereby declare that the information furnished in this tenant registration, including the legal, regulatory, address and contact details, is true, complete and correct to the best of my knowledge and belief, and that no material fact has been concealed.',
    'I confirm that the company holds a valid Certificate of Registration issued by the Reserve Bank of India under Section 45-IA of the RBI Act, 1934, and shall inform the platform operator without delay of any suspension, cancellation, or material change in its regulatory status.',
    'I acknowledge that the company acts as a Data Fiduciary under the Digital Personal Data Protection Act, 2023, that it has published a privacy notice, and that it will process personal data of its borrowers on the platform only for lawful purposes and in line with the Act and the Rules framed under it.',
    'I further undertake that all persons nominated as contacts and nodal officers have consented to the use of their details for regulatory and operational communication, and that this declaration may be relied upon by the platform operator and by any regulator or auditor.',
  ].join('\n\n'),
};

export const ACTIVITY_MOCK: ProfileActivity[] = (
  [
    { id: 'a1', text: 'Registered address verified', actor: 'Vikram Desai', at: '2026-03-08T15:12:00+05:30', kind: 'verify' },
    { id: 'a2', text: 'Privacy notice updated to v3.2', actor: 'Anita Rao', at: '2026-03-02T11:40:00+05:30', kind: 'edit' },
    { id: 'a3', text: 'Plan set to Enterprise Lender (Annual)', actor: 'Anita Rao', at: '2026-01-18T17:05:00+05:30', kind: 'plan' },
    { id: 'a4', text: 'Tenant went live in production', actor: 'tms-provisioning', at: '2026-01-20T09:30:00+05:30', kind: 'live' },
    { id: 'a5', text: 'Onboarding approved', actor: 'Anita Rao', at: '2025-11-21T14:20:00+05:30', kind: 'approve' },
  ] satisfies ProfileActivity[]
).sort((a, b) => +parseD(b.at) - +parseD(a.at));

export function maskText(v: string): string {
  if (v.length <= 6) return (v[0] ?? '') + '*'.repeat(Math.max(0, v.length - 1));
  return v.slice(0, 4) + '*'.repeat(v.length - 7) + v.slice(-3);
}

export function formatLandline(c: ContactRecord): string | null {
  if (!c.landline_number) return null;
  const base = [c.landline_country_code, c.landline_std_code, c.landline_number]
    .filter(Boolean)
    .join(' ');
  return c.extension_number ? `${base} ext ${c.extension_number}` : base;
}

export function addressLines(a: AddressRecord): string[] {
  const join = (parts: (string | null | undefined)[], sep = ', ') =>
    parts.filter(Boolean).join(sep);
  const l1 = join([a.unit_flat_office_no, a.floor, a.building_premise_name]);
  const l2 = join([a.plot_house_number, a.street_road]);
  const l3 = join([a.locality_area, a.landmark]);
  const city = join([a.village_town_city, a.subdistrict_tehsil_taluka, a.district]);
  const l4 = a.pin_code ? `${city} - ${a.pin_code}` : city;
  const l5 = join([STATES[a.state_ut_code] ?? a.state_ut_code, COUNTRIES[a.country_code] ?? a.country_code]);
  return [l1, l2, l3, l4, l5].filter(Boolean);
}

export function initials(n: string): string {
  return n
    .replace(/^(Mr|Ms|Mrs|Dr)\.?\s+/i, '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export function userName(id?: string | null): string {
  return id ? (USERS[id]?.name ?? id) : '—';
}

export function renewalState(
  reg: RegistrationRecord,
): { tone: 'warn' | 'bad' | 'neutral'; text: string; days: number } | null {
  if (!reg.renewal_due_date) return null;
  const d = daysUntil(reg.renewal_due_date);
  if (d < 0) return { tone: 'bad', text: `Overdue by ${-d} day${d === -1 ? '' : 's'}`, days: d };
  if (d === 0) return { tone: 'warn', text: 'Due today', days: d };
  if (d <= 60) return { tone: 'warn', text: `Due in ${d} days`, days: d };
  return { tone: 'neutral', text: `Due in ${Math.round(d / 30)} months`, days: d };
}

export function needsAttention(r: RegistrationRecord): boolean {
  const s = renewalState(r);
  return !!s && s.tone !== 'neutral';
}
