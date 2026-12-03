import { Injectable, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, AbstractControl } from '@angular/forms';
import {
  TenantRegistrationFormPayload,
  FinalTenantRegistrationPayload,
  TenantLegalEntity,
  TenantRegistrationItem,
  TenantAddressItem,
  TenantContactItem,
} from '../models/tenant-registration.model';

@Injectable({
  providedIn: 'root',
})
export class TenantRegistrationFormService {
  private fb = inject(FormBuilder);

  readonly form: FormGroup = this.buildMasterForm();

  constructor() {
    this.setupConditionalValidations();
  }

  get tenantGroup(): FormGroup {
    return this.form.get('tenant') as FormGroup;
  }

  get legalEntityGroup(): FormGroup {
    return this.form.get('legalEntity') as FormGroup;
  }

  get registrationsArray(): FormArray {
    return this.form.get('registrations') as FormArray;
  }

  get addressesArray(): FormArray {
    return this.form.get('addresses') as FormArray;
  }

  get contactsArray(): FormArray {
    return this.form.get('contacts') as FormArray;
  }

  get credentialsGroup(): FormGroup {
    return this.form.get('credentials') as FormGroup;
  }

  /**
   * Constructs the master reactive form with clean empty inputs
   */
  private buildMasterForm(): FormGroup {
    return this.fb.group({
      // Table 1: xxla_core.xxla_tenant
      tenant: this.fb.group({
        display_name: ['', [Validators.required, Validators.maxLength(200)]],
        short_name: ['', [Validators.maxLength(80)]],
        tenant_category: ['GOLD_LOAN_LENDER', [Validators.required]],
        deployment_model: ['SHARED', [Validators.required]],
        environment_class: ['PRODUCTION', [Validators.required]],
        default_country_code: ['IN', [Validators.required, Validators.maxLength(2)]],
        default_currency_code: ['INR', [Validators.required, Validators.maxLength(3)]],
        default_language_tag: ['en-IN', [Validators.required]],
        default_timezone: ['Asia/Kolkata', [Validators.required]],
        data_residency_country_code: ['IN', [Validators.required, Validators.maxLength(2)]],
        subscription_plan_code: ['ENTERPRISE'],
        risk_tier: ['STANDARD'],
        contract_reference: ['', [Validators.maxLength(100)]],
        external_reference: ['', [Validators.maxLength(100)]],
        target_go_live_date: [null],
      }),

      // Table 2: xxla_core.xxla_tenant_legal_entity
      legalEntity: this.fb.group({
        legal_entity_code: [
          '',
          [Validators.required, Validators.maxLength(50), Validators.pattern(/^[A-Z0-9_]+$/)],
        ],
        legal_name: ['', [Validators.required, Validators.maxLength(250)]],
        trade_name: ['', [Validators.maxLength(250)]],
        former_legal_name: [null, [Validators.maxLength(250)]],
        constitution_type: ['PUBLIC_LIMITED', [Validators.required]],
        company_class: ['PRIVATE'],
        company_subcategory: ['NON_GOVERNMENT'],
        incorporation_date: ['', [Validators.required]],
        business_commencement_date: [''],
        incorporation_country_code: ['IN', [Validators.required]],
        incorporation_state_ut_code: ['MH', [Validators.required]],
        regulated_entity_type: ['NBFC', [Validators.required]],
        rbi_regulated_flag: [true, [Validators.required]],
        nbfc_layer: ['BASE'],
        deposit_taking_flag: [false],
        listed_status: ['UNLISTED'],
        nic_code: [''],
        business_description: ['', [Validators.maxLength(500)]],
        website_url: [
          '',
          [Validators.pattern(/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/)],
        ],
        brand_logo_object_key: [null],
        dpdp_role: ['DATA_FIDUCIARY', [Validators.required]],
        significant_data_fiduciary_flag: [false, [Validators.required]],
        dpo_required_flag: [false, [Validators.required]],
        privacy_notice_url: [
          '',
          [Validators.pattern(/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/)],
        ],
        privacy_notice_version: ['1.0', [Validators.maxLength(20)]],
        privacy_notice_effective_date: [''],
        is_primary: [true, [Validators.required]],
        // verification_status: ['UNVERIFIED', [Validators.required]],
        valid_from: [new Date().toISOString().substring(0, 10)],
        valid_to: [null],
        // record_status: ['ACTIVE', [Validators.required]],
      }),

      // Table 3: xxla_core.xxla_tenant_registration
      registrations: this.fb.array([
        this.createRegistrationGroup({
          legal_entity_id: null,
          registration_type: 'CIN',
          registration_label: '',
          data_classification: 'PUBLIC',
          registration_number_public: '',
          canonicalisation_version: 1,
          issuing_authority_code: 'MCA',
          issuing_authority_name: '',
          jurisdiction_country_code: 'IN',
          jurisdiction_state_ut_code: 'MH',
          licence_category: null,
          registration_date: '',
          effective_from: '',
          effective_to: null,
          renewal_required_flag: false,
          renewal_due_date: null,
          is_primary: true,
          registration_attributes: { roc_office: 'RoC Mumbai' },
        }),
      ]),

      // Table 4: xxla_core.xxla_tenant_address
      addresses: this.fb.array([
        this.createAddressGroup({
          address_type: 'REGISTERED',
          address_label: '',
          care_of_name: null,
          unit_flat_office_no: '',
          floor: '',
          building_premise_name: '',
          plot_house_number: '',
          street_road: '',
          locality_area: '',
          landmark: '',
          village_town_city: '',
          subdistrict_tehsil_taluka: '',
          district: '',
          post_office_name: '',
          state_ut_code: 'MH',
          pin_code: '',
          country_code: 'IN',
          digipin: null,
          latitude: null,
          longitude: null,
          geocode_source: 'GOOGLE_MAPS',
          geocode_accuracy_metres: null,
          is_primary: true,
          operational_flag: true,
        }),
      ]),

      // Table 5: xxla_core.xxla_tenant_contact
      contacts: this.fb.array([
        this.createContactGroup({
          contact_type: 'NODAL_OFFICER',
          contact_kind: 'NAMED_PERSON',
          contact_display_name: '',
          person_name_public: '',
          designation: '',
          department: '',
          employee_reference_id: '',
          data_classification: 'PUBLIC',
          email_public: '',
          mobile_public_e164: '',
          landline_country_code: '',
          landline_std_code: '',
          landline_number: '',
          extension_number: '',
          toll_free_number: '',
          preferred_channel: 'EMAIL',
          preferred_language_tag: 'en-IN',
          availability_text: '',
          public_display_flag: false,
          publication_basis: 'NOT_PUBLIC',
          is_primary: true,
        }),
      ]),

      // Table 6: TENANT SUPERUSER (Super Admin) Credentials
      credentials: this.fb.group(
        {
          full_name: ['', [Validators.required, Validators.maxLength(200)]],
          username: [
            '',
            [
              Validators.required,
              Validators.minLength(4),
              Validators.maxLength(80),
              Validators.pattern(/^[a-z0-9._-]+$/),
            ],
          ],
          email: ['', [Validators.required, Validators.email, Validators.maxLength(320)]],
          mobile: ['', [Validators.maxLength(20)]],
          password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
          confirm_password: ['', [Validators.required]],
          role: ['TENANT_SUPER_ADMIN', [Validators.required]],
        },
        {
          validators: (group: AbstractControl) => {
            const pass = group.get('password')?.value;
            const confirm = group.get('confirm_password')?.value;
            if (pass && confirm && pass !== confirm) {
              group.get('confirm_password')?.setErrors({ passwordMismatch: true });
              return { passwordMismatch: true };
            }
            if (group.get('confirm_password')?.hasError('passwordMismatch')) {
              group.get('confirm_password')?.setErrors(null);
            }
            return null;
          },
        },
      ),

      statutory_declaration: [true],
      declaration_text: [
        'I hereby declare that the information provided above is true and correct to the best of my knowledge and belief.',
      ],
    });
  }

