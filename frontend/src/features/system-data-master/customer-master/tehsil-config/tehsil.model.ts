
export interface Tehsil {
  id: number;

  country: string;
  state: string;
  district: string;
  tehsil_name: string;

  tehsil_code: string;

  status: boolean;

  created_by?: string;

  created_on?: string;

  last_updated_by?: string;

  last_updated_on?: string;
  actions?: unknown;
}

// export interface CasteForm {
//   religion_name: string;
//   religion_label: string;
//   system_code: string;
//   status: boolean;
// }

export interface TableColumn {
  key: keyof Tehsil | 'actions';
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

export const DISTRICT_RESPONSE = {
  success: true,
  message: 'District list fetched successfully.',
  data: [
    // Maharashtra
    {
      value: 10001,
      stateId: 101,
      label: 'Pune',
    },
    {
      value: 10002,
      stateId: 101,
      label: 'Mumbai',
    },
    {
      value: 10003,
      stateId: 101,
      label: 'Nagpur',
    },
    {
      value: 10004,
      stateId: 101,
      label: 'Nashik',
    },

    // Gujarat
    {
      value: 10101,
      stateId: 102,
      label: 'Ahmedabad',
    },
    {
      value: 10102,
      stateId: 102,
      label: 'Surat',
    },
    {
      value: 10103,
      stateId: 102,
      label: 'Vadodara',
    },

    // Karnataka
    {
      value: 10201,
      stateId: 103,
      label: 'Bengaluru',
    },
    {
      value: 10202,
      stateId: 103,
      label: 'Mysuru',
    },
    {
      value: 10203,
      stateId: 103,
      label: 'Hubballi',
    },

    // Tamil Nadu
    {
      value: 10301,
      stateId: 104,
      label: 'Chennai',
    },
    {
      value: 10302,
      stateId: 104,
      label: 'Coimbatore',
    },
    {
      value: 10303,
      stateId: 104,
      label: 'Madurai',
    },

    // Uttar Pradesh
    {
      value: 10401,
      stateId: 105,
      label: 'Lucknow',
    },
    {
      value: 10402,
      stateId: 105,
      label: 'Kanpur',
    },
    {
      value: 10403,
      stateId: 105,
      label: 'Varanasi',
    },

    // Rajasthan
    {
      value: 10501,
      stateId: 106,
      label: 'Jaipur',
    },
    {
      value: 10502,
      stateId: 106,
      label: 'Jodhpur',
    },

    // California
    {
      value: 20001,
      stateId: 201,
      label: 'Los Angeles',
    },
    {
      value: 20002,
      stateId: 201,
      label: 'San Diego',
    },
    {
      value: 20003,
      stateId: 201,
      label: 'San Francisco',
    },

    // Texas
    {
      value: 20101,
      stateId: 202,
      label: 'Houston',
    },
    {
      value: 20102,
      stateId: 202,
      label: 'Dallas',
    },
    {
      value: 20103,
      stateId: 202,
      label: 'Austin',
    },

    // Florida
    {
      value: 20201,
      stateId: 203,
      label: 'Miami',
    },
    {
      value: 20202,
      stateId: 203,
      label: 'Orlando',
    },

    // New York
    {
      value: 20301,
      stateId: 204,
      label: 'New York City',
    },
    {
      value: 20302,
      stateId: 204,
      label: 'Buffalo',
    },

    // England
    {
      value: 30001,
      stateId: 301,
      label: 'Greater London',
    },
    {
      value: 30002,
      stateId: 301,
      label: 'Manchester',
    },

    // Scotland
    {
      value: 30101,
      stateId: 302,
      label: 'Edinburgh',
    },
    {
      value: 30102,
      stateId: 302,
      label: 'Glasgow',
    },

    // Ontario
    {
      value: 40001,
      stateId: 401,
      label: 'Toronto',
    },
    {
      value: 40002,
      stateId: 401,
      label: 'Ottawa',
    },

    // Quebec
    {
      value: 40101,
      stateId: 402,
      label: 'Montreal',
    },
    {
      value: 40102,
      stateId: 402,
      label: 'Quebec City',
    },

    // New South Wales
    {
      value: 50001,
      stateId: 501,
      label: 'Sydney',
    },
    {
      value: 50002,
      stateId: 501,
      label: 'Newcastle',
    },

    // Victoria
    {
      value: 50101,
      stateId: 502,
      label: 'Melbourne',
    },
    {
      value: 50102,
      stateId: 502,
      label: 'Geelong',
    },

    // Bavaria
    {
      value: 60001,
      stateId: 601,
      label: 'Munich',
    },

    // Berlin
    {
      value: 60101,
      stateId: 602,
      label: 'Berlin',
    },

    // Île-de-France
    {
      value: 70001,
      stateId: 701,
      label: 'Paris',
    },

    // Tokyo
    {
      value: 80001,
      stateId: 801,
      label: 'Shinjuku',
    },
    {
      value: 80002,
      stateId: 801,
      label: 'Shibuya',
    },

    // Osaka
    {
      value: 80101,
      stateId: 802,
      label: 'Kita',
    },
    {
      value: 80102,
      stateId: 802,
      label: 'Naniwa',
    },

    // Central Region (Singapore)
    {
      value: 90001,
      stateId: 901,
      label: 'Downtown Core',
    },

    // Dubai
    {
      value: 100001,
      stateId: 1001,
      label: 'Deira',
    },
    {
      value: 100002,
      stateId: 1001,
      label: 'Bur Dubai',
    },

    // Abu Dhabi
    {
      value: 100101,
      stateId: 1002,
      label: 'Al Ain',
    },

    // Riyadh
    {
      value: 110001,
      stateId: 1101,
      label: 'Olaya',
    },

    // Makkah
    {
      value: 110101,
      stateId: 1102,
      label: 'Jeddah',
    },

    // Gauteng
    {
      value: 120001,
      stateId: 1201,
      label: 'Johannesburg',
    },
    {
      value: 120002,
      stateId: 1201,
      label: 'Pretoria',
    },

    // Western Cape
    {
      value: 120101,
      stateId: 1202,
      label: 'Cape Town',
    },

    // São Paulo
    {
      value: 130001,
      stateId: 1301,
      label: 'Campinas',
    },

    // Rio de Janeiro
    {
      value: 130101,
      stateId: 1302,
      label: 'Niterói',
    },

    // Beijing
    {
      value: 140001,
      stateId: 1401,
      label: 'Chaoyang',
    },

    // Shanghai
    {
      value: 140101,
      stateId: 1402,
      label: 'Pudong',
    },

    // Auckland
    {
      value: 150001,
      stateId: 1501,
      label: 'Manukau',
    },

    // Wellington
    {
      value: 150101,
      stateId: 1502,
      label: 'Lower Hutt',
    },
  ],
};
