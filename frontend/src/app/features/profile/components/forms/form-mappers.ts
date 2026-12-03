import { maskText } from '../../data/profile.mock';
import type {
  AddressRecord,
  ContactRecord,
  FieldSpec,
  ProfileRecord,
  RegistrationRecord,
} from '../../models/profile.models';

export interface FormSection {
  title: string;
  description?: string;
  fields?: readonly FieldSpec[];
  hasAttributesEditor?: boolean;
}

const REG_PATTERN: Record<string, [RegExp, string]> = {
  CIN: [
    /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/,
    'A CIN has 21 characters, for example U65929MH2018PTC123456.',
  ],
  PAN: [/^[A-Z]{5}\d{4}[A-Z]$/, 'A PAN has 10 characters, for example AABCA7391F.'],
  GSTIN: [
    /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
    'A GSTIN has 15 characters, for example 27AABCA7391F1Z5.',
  ],
  LEI: [/^[A-Z0-9]{20}$/, 'An LEI has 20 letters and digits.'],
  TAN: [/^[A-Z]{4}\d{5}[A-Z]$/, 'A TAN has 10 characters, for example MUMA12345B.'],
};

const nul = (v: unknown): string | null =>
  v === '' || v === undefined || v === null ? null : typeof v === 'string' ? v.trim() : String(v);

const numOrNull = (v: unknown): number | null =>
  v === '' || v === null || v === undefined ? null : Number(v);

const str = (v: unknown): string => (v === null || v === undefined ? '' : String(v));

/* ------------------------------------------------------------------ */
/* Registration mapping & sections                                    */
/* ------------------------------------------------------------------ */
export function regToDraft(r: RegistrationRecord | null, revealed: boolean): ProfileRecord {
  if (!r) {
    return {
      registration_type: null,
      registration_label: '',
      is_primary: false,
      registration_status: 'ACTIVE',
      registration_number: '',
      data_classification: 'PUBLIC',
      issuing_authority_code: null,
      issuing_authority_name: '',
      jurisdiction_country_code: 'IN',
      jurisdiction_state_ut_code: null,
      licence_category: '',
      registration_date: '',
      effective_from: '',
      effective_to: '',
      renewal_required_flag: false,
      renewal_due_date: '',
      attr_rows: [] as [string, string][],
    };
  }
  const pub = r.data_classification === 'PUBLIC';
  return {
    ...r,
    registration_number: pub
      ? (r.registration_number_public ?? '')
      : revealed
        ? (r.registration_number_revealed ?? r.registration_number_masked)
        : r.registration_number_masked,
    attr_rows: Object.entries(r.registration_attributes ?? {}),
    licence_category: r.licence_category ?? '',
    effective_to: r.effective_to ?? '',
    renewal_due_date: r.renewal_due_date ?? '',
  };
}

export function draftToReg(
  d: ProfileRecord,
  prev: RegistrationRecord | null,
  revealed: boolean,
): RegistrationRecord {
  const classification = (d['data_classification'] as RegistrationRecord['data_classification']) ?? 'PUBLIC';
  const pub = classification === 'PUBLIC';
  const locked = !!prev && !pub && !revealed;
  const num = str(d['registration_number']);
  const attrs: Record<string, string> = {};
  const rows = (d['attr_rows'] as [string, string][] | undefined) ?? [];
  for (const [k, v] of rows) {
    if (k.trim()) attrs[k.trim()] = v;
  }

  const base: RegistrationRecord = {
    ...(prev ?? {}),
    id: prev?.id ?? `reg_${Math.random().toString(36).slice(2, 8)}`,
    registration_type: str(d['registration_type']),
    registration_label: str(d['registration_label']).trim(),
    is_primary: !!d['is_primary'],
    registration_status: str(d['registration_status']),
    verification_status: prev?.verification_status ?? 'UNVERIFIED',
    data_classification: classification,
    registration_number_masked: prev?.registration_number_masked ?? maskText(num),
    registration_number_public: prev?.registration_number_public ?? null,
    registration_number_revealed: prev?.registration_number_revealed,
    issuing_authority_code: str(d['issuing_authority_code']),
    issuing_authority_name: str(d['issuing_authority_name']).trim(),
    jurisdiction_country_code: str(d['jurisdiction_country_code']),
    jurisdiction_state_ut_code: nul(d['jurisdiction_state_ut_code']),
    licence_category: nul(d['licence_category']),
    registration_date: nul(d['registration_date']),
    effective_from: nul(d['effective_from']),
    effective_to: nul(d['effective_to']),
    renewal_required_flag: !!d['renewal_required_flag'],
    renewal_due_date: d['renewal_required_flag'] ? nul(d['renewal_due_date']) : null,
    registration_attributes: attrs,
  };

  if (locked) return base;
  return {
    ...base,
    registration_number_public: pub ? num : null,
    registration_number_masked: maskText(num),
    registration_number_revealed: pub ? undefined : num,
  };
}