  private generateMockVaultToken(): string {
    const s4 = () =>
      Math.floor((1 + Math.random()) * 0x10000)
        .toString(16)
        .substring(1);
    return `${s4()}${s4()}-${s4()}-${s4()}-${s4()}-${s4()}${s4()}${s4()}`;
  }

  private generateMockHmac(): string {
    const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join(
      '',
    );
    return `\\x${hex}`;
  }

  /**
   * Helper to create a single Registration FormGroup
   */
  createRegistrationGroup(data?: Partial<TenantRegistrationItem>): FormGroup {
    const defaultAttrVal =
      (data?.registration_attributes?.['roc_office'] as string) ||
      (data?.registration_attributes?.['regional_office'] as string) ||
      (data?.registration_attributes?.['taxpayer_type'] as string) ||
      '';

    const group = this.fb.group({
      legal_entity_id: [data?.legal_entity_id !== undefined ? data.legal_entity_id : null],
      registration_type: [data?.registration_type || 'CIN', [Validators.required]],
      registration_label: [data?.registration_label || '', [Validators.maxLength(120)]],
      data_classification: [data?.data_classification || 'PUBLIC', [Validators.required]],
      registration_number_public: [
        data?.registration_number_public || '',
        [Validators.required, Validators.maxLength(50)],
      ],
      registration_number_vault_token: [
        data?.registration_number_vault_token || this.generateMockVaultToken(),
      ],
      registration_number_hmac: [data?.registration_number_hmac || this.generateMockHmac()],
      canonicalisation_version: [data?.canonicalisation_version || 1],
      issuing_authority_code: [data?.issuing_authority_code || 'MCA'],
      issuing_authority_name: [data?.issuing_authority_name || '', [Validators.maxLength(200)]],
      jurisdiction_country_code: [data?.jurisdiction_country_code || 'IN', [Validators.required]],
      jurisdiction_state_ut_code: [data?.jurisdiction_state_ut_code || 'MH'],
      licence_category: [data?.licence_category || null],
      registration_attribute_value: [defaultAttrVal],
      registration_date: [data?.registration_date || ''],
      effective_from: [data?.effective_from || ''],
      effective_to: [data?.effective_to || null],
      renewal_required_flag: [data?.renewal_required_flag || false],
      renewal_due_date: [data?.renewal_due_date || null],
      is_primary: [data?.is_primary !== undefined ? data.is_primary : true],
      registration_attributes: this.fb.control<Record<string, unknown>>(
        data?.registration_attributes || {},
      ),
    });

    group.get('registration_attribute_value')?.valueChanges.subscribe((val) => {
      const type = group.get('registration_type')?.value;
      const key =
        type === 'RBI_COR' ? 'regional_office' : type === 'GSTIN' ? 'taxpayer_type' : 'roc_office';
      group.get('registration_attributes')?.setValue({ [key]: val || '' }, { emitEvent: false });
    });

    return group;
  }

