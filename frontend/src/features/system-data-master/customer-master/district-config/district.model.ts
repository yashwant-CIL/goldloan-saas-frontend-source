export interface District {
  id: number | null;
  country: string;
  state: string;
  district_name: string;
  district_code: string;
  status: boolean;
  created_by?: string;
  created_on?: string;
  last_updated_by?: string;
  last_updated_on?: string;
  actions?: unknown;
}

export type CascadingFilterKey = 'country' | 'state';
export type FilterKey = CascadingFilterKey | 'status' | 'search';

export interface FilterModel {
  country: number | null;
  state: number | null;
  status: string;
  search: string;
}
export interface ActiveFilter {
  key: FilterKey;
  label: string;
  value: string;
}
export const CASCADE_CHILDREN: Readonly<Record<CascadingFilterKey, CascadingFilterKey[]>> =
  Object.freeze({
    country: ['state'],
    state: [],
  });

export const EMPTY_FILTER_MODEL: Readonly<FilterModel> = Object.freeze({
  country: null,
  state: null,
  status: '',
  search: '',
});

export interface TableColumn {
  key: keyof District | 'actions';
  header: string;
  width?: string;
  sortable?: boolean;
}

export interface StatusOption {
  label: string;
  value: 'ALL' | 'ACTIVE' | 'INACTIVE';
}

export interface Pagination {
  page: number;
  pageSize: number;
}

export interface Page<T> {
  totalRecords: number;
  page: number;
  pageSize: number;
  data: T[];
}

export const COUNTRY_RESPONSE = {
  success: true,
  message: 'COUNTRY list fetched successfully.',
  data: [
    {
      value: 1,
      label: 'India',
    },
    {
      value: 2,
      label: 'United States',
    },
    {
      value: 3,
      label: 'United Kingdom',
    },
    {
      value: 4,
      label: 'Canada',
    },
    {
      value: 5,
      label: 'Australia',
    },
    {
      value: 6,
      label: 'Germany',
    },
    {
      value: 7,
      label: 'France',
    },
    {
      value: 8,
      label: 'Japan',
    },
    {
      value: 9,
      label: 'Singapore',
    },
    {
      value: 10,
      label: 'United Arab Emirates',
    },
    {
      value: 11,
      label: 'Saudi Arabia',
    },
    {
      value: 12,
      label: 'South Africa',
    },
    {
      value: 13,
      label: 'Brazil',
    },
    {
      value: 14,
      label: 'China',
    },
    {
      value: 15,
      label: 'New Zealand',
    },
  ],
};

export const STATE_RESPONSE = {
  success: true,
  message: 'State list fetched successfully.',
  data: [
    // India
    {
      value: 101,
      countryId: 1,
      label: 'Maharashtra',
    },
    {
      value: 102,
      countryId: 1,
      label: 'Gujarat',
    },
    {
      value: 103,
      countryId: 1,
      label: 'Karnataka',
    },
    {
      value: 104,
      countryId: 1,
      label: 'Tamil Nadu',
    },
    {
      value: 105,
      countryId: 1,
      label: 'Uttar Pradesh',
    },
    {
      value: 106,
      countryId: 1,
      label: 'Rajasthan',
    },

    // United States
    {
      value: 201,
      countryId: 2,
      label: 'California',
    },
    {
      value: 202,
      countryId: 2,
      label: 'Texas',
    },
    {
      value: 203,
      countryId: 2,
      label: 'Florida',
    },
    {
      value: 204,
      countryId: 2,
      label: 'New York',
    },

    // United Kingdom
    {
      value: 301,
      countryId: 3,
      label: 'England',
    },
    {
      value: 302,
      countryId: 3,
      label: 'Scotland',
    },
    {
      value: 303,
      countryId: 3,
      label: 'Wales',
    },
    {
      value: 304,
      countryId: 3,
      label: 'Northern Ireland',
    },

    // Canada
    {
      value: 401,
      countryId: 4,
      label: 'Ontario',
    },
    {
      value: 402,
      countryId: 4,
      label: 'Quebec',
    },
    {
      value: 403,
      countryId: 4,
      label: 'British Columbia',
    },

    // Australia
    {
      value: 501,
      countryId: 5,
      label: 'New South Wales',
    },
    {
      value: 502,
      countryId: 5,
      label: 'Victoria',
    },
    {
      value: 503,
      countryId: 5,
      label: 'Queensland',
    },

    // Germany
    {
      value: 601,
      countryId: 6,
      label: 'Bavaria',
    },
    {
      value: 602,
      countryId: 6,
      label: 'Berlin',
    },

    // France
    {
      value: 701,
      countryId: 7,
      label: 'Île-de-France',
    },
    {
      value: 702,
      countryId: 7,
      label: 'Normandy',
    },

    // Japan
    {
      value: 801,
      countryId: 8,
      label: 'Tokyo',
    },
    {
      value: 802,
      countryId: 8,
      label: 'Osaka',
    },

    // Singapore
    {
      value: 901,
      countryId: 9,
      label: 'Central Region',
    },

    // United Arab Emirates
    {
      value: 1001,
      countryId: 10,
      label: 'Dubai',
    },
    {
      value: 1002,
      countryId: 10,
      label: 'Abu Dhabi',
    },

    // Saudi Arabia
    {
      value: 1101,
      countryId: 11,
      label: 'Riyadh',
    },
    {
      value: 1102,
      countryId: 11,
      label: 'Makkah',
    },

    // South Africa
    {
      value: 1201,
      countryId: 12,
      label: 'Gauteng',
    },
    {
      value: 1202,
      countryId: 12,
      label: 'Western Cape',
    },

    // Brazil
    {
      value: 1301,
      countryId: 13,
      label: 'São Paulo',
    },
    {
      value: 1302,
      countryId: 13,
      label: 'Rio de Janeiro',
    },

    // China
    {
      value: 1401,
      countryId: 14,
      label: 'Beijing',
    },
    {
      value: 1402,
      countryId: 14,
      label: 'Shanghai',
    },

    // New Zealand
    {
      value: 1501,
      countryId: 15,
      label: 'Auckland',
    },
    {
      value: 1502,
      countryId: 15,
      label: 'Wellington',
    },
  ],
};
