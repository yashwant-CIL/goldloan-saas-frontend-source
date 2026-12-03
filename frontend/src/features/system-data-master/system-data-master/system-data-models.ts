export interface MasterCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  metricValue: number;
  metricLabel: string;
  theme: 'blue' | 'emerald' | 'purple' | 'orange' | 'indigo' | 'pink'; // Added simple theme key
}

export interface MasterGroup {
  category: string;
  items: MasterCard[];
}