export function buildRegistrationSections(existing: boolean, numberLocked: boolean): FormSection[] {
  return [
    {
      title: 'Registration',
      fields: [
        {
          key: 'registration_type',
          label: 'Registration type',
          kind: 'enum',
          enumName: 'registration_type',
          required: true,
          readonly: existing ? 'Type can’t change after creation.' : false,
          hint: existing ? 'Type can’t change after creation.' : undefined,
        },
        {
          key: 'registration_status',
          label: 'Registration status',
          kind: 'enum',
          enumName: 'registration_status',
          required: true,
        },
        {
          key: 'registration_label',
          label: 'Registration label',
          kind: 'text',
          required: true,
          full: true,
          placeholder: 'e.g. Corporate Identification Number',
          maxLength: 120,
        },
        { key: 'is_primary', label: 'Primary registration', kind: 'bool' },
      ],
    },
    {
      title: 'Number and classification',
      fields: [
        {
          key: 'registration_number',
          label: 'Registration number',
          kind: 'mono',
          required: true,
          full: true,
          readonly: numberLocked ? 'Reveal the number to change it.' : false,
          hint: numberLocked
            ? 'The stored value is masked. Reveal it from the card first (audited).'
            : 'Restricted and Confidential numbers are stored in the vault and shown masked.',
          validate: (v, r) => {
            const p = REG_PATTERN[str(r['registration_type'])];
            return p && !p[0].test(String(v).toUpperCase()) ? p[1] : undefined;
          },
        },
        {
          key: 'data_classification',
          label: 'Data classification',
          kind: 'enum',
          enumName: 'data_classification',
          required: true,
          full: true,
          hint: 'Public numbers are shown in full. Others are masked until revealed.',
        },
      ],
    },
    {
      title: 'Issuing authority and jurisdiction',
      fields: [
        {
          key: 'issuing_authority_code',
          label: 'Issuing authority',
          kind: 'enum',
          enumName: 'issuing_authority_code',
          required: true,
        },
        {
          key: 'issuing_authority_name',
          label: 'Authority name',
          kind: 'text',
          required: true,
          placeholder: 'e.g. Ministry of Corporate Affairs',
        },
        {
          key: 'jurisdiction_country_code',
          label: 'Jurisdiction country',
          kind: 'country',
          required: true,
        },
        {
          key: 'jurisdiction_state_ut_code',
          label: 'Jurisdiction state / UT',
          kind: 'state',
          showIf: (r) => !r['jurisdiction_country_code'] || r['jurisdiction_country_code'] === 'IN',
        },
        {
          key: 'licence_category',
          label: 'Licence category',
          kind: 'text',
          placeholder: 'e.g. NBFC-ICC',
          showIf: (r) => ['RBI_COR', 'MONEY_LENDING_LICENCE'].includes(str(r['registration_type'])),
          hint: 'Only for licences.',
        },
      ],
    },
    {
      title: 'Validity and renewal',
      fields: [
        { key: 'registration_date', label: 'Registration date', kind: 'date', required: true },
        { key: 'effective_from', label: 'Effective from', kind: 'date', required: true },
        {
          key: 'effective_to',
          label: 'Effective to',
          kind: 'date',
          hint: 'Leave empty for no expiry.',
          validate: (v, r) =>
            r['effective_from'] && typeof v === 'string' && v < str(r['effective_from'])
              ? 'Effective to must be on or after Effective from.'
              : undefined,
        },
        { key: 'renewal_required_flag', label: 'Renewal required', kind: 'bool' },
        {
          key: 'renewal_due_date',
          label: 'Renewal due date',
          kind: 'date',
          showIf: (r) => !!r['renewal_required_flag'],
          required: true,
        },
      ],
    },
    {
      title: 'Registration attributes',
      description: 'Extra facts such as the RoC office or taxpayer type.',
      hasAttributesEditor: true,
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Address mapping & sections                                         */
/* ------------------------------------------------------------------ */
export function addrToDraft(a: AddressRecord | null): ProfileRecord {
  if (!a) {
    return {
      address_type: null,
      address_label: '',
      is_primary: false,
      operational_flag: true,
      unit_flat_office_no: '',
      floor: '',
      building_premise_name: '',
      plot_house_number: '',
      street_road: '',
      locality_area: '',
      landmark: '',
      care_of_name: '',
      village_town_city: '',
      subdistrict_tehsil_taluka: '',
      district: '',
      pin_code: '',
      state_ut_code: null,
      country_code: 'IN',
      post_office_name: '',
      digipin: '',
      latitude: '',
      longitude: '',
      geocode_source: null,
      geocode_accuracy_metres: '',
      address_proof_document_id: '',
    };
  }
  const d: ProfileRecord = { ...a };
  for (const k of ['latitude', 'longitude', 'geocode_accuracy_metres']) {
    const val = d[k];
    d[k] = val === null || val === undefined ? '' : String(val);
  }
  for (const k of Object.keys(d)) {
    if (d[k] === null && !['address_type', 'state_ut_code', 'geocode_source'].includes(k)) {
      d[k] = '';
    }
  }
  return d;
}

export function draftToAddr(d: ProfileRecord, prev: AddressRecord | null): AddressRecord {
  return {
    ...(prev ?? {}),
    id: prev?.id ?? `adr_${Math.random().toString(36).slice(2, 8)}`,
    address_type: str(d['address_type']),
    address_label: str(d['address_label']).trim(),
    is_primary: !!d['is_primary'],
    operational_flag: !!d['operational_flag'],
    verification_status: prev?.verification_status ?? 'UNVERIFIED',
    unit_flat_office_no: nul(d['unit_flat_office_no']),
    floor: nul(d['floor']),
    building_premise_name: nul(d['building_premise_name']),
    plot_house_number: nul(d['plot_house_number']),
    street_road: nul(d['street_road']),
    locality_area: nul(d['locality_area']),
    landmark: nul(d['landmark']),
    care_of_name: nul(d['care_of_name']),
    village_town_city: str(d['village_town_city']).trim(),
    subdistrict_tehsil_taluka: nul(d['subdistrict_tehsil_taluka']),
    district: str(d['district']).trim(),
    pin_code: str(d['pin_code']).trim(),
    state_ut_code: str(d['state_ut_code']),
    country_code: str(d['country_code']),
    post_office_name: nul(d['post_office_name']),
    digipin: nul(d['digipin']),
    latitude: numOrNull(d['latitude']),
    longitude: numOrNull(d['longitude']),
    geocode_source: nul(d['geocode_source']),
    geocode_accuracy_metres: numOrNull(d['geocode_accuracy_metres']),
    address_proof_document_id: nul(d['address_proof_document_id']),
  };
}

const numRange =
  (min: number, max: number, what: string) =>
  (v: unknown): string | undefined => {
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? `${what} must be between ${min} and ${max}.` : undefined;
  };

export function buildAddressSections(): FormSection[] {
  return [
    {
      title: 'Type and status',
      fields: [
        { key: 'address_type', label: 'Address type', kind: 'enum', enumName: 'address_type', required: true },
        { key: 'address_label', label: 'Address label', kind: 'text', required: true, placeholder: 'e.g. Registered Office' },
        { key: 'is_primary', label: 'Primary address', kind: 'bool' },
        { key: 'operational_flag', label: 'Operational', kind: 'bool' },
      ],
    },
    {
      title: 'Address lines',
      description: 'Shown in this order on the card.',
      fields: [
        { key: 'unit_flat_office_no', label: 'Unit / flat / office no.', kind: 'text', placeholder: 'Office 502' },
        { key: 'floor', label: 'Floor', kind: 'text', placeholder: '5th Floor' },
        { key: 'building_premise_name', label: 'Building / premise', kind: 'text', full: true, placeholder: 'Trade Tower' },
        { key: 'plot_house_number', label: 'Plot / house no.', kind: 'text', placeholder: 'Plot 21' },
        { key: 'street_road', label: 'Street / road', kind: 'text', placeholder: 'Link Road' },
        { key: 'locality_area', label: 'Locality / area', kind: 'text', placeholder: 'Andheri West' },
        { key: 'landmark', label: 'Landmark', kind: 'text', placeholder: 'Near Metro Station' },
        { key: 'care_of_name', label: 'Care of', kind: 'text', full: true, placeholder: 'C/o …', hint: 'Only when mail is received through someone else.' },
      ],
    },
    {
      title: 'Town, state and PIN',
      fields: [
        { key: 'village_town_city', label: 'City / town / village', kind: 'text', required: true },
        { key: 'subdistrict_tehsil_taluka', label: 'Tehsil / taluka', kind: 'text' },
        { key: 'district', label: 'District', kind: 'text', required: true },
        {
          key: 'pin_code',
          label: 'PIN code',
          kind: 'mono',
          required: true,
          pattern: /^[1-9]\d{5}$/,
          patternMsg: 'A PIN code has 6 digits and does not start with 0.',
          placeholder: '400053',
        },
        { key: 'state_ut_code', label: 'State / UT', kind: 'state', required: true },
        { key: 'country_code', label: 'Country', kind: 'country', required: true },
        { key: 'post_office_name', label: 'Post office', kind: 'text' },
        {
          key: 'digipin',
          label: 'DIGIPIN',
          kind: 'mono',
          pattern: /^[2-9CFJKLMPT]{3}-[2-9CFJKLMPT]{3}-[2-9CFJKLMPT]{4}$/,
          patternMsg: 'Use the format 4P3-JK8-52C7.',
          placeholder: '4P3-JK8-52C7',
        },
      ],
    },
    {
      title: 'Geocode and proof',
      fields: [
        { key: 'latitude', label: 'Latitude', kind: 'mono', placeholder: '19.1197', validate: numRange(-90, 90, 'Latitude') },
        { key: 'longitude', label: 'Longitude', kind: 'mono', placeholder: '72.8468', validate: numRange(-180, 180, 'Longitude') },
        { key: 'geocode_source', label: 'Geocode source', kind: 'enum', enumName: 'geocode_source' },
        { key: 'geocode_accuracy_metres', label: 'Accuracy (metres)', kind: 'mono', placeholder: '12', validate: numRange(0, 100000, 'Accuracy') },
        { key: 'address_proof_document_id', label: 'Proof document id', kind: 'mono', full: true, placeholder: 'doc_…', hint: 'Upload the proof under Documents, then paste its id.' },
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Contact mapping & sections                                         */
/* ------------------------------------------------------------------ */
const maskName = (n: string): string =>
  n
    .split(/\s+/)
    .map((w) => (w[0] ?? '') + '*'.repeat(Math.max(w.length - 1, 2)))
    .join(' ');

const maskEmail = (e: string): string => {
  const [u = '', d = ''] = e.split('@');
  return `${u[0] ?? ''}***${u.length > 3 ? '*' : ''}@${d}`;
};

const maskMobile = (m: string): string => `${m.slice(0, 3)} ****${m.slice(-4)}`;

export function contactToDraft(c: ContactRecord | null, revealed: boolean): ProfileRecord {
  if (!c) {
    return {
      contact_display_name: '',
      contact_type: null,
      contact_kind: 'NAMED_PERSON',
      is_primary: false,
      data_classification: 'CONFIDENTIAL',
      person_name: '',
      employee_reference_id: '',
      designation: '',
      department: '',
      email: '',
      mobile: '',
      landline_country_code: '+91',
      landline_std_code: '',
      landline_number: '',
      extension_number: '',
      toll_free_number: '',
      preferred_channel: 'EMAIL',
      preferred_language_tag: 'en-IN',
      availability_text: '',
      public_display_flag: false,
      publication_basis: 'NOT_PUBLIC',
    };
  }
  const pub = c.data_classification === 'PUBLIC';
  const rec = c as unknown as ProfileRecord;
  const pick = (a: string, m: string, r: string) =>
    pub ? str(rec[a]) : revealed ? str(rec[r]) : str(rec[m]);
  const d: ProfileRecord = {
    ...c,
    person_name: pick('person_name_public', 'person_name_masked', 'person_name_revealed'),
    email: pick('email_public', 'email_masked', 'email_revealed'),
    mobile: pick('mobile_public_e164', 'mobile_masked', 'mobile_revealed'),
  };
  for (const k of Object.keys(d)) {
    if (d[k] === null && !['preferred_channel', 'publication_basis', 'public_display_flag'].includes(k)) {
      d[k] = '';
    }
  }
  return d;
}

export function draftToContact(
  d: ProfileRecord,
  prev: ContactRecord | null,
  revealed: boolean,
): ContactRecord {
  const classification = (d['data_classification'] as ContactRecord['data_classification']) ?? 'CONFIDENTIAL';
  const pub = classification === 'PUBLIC';
  const lockedPii = !!prev && !pub && !revealed;

  const base: ContactRecord = {
    ...(prev ?? {
      person_name_public: null,
      person_name_masked: null,
      email_public: null,
      email_masked: null,
      mobile_public_e164: null,
      mobile_masked: null,
    }),
    id: prev?.id ?? `ct_${Math.random().toString(36).slice(2, 8)}`,
    contact_display_name: str(d['contact_display_name']).trim(),
    contact_type: str(d['contact_type']),
    contact_kind: str(d['contact_kind']),
    is_primary: !!d['is_primary'],
    data_classification: classification,
    employee_reference_id: nul(d['employee_reference_id']),
    designation: nul(d['designation']),
    department: nul(d['department']),
    landline_country_code: d['landline_number'] ? nul(d['landline_country_code']) : null,
    landline_std_code: nul(d['landline_std_code']),
    landline_number: nul(d['landline_number']),
    extension_number: nul(d['extension_number']),
    toll_free_number: nul(d['toll_free_number']),
    preferred_channel: nul(d['preferred_channel']),
    preferred_language_tag: nul(d['preferred_language_tag']),
    availability_text: nul(d['availability_text']),
    public_display_flag: !!d['public_display_flag'],
    publication_basis: nul(d['publication_basis']),
  };

  if (lockedPii) return base;
  const name = nul(d['person_name']);
  const email = nul(d['email']);
  const mobile = nul(d['mobile']);
  return {
    ...base,
    person_name_public: pub ? name : null,
    person_name_masked: !pub && name ? maskName(name) : null,
    person_name_revealed: !pub && name ? name : undefined,
    email_public: pub ? email : null,
    email_masked: !pub && email ? maskEmail(email) : null,
    email_revealed: !pub && email ? email : undefined,
    mobile_public_e164: pub ? mobile : null,
    mobile_masked: !pub && mobile ? maskMobile(mobile) : null,
    mobile_revealed: !pub && mobile ? mobile : undefined,
  };
}

export function buildContactSections(piiLocked: boolean): FormSection[] {
  const lock = piiLocked ? 'Reveal this contact to change it.' : false;
  const lockHint = piiLocked
    ? 'Stored masked. Reveal the contact on its card first (audited).'
    : undefined;
  return [
    {
      title: 'Role',
      fields: [
        { key: 'contact_display_name', label: 'Display name', kind: 'text', required: true, full: true, placeholder: 'e.g. Mr. Rajesh Sharma' },
        { key: 'contact_type', label: 'Contact role', kind: 'enum', enumName: 'contact_type', required: true },
        { key: 'contact_kind', label: 'Contact kind', kind: 'enum', enumName: 'contact_kind', required: true },
        {
          key: 'data_classification',
          label: 'Data classification',
          kind: 'enum',
          enumName: 'data_classification',
          required: true,
          hint: 'Non-public details are masked until revealed.',
        },
        { key: 'is_primary', label: 'Primary contact', kind: 'bool' },
      ],
    },
    {
      title: 'Person',
      fields: [
        {
          key: 'person_name',
          label: 'Full name',
          kind: 'text',
          full: true,
          showIf: (r) => r['contact_kind'] === 'NAMED_PERSON',
          readonly: lock,
          hint: lockHint,
          required: !piiLocked,
        },
        { key: 'employee_reference_id', label: 'Employee ID', kind: 'mono', placeholder: 'EMP-10482' },
        { key: 'designation', label: 'Designation', kind: 'text' },
        { key: 'department', label: 'Department', kind: 'text', full: true },
      ],
    },
    {
      title: 'Reach',
      fields: [
        {
          key: 'email',
          label: 'Email',
          kind: 'text',
          full: true,
          readonly: lock,
          hint: lockHint,
          pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          patternMsg: 'Enter a valid email address.',
        },
        {
          key: 'mobile',
          label: 'Mobile (E.164)',
          kind: 'mono',
          placeholder: '+919820013210',
          readonly: lock,
          pattern: /^\+\d{10,14}$/,
          patternMsg: 'Use international format, for example +919820013210.',
        },
        { key: 'toll_free_number', label: 'Toll-free number', kind: 'mono', placeholder: '1800 267 4455' },
        { key: 'landline_country_code', label: 'Landline country code', kind: 'mono', placeholder: '+91' },
        { key: 'landline_std_code', label: 'STD code', kind: 'mono', placeholder: '022' },
        { key: 'landline_number', label: 'Landline number', kind: 'mono', placeholder: '4567 8900' },
        { key: 'extension_number', label: 'Extension', kind: 'mono', placeholder: '301' },
        { key: 'preferred_channel', label: 'Preferred channel', kind: 'enum', enumName: 'preferred_channel' },
        { key: 'preferred_language_tag', label: 'Preferred language', kind: 'language' },
        { key: 'availability_text', label: 'Availability', kind: 'text', full: true, placeholder: 'Mon–Fri 9AM–6PM IST' },
      ],
    },
    {
      title: 'Publication',
      fields: [
        { key: 'public_display_flag', label: 'Show publicly', kind: 'bool' },
        {
          key: 'publication_basis',
          label: 'Publication basis',
          kind: 'enum',
          enumName: 'publication_basis',
          validate: (v, r) =>
            r['public_display_flag'] && v === 'NOT_PUBLIC'
              ? 'Choose a legal basis to publish this contact.'
              : undefined,
        },
      ],
    },
  ];
}