  /**
   * Helper to create a single Address FormGroup
   */
  createAddressGroup(data?: Partial<TenantAddressItem>): FormGroup {
    return this.fb.group({
      address_type: [data?.address_type || 'CORPORATE_OFFICE', [Validators.required]],
      address_label: [data?.address_label || '', [Validators.maxLength(100)]],
      care_of_name: [data?.care_of_name || '', [Validators.maxLength(150)]],
      unit_flat_office_no: [data?.unit_flat_office_no || '', [Validators.maxLength(80)]],
      floor: [data?.floor || '', [Validators.maxLength(50)]],
      building_premise_name: [data?.building_premise_name || '', [Validators.maxLength(150)]],
      plot_house_number: [data?.plot_house_number || '', [Validators.maxLength(80)]],
      street_road: [data?.street_road || '', [Validators.maxLength(150)]],
      locality_area: [data?.locality_area || '', [Validators.maxLength(150)]],
      landmark: [data?.landmark || '', [Validators.maxLength(150)]],
      village_town_city: [
        data?.village_town_city || '',
        [Validators.required, Validators.maxLength(120)],
      ],
      subdistrict_tehsil_taluka: [
        data?.subdistrict_tehsil_taluka || '',
        [Validators.maxLength(120)],
      ],
      district: [data?.district || '', [Validators.required, Validators.maxLength(120)]],
      post_office_name: [data?.post_office_name || '', [Validators.maxLength(120)]],
      state_ut_code: [data?.state_ut_code || 'MH', [Validators.required]],
      pin_code: [
        data?.pin_code || '',
        [Validators.required, Validators.pattern(/^[1-9][0-9]{5}$/)], // 6 digits Indian PIN
      ],
      country_code: [data?.country_code || 'IN', [Validators.required, Validators.maxLength(2)]],
      digipin: [data?.digipin || '', [Validators.maxLength(20)]],
      latitude: [data?.latitude || null, [Validators.min(-90), Validators.max(90)]],
      longitude: [data?.longitude || null, [Validators.min(-180), Validators.max(180)]],
      geocode_source: [data?.geocode_source || 'GOOGLE_MAPS'],
      geocode_accuracy_metres: [
        data?.geocode_accuracy_metres !== undefined ? data.geocode_accuracy_metres : null,
      ],
      is_primary: [data?.is_primary || false],
      operational_flag: [data?.operational_flag !== undefined ? data.operational_flag : true],
    });
  }

