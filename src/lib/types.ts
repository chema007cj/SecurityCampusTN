// SafeCampus TN - Type Definitions

export type UserStatus = 'pending' | 'verified' | 'suspended';

export type AlertType = 'harassment' | 'lighting' | 'animal' | 'suspicious' | 'other';

export type TripStatus = 'scheduled' | 'active' | 'completed' | 'cancelled';

export interface Campus {
  id: string;
  name: string;
  city: string;
  map_url?: string;
  exit_schedules: ExitSchedule[];
  emergency_numbers: EmergencyNumber[];
  coordinates: { lat: number; lng: number };
  created_at: string;
}

export interface ExitSchedule {
  day: string;
  times: string[];
}

export interface EmergencyNumber {
  label: string;
  number: string;
}

export interface Profile {
  id: string;
  full_name: string;
  phone_number: string;
  campus_id: string | null;
  student_card_url?: string;
  status: UserStatus;
  created_at: string;
}

export interface EmergencyContact {
  id: string;
  student_id: string;
  contact_name: string;
  contact_phone: string;
  created_at: string;
}

export interface SafetyAlert {
  id: string;
  reporter_id: string;
  reporter_name?: string;
  latitude: number;
  longitude: number;
  type: AlertType;
  description?: string;
  created_at: string;
  expires_at: string;
}

export interface Trip {
  id: string;
  creator_id: string;
  creator_name?: string;
  campus_id: string;
  campus_name?: string;
  departure_time: string;
  route_description: string;
  max_participants: number;
  current_participants?: number;
  status: TripStatus;
  created_at: string;
  members?: Profile[];
}

export interface TripMember {
  trip_id: string;
  student_id: string;
  joined_at: string;
}

export const ALERT_TYPES: { value: AlertType; label: string; icon: string; color: string }[] = [
  { value: 'harassment', label: 'Harcèlement', icon: '⚠️', color: '#ef4444' },
  { value: 'lighting', label: 'Éclairage défaillant', icon: '💡', color: '#f59e0b' },
  { value: 'animal', label: 'Animal errant / Attaque', icon: '🐕', color: '#f97316' },
  { value: 'suspicious', label: 'Présence suspecte', icon: '👁️', color: '#8b5cf6' },
  { value: 'other', label: 'Autre danger', icon: '🚨', color: '#64748b' },
];

export const ALERT_COLORS: Record<AlertType, string> = {
  harassment: '#ef4444',
  lighting: '#f59e0b',
  animal: '#f97316',
  suspicious: '#8b5cf6',
  other: '#64748b',
};
