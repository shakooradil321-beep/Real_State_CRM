export type Stage = 'new_lead' | 'visit' | 'negotiation' | 'closed';

export type PropertyType = 'House' | 'Apartment' | 'Plot' | 'Commercial' | 'Office';

export interface Deal {
  id: string;
  user_id: string;
  client_name: string;
  phone: string;
  budget: number;
  area: string;
  property_type: PropertyType;
  stage: Stage;
  notes: string | null;
  followup_date: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
}

export type DealInsert = Omit<Deal, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'closed_at'>;

export type DealUpdate = Partial<Omit<Deal, 'id' | 'user_id' | 'created_at'>>;

export interface StageConfig {
  id: Stage;
  label: string;
  color: string;
  headerColor: string;
  borderColor: string;
  badgeColor: string;
}

export const STAGE_CONFIG: Record<Stage, StageConfig> = {
  new_lead: {
    id: 'new_lead',
    label: 'New Lead',
    color: 'bg-blue-50',
    headerColor: 'text-blue-800',
    borderColor: 'border-blue-200',
    badgeColor: 'bg-blue-100 text-blue-800',
  },
  visit: {
    id: 'visit',
    label: 'Visit Scheduled',
    color: 'bg-amber-50',
    headerColor: 'text-amber-800',
    borderColor: 'border-amber-200',
    badgeColor: 'bg-amber-100 text-amber-800',
  },
  negotiation: {
    id: 'negotiation',
    label: 'Negotiation',
    color: 'bg-orange-50',
    headerColor: 'text-orange-800',
    borderColor: 'border-orange-200',
    badgeColor: 'bg-orange-100 text-orange-800',
  },
  closed: {
    id: 'closed',
    label: 'Closed',
    color: 'bg-green-50',
    headerColor: 'text-green-800',
    borderColor: 'border-green-200',
    badgeColor: 'bg-green-100 text-green-800',
  },
};

export const STAGES: Stage[] = ['new_lead', 'visit', 'negotiation', 'closed'];

export const KARACHI_AREAS = [
  'DHA Phase 1',
  'DHA Phase 2',
  'DHA Phase 4',
  'DHA Phase 5',
  'DHA Phase 6',
  'DHA Phase 7',
  'DHA Phase 8',
  'Bahria Town',
  'Bahria Town Karachi 2',
  'Clifton',
  'Bath Island',
  'Boat Basin',
  'PECHS',
  'Gulshan-e-Iqbal',
  'Gulistan-e-Johar',
  'Nazimabad',
  'North Nazimabad',
  'Scheme 33',
  'Scheme 45',
  'KDA Scheme 1',
  'Korangi',
  'Landhi',
  'Malir',
  'Surjani Town',
  'Buffer Zone',
  'New Karachi',
  'Federal B Area',
  'Liaquatabad',
  'Saddar',
  'Garden',
  'Lyari',
  'Orangi Town',
  'Other',
] as const;

export const PROPERTY_TYPES: PropertyType[] = [
  'House',
  'Apartment',
  'Plot',
  'Commercial',
  'Office',
];

export interface AuthUser {
  id: string;
  email: string;
}

export interface FollowUpItem {
  deal: Deal;
  status: 'overdue' | 'today' | 'upcoming';
  daysUntil: number;
}

export interface DealStats {
  totalActive: number;
  newLeads: number;
  visits: number;
  negotiations: number;
  closedThisMonth: number;
}