  /**
   * Helper to create a single Contact FormGroup
   */
  createContactGroup(data?: Partial<TenantContactItem>): FormGroup {
    return this.fb.group({
      contact_type: [data?.contact_type || 'AUTHORISED_SIGNATORY', [Validators.required]],
      contact_kind: [data?.contact_kind || 'NAMED_PERSON', [Validators.required]],
      contact_display_name: [
        data?.contact_display_name || '',
        [Validators.required, Validators.maxLength(150)],
      ],
      person_name_public: [data?.person_name_public || '', [Validators.maxLength(150)]],
      employee_reference_id: [data?.employee_reference_id || '', [Validators.maxLength(64)]],
      designation: [data?.designation || '', [Validators.maxLength(120)]],
      department: [data?.department || '', [Validators.maxLength(120)]],
      data_classification: [data?.data_classification || 'CONFIDENTIAL', [Validators.required]],
      email_public: [
        data?.email_public || '',
        [Validators.required, Validators.email, Validators.maxLength(320)],
      ],
      mobile_public_e164: [data?.mobile_public_e164 || '', [Validators.maxLength(24)]],
      landline_country_code: [data?.landline_country_code || '+91', [Validators.maxLength(4)]],
      landline_std_code: [data?.landline_std_code || '', [Validators.maxLength(8)]],
      landline_number: [data?.landline_number || '', [Validators.maxLength(15)]],
      extension_number: [data?.extension_number || '', [Validators.maxLength(10)]],
      toll_free_number: [data?.toll_free_number || '', [Validators.maxLength(30)]],
      preferred_channel: [data?.preferred_channel || 'EMAIL', [Validators.required]],
      preferred_language_tag: [data?.preferred_language_tag || 'en-IN', [Validators.required]],
      availability_text: [data?.availability_text || '', [Validators.maxLength(200)]],
      is_primary: [data?.is_primary !== undefined ? data.is_primary : false],
      public_display_flag: [data?.public_display_flag || false],
      publication_basis: [data?.publication_basis || 'OFFICIAL_BUSINESS_CONTACT'],
    });
  }

  addRegistration(data?: Partial<TenantRegistrationItem>): void {
    this.registrationsArray.push(this.createRegistrationGroup(data));
  }

  removeRegistration(index: number): void {
    if (this.registrationsArray.length > 1) {
      this.registrationsArray.removeAt(index);
    }
  }

  addAddress(data?: Partial<TenantAddressItem>): void {
    this.addressesArray.push(this.createAddressGroup(data));
  }

  removeAddress(index: number): void {
    if (this.addressesArray.length > 1) {
      this.addressesArray.removeAt(index);
    }
  }

  addContact(data?: Partial<TenantContactItem>): void {
    this.contactsArray.push(this.createContactGroup(data));
  }

