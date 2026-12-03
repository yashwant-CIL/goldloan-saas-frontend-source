
export interface State {
  id: number;
  country: string;
  state_name: string;
  state_iso_code: string;
  state_code: number;
  status: boolean;
  gst_numeric_code: number;
  created_by?: string;

  created_on?: string;

  last_updated_by?: string;

  last_updated_on?: string;
  actions?: unknown;
}

export interface StateForm {
  country: string;
  State_Name: string;
  state_iso_code: string;
  state_code: number;
  status: boolean;
}

export interface TableColumn {
  key: keyof State | 'actions';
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

export const State_RESPONSE = {
  success: true,
  message: 'State list fetched successfully.',
  data: [
    // Hindu
    {
      value: 101,
      religionId: 1,
      //   code: 'BRAHMIN',
      label: 'Brahmin',
      //   status: 'ACTIVE'
    },
    {
      value: 102,
      religionId: 1,
      //   code: 'KSHATRIYA',
      label: 'Kshatriya',
      //   status: 'ACTIVE'
    },
    {
      value: 103,
      religionId: 1,
      //   code: 'VAISHYA',
      label: 'Vaishya',
      //   status: 'ACTIVE'
    },
    {
      value: 104,
      religionId: 1,
      //   code: 'SHUDRA',
      label: 'Shudra',
      //   status: 'ACTIVE'
    },
    {
      value: 105,
      religionId: 1,
      //   code: 'SC',
      label: 'Scheduled State (SC)',
      //   status: 'ACTIVE'
    },
    {
      value: 106,
      religionId: 1,
      //   /code: 'ST',
      label: 'Scheduled Tribe (ST)',
      //   status: 'ACTIVE'
    },
    {
      value: 107,
      religionId: 1,
      //   code: 'OBC',
      label: 'Other Backward Class (OBC)',
      //   status: 'ACTIVE'
    },

    // Muslim
    {
      value: 201,
      religionId: 2,
      //   code: 'SUNNI',
      label: 'Sunni',
      //   status: 'ACTIVE'
    },
    {
      value: 202,
      religionId: 2,
      //   code: 'SHIA',
      label: 'Shia',
      //   status: 'ACTIVE'
    },
    {
      value: 203,
      religionId: 2,
      //   code: 'PATHAN',
      label: 'Pathan',
      //   status: 'ACTIVE'
    },
    {
      value: 204,
      religionId: 2,
      //   code: 'SAYYED',
      label: 'Sayyed',
      //   status: 'ACTIVE'
    },

    // Christian
    {
      value: 301,
      religionId: 3,
      //   code: 'ROMAN_CATHOLIC',
      label: 'Roman Catholic',
      //   status: 'ACTIVE'
    },
    {
      value: 302,
      religionId: 3,
      //   code: 'PROTESTANT',
      label: 'Protestant',
      //   status: 'ACTIVE'
    },
    {
      value: 303,
      religionId: 3,
      //   code: 'ORTHODOX',
      label: 'Orthodox',
      //   status: 'ACTIVE'
    },

    // Sikh
    {
      value: 401,
      religionId: 4,
      //   code: 'JAT_SIKH',
      label: 'Jat Sikh',
      //   status: 'ACTIVE'
    },
    {
      value: 402,
      religionId: 4,
      //   code: 'KHATRI',
      label: 'Khatri',
      //   status: 'ACTIVE'
    },

    // Buddhist
    {
      value: 501,
      religionId: 5,
      //   code: 'NAV_BUDDHIST',
      label: 'Nav Buddhist',
      //   status: 'ACTIVE'
    },

    // Jain
    {
      value: 601,
      religionId: 6,
      //   code: 'DIGAMBAR',
      label: 'Digambar',
      //   status: 'ACTIVE'
    },
    {
      value: 602,
      religionId: 6,
      //   code: 'SHWETAMBAR',
      label: 'Shwetambar',
      //   status: 'ACTIVE'
    },
  ],
};