  removeContact(index: number): void {
    if (this.contactsArray.length > 1) {
      this.contactsArray.removeAt(index);
    }
  }

  /**
   * Set primary address uniquely
   */
  setPrimaryAddress(selectedIndex: number): void {
    this.addressesArray.controls.forEach((control, idx) => {
      control.get('is_primary')?.setValue(idx === selectedIndex, { emitEvent: false });
    });
  }

  /**
   * Set primary contact uniquely
   */
  setPrimaryContact(selectedIndex: number): void {
    this.contactsArray.controls.forEach((control, idx) => {
      control.get('is_primary')?.setValue(idx === selectedIndex, { emitEvent: false });
    });
  }

  /**
   * Configures cross-field dynamic validations
   */
  private setupConditionalValidations(): void {
    // 1. Regulated Entity Type: NBFC requires NBFC Layer
    const regulatedEntityCtrl = this.legalEntityGroup.get('regulated_entity_type');
    const nbfcLayerCtrl = this.legalEntityGroup.get('nbfc_layer');

    regulatedEntityCtrl?.valueChanges.subscribe((regType) => {
      if (regType === 'NBFC') {
        nbfcLayerCtrl?.setValidators([Validators.required]);
        if (!nbfcLayerCtrl?.value) {
          nbfcLayerCtrl?.setValue('MIDDLE');
        }
      } else {
        nbfcLayerCtrl?.clearValidators();
      }
      nbfcLayerCtrl?.updateValueAndValidity();
    });
  }

  /**
   * Returns current raw value formatted for API submission
   */
  getRawPayload(): TenantRegistrationFormPayload {
    return this.form.getRawValue() as TenantRegistrationFormPayload;
  }

  /**
   * Transforms the current form value into the final backend API payload format
   */
  getFinalPayload(): FinalTenantRegistrationPayload {
    const raw = this.form.getRawValue();
    const tenant = raw.tenant || {};
    const legalEntity = raw.legalEntity || {};

    const toNumberOrNull = (val: unknown): number | null => {
      if (val === null || val === undefined || val === '') return null;
      const num = Number(val);
      return isNaN(num) ? null : num;
    };

    const toNullIfEmpty = <T>(val: T | '' | null | undefined): T | null => {
      if (val === '' || val === undefined || val === null) return null;
      return val;
    };

    const toIsoString = (val: unknown): string | null => {
      if (!val) return null;
      if (val instanceof Date) return val.toISOString();
      if (typeof val === 'string' && val.trim() !== '') {
        const d = new Date(val);
        return isNaN(d.getTime()) ? val : d.toISOString();
      }
      return null;
    };

    // 1. Legal entities array
    const legal_entities: TenantLegalEntity[] = [
      {
        legal_entity_code: legalEntity.legal_entity_code || '',
        legal_name: legalEntity.legal_name || '',
        trade_name: toNullIfEmpty(legalEntity.trade_name),
        former_legal_name: toNullIfEmpty(legalEntity.former_legal_name),
        constitution_type: legalEntity.constitution_type || 'COMPANY',
        company_class: toNullIfEmpty(legalEntity.company_class),
        company_subcategory: toNullIfEmpty(legalEntity.company_subcategory),
        incorporation_date:
          toIsoString(legalEntity.incorporation_date) || legalEntity.incorporation_date || '',
        business_commencement_date: toIsoString(legalEntity.business_commencement_date),
        incorporation_country_code: legalEntity.incorporation_country_code || 'IN',
        incorporation_state_ut_code: legalEntity.incorporation_state_ut_code || 'MH',
        regulated_entity_type: legalEntity.regulated_entity_type || 'NBFC',
        rbi_regulated_flag: Boolean(legalEntity.rbi_regulated_flag),
        nbfc_layer: toNullIfEmpty(legalEntity.nbfc_layer),
        deposit_taking_flag: Boolean(legalEntity.deposit_taking_flag),
        listed_status: legalEntity.listed_status || 'UNLISTED',
        nic_code: toNullIfEmpty(legalEntity.nic_code),
        business_description: toNullIfEmpty(legalEntity.business_description),
        website_url: toNullIfEmpty(legalEntity.website_url),
        brand_logo_object_key:
          typeof File !== 'undefined' && legalEntity.brand_logo_object_key instanceof File
            ? legalEntity.brand_logo_object_key.name
            : toNullIfEmpty(legalEntity.brand_logo_object_key as string),
        dpdp_role: legalEntity.dpdp_role || 'DATA_FIDUCIARY',
        significant_data_fiduciary_flag: Boolean(legalEntity.significant_data_fiduciary_flag),
        dpo_required_flag: Boolean(legalEntity.dpo_required_flag),
        privacy_notice_url: toNullIfEmpty(legalEntity.privacy_notice_url),
        privacy_notice_version: legalEntity.privacy_notice_version || '1.0',
        privacy_notice_effective_date: toIsoString(legalEntity.privacy_notice_effective_date),
        is_primary: Boolean(legalEntity.is_primary),
        // verification_status: legalEntity.verification_status || 'UNVERIFIED',
        valid_from: toIsoString(legalEntity.valid_from),
        valid_to: toIsoString(legalEntity.valid_to),
        // record_status: legalEntity.record_status || 'ACTIVE',
      },
    ];

    // 2. Registrations
    const registrations: TenantRegistrationItem[] = (raw.registrations || []).map(
      (reg: TenantRegistrationItem): TenantRegistrationItem => {
        const attrs: Record<string, unknown> = { ...(reg.registration_attributes || {}) };
        if (reg.registration_attribute_value) {
          const type = reg.registration_type;
          const key =
            type === 'RBI_COR'
              ? 'regional_office'
              : type === 'GSTIN'
                ? 'taxpayer_type'
                : 'roc_office';
          attrs[key] = reg.registration_attribute_value;
        }

        return {
          legal_entity_id: reg.legal_entity_id ?? null,
          registration_type: reg.registration_type,
          registration_label: reg.registration_label || '',
          data_classification: reg.data_classification || 'PUBLIC',
          registration_number_public: reg.registration_number_public || '',
          registration_number_vault_token:
            reg.registration_number_vault_token || this.generateMockVaultToken(),
          registration_number_hmac: reg.registration_number_hmac || this.generateMockHmac(),
          canonicalisation_version: reg.canonicalisation_version ?? 1,
          issuing_authority_code: reg.issuing_authority_code || 'MCA',
          issuing_authority_name: reg.issuing_authority_name || '',
          jurisdiction_country_code: reg.jurisdiction_country_code || 'IN',
          jurisdiction_state_ut_code: reg.jurisdiction_state_ut_code ?? null,
          licence_category: reg.licence_category ?? null,
          registration_date: toIsoString(reg.registration_date) || reg.registration_date || '',
          effective_from: toIsoString(reg.effective_from) || reg.effective_from || '',
          effective_to: toIsoString(reg.effective_to),
          renewal_required_flag: Boolean(reg.renewal_required_flag),
          renewal_due_date: toIsoString(reg.renewal_due_date),
          is_primary: Boolean(reg.is_primary),
          registration_attributes: attrs,
        };
      },
    );

    // 3. Addresses
    const addresses: TenantAddressItem[] = (raw.addresses || []).map(
      (addr: TenantAddressItem): TenantAddressItem => {
        let addrType = addr.address_type || 'REGISTERED';
        if (addrType === 'REGISTERED_OFFICE') {
          addrType = 'REGISTERED';
        }

        return {
          address_type: addrType,
          address_label: addr.address_label || '',
          care_of_name: toNullIfEmpty(addr.care_of_name),
          unit_flat_office_no: addr.unit_flat_office_no || '',
          floor: addr.floor || '',
          building_premise_name: addr.building_premise_name || '',
          plot_house_number: addr.plot_house_number || '',
          street_road: addr.street_road || '',
          locality_area: addr.locality_area || '',
          landmark: addr.landmark || '',
          village_town_city: addr.village_town_city || '',
          subdistrict_tehsil_taluka: addr.subdistrict_tehsil_taluka || '',
          district: addr.district || '',
          post_office_name: addr.post_office_name || '',
          state_ut_code: addr.state_ut_code || 'MH',
          pin_code: addr.pin_code || '',
          country_code: addr.country_code || 'IN',
          digipin: toNullIfEmpty(addr.digipin),
          latitude: toNumberOrNull(addr.latitude),
          longitude: toNumberOrNull(addr.longitude),
          geocode_source: addr.geocode_source || 'GOOGLE_MAPS',
          geocode_accuracy_metres: toNumberOrNull(addr.geocode_accuracy_metres),
          is_primary: Boolean(addr.is_primary),
          operational_flag: Boolean(addr.operational_flag),
        };
      },
    );

    // 4. Contacts
    const contacts: TenantContactItem[] = (raw.contacts || []).map(
      (c: TenantContactItem): TenantContactItem => {
        let landlineCountry = c.landline_country_code || '91';
        if (landlineCountry.startsWith('+')) {
          landlineCountry = landlineCountry.substring(1);
        }
        let landlineStd = c.landline_std_code || '';
        if (landlineStd && landlineStd.length > 0 && !landlineStd.startsWith('0')) {
          landlineStd = '0' + landlineStd;
        }

        return {
          contact_type: c.contact_type || 'NODAL_OFFICER',
          contact_kind: c.contact_kind || 'NAMED_PERSON',
          contact_display_name: c.contact_display_name || '',
          person_name_public: c.person_name_public || '',
          employee_reference_id: toNullIfEmpty(c.employee_reference_id),
          designation: c.designation || '',
          department: c.department || '',
          data_classification: c.data_classification || 'PUBLIC',
          email_public: c.email_public || '',
          mobile_public_e164: c.mobile_public_e164 || '',
          landline_country_code: landlineCountry,
          landline_std_code: landlineStd,
          landline_number: c.landline_number || '',
          extension_number: c.extension_number || '',
          toll_free_number: c.toll_free_number || '',
          preferred_channel: c.preferred_channel || 'EMAIL',
          preferred_language_tag: c.preferred_language_tag || 'en-IN',
          availability_text: c.availability_text || '',
          is_primary: Boolean(c.is_primary),
          public_display_flag: Boolean(c.public_display_flag),
          publication_basis: c.publication_basis || 'NOT_PUBLIC',
        };
      },
    );

    // 5. Root Tenant properties
    return {
      display_name: tenant.display_name || '',
      short_name: tenant.short_name || '',
      tenant_category: tenant.tenant_category || 'GOLD_LOAN_LENDER',
      deployment_model: tenant.deployment_model || 'SHARED',
      environment_class: tenant.environment_class || 'PRODUCTION',
      default_country_code: tenant.default_country_code || 'IN',
      default_currency_code: tenant.default_currency_code || 'INR',
      default_language_tag: tenant.default_language_tag || 'en-IN',
      default_timezone: tenant.default_timezone || 'Asia/Kolkata',
      data_residency_country_code: tenant.data_residency_country_code || 'IN',
      subscription_plan_code: tenant.subscription_plan_code || 'ENTERPRISE_LENDER_ANNUAL',
      risk_tier: tenant.risk_tier || 'STANDARD',
      contract_reference: toNullIfEmpty(tenant.contract_reference),
      external_reference: toNullIfEmpty(tenant.external_reference),
      target_go_live_date: toIsoString(tenant.target_go_live_date),
      legal_entities,
      registrations,
      addresses,
      contacts,
      username: (raw.credentials?.username || '').trim().toLowerCase(),
      full_name: (raw.credentials?.full_name || '').trim(),
      mobile: toNullIfEmpty(raw.credentials?.mobile),
      email: raw.credentials?.email || '',
      password: raw.credentials?.password || '',
      statutory_declaration: Boolean(raw.statutory_declaration),
      declaration_text:
        raw.declaration_text ||
        'I hereby declare that the information provided above is true and correct to the best of my knowledge and belief.',
    };
  }
}
