// SafeCampus TN - Mock Data for Demo Mode
import { Campus, SafetyAlert, Trip, Profile } from './types';

export const MOCK_CAMPUSES: Campus[] = [
  {
    id: 'campus-insat',
    name: 'INSAT - Institut National des Sciences Appliquées et de Technologie',
    city: 'Tunis',
    coordinates: { lat: 36.8443, lng: 10.1956 },
    exit_schedules: [
      { day: 'Lundi-Vendredi', times: ['12:30', '14:00', '17:30', '18:30', '20:00'] },
      { day: 'Samedi', times: ['12:30', '14:00', '17:00'] },
    ],
    emergency_numbers: [
      { label: 'Police Nationale', number: '197' },
      { label: 'SAMU', number: '190' },
      { label: 'Sécurité Campus INSAT', number: '+216 71 703 809' },
      { label: 'SOS Femmes', number: '+216 71 780 177' },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: 'campus-esprit',
    name: 'ESPRIT - École Supérieure Privée d\'Ingénierie et de Technologie',
    city: 'Tunis',
    coordinates: { lat: 36.8981, lng: 10.1870 },
    exit_schedules: [
      { day: 'Lundi-Vendredi', times: ['13:00', '17:00', '19:00', '21:00'] },
      { day: 'Samedi', times: ['13:00', '17:00'] },
    ],
    emergency_numbers: [
      { label: 'Police Nationale', number: '197' },
      { label: 'SAMU', number: '190' },
      { label: 'Sécurité ESPRIT', number: '+216 71 123 456' },
      { label: 'SOS Femmes', number: '+216 71 780 177' },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: 'campus-fst',
    name: 'FST - Faculté des Sciences de Tunis',
    city: 'Tunis',
    coordinates: { lat: 36.8320, lng: 10.1647 },
    exit_schedules: [
      { day: 'Lundi-Vendredi', times: ['12:00', '14:00', '17:00', '18:30', '19:30'] },
      { day: 'Samedi', times: ['12:00', '14:00'] },
    ],
    emergency_numbers: [
      { label: 'Police Nationale', number: '197' },
      { label: 'SAMU', number: '190' },
      { label: 'Sécurité Campus El Manar', number: '+216 71 872 600' },
      { label: 'SOS Femmes', number: '+216 71 780 177' },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: 'campus-enit',
    name: 'ENIT - École Nationale d\'Ingénieurs de Tunis',
    city: 'Tunis',
    coordinates: { lat: 36.8390, lng: 10.1608 },
    exit_schedules: [
      { day: 'Lundi-Vendredi', times: ['13:00', '17:00', '18:30', '20:30'] },
      { day: 'Samedi', times: ['13:00', '17:00'] },
    ],
    emergency_numbers: [
      { label: 'Police Nationale', number: '197' },
      { label: 'SAMU', number: '190' },
      { label: 'Sécurité ENIT', number: '+216 71 874 700' },
      { label: 'SOS Femmes', number: '+216 71 780 177' },
    ],
    created_at: new Date().toISOString(),
  },
];

// Generate expiry timestamp 5 hours from now
const inFiveHours = (hoursFromNow: number = 0) => {
  const d = new Date();
  d.setHours(d.getHours() + hoursFromNow);
  return d.toISOString();
};

const recentPast = (minutesAgo: number) => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutesAgo);
  return d.toISOString();
};

export const MOCK_ALERTS: SafetyAlert[] = [
  {
    id: 'alert-1',
    reporter_id: 'mock-user-1',
    reporter_name: 'Étudiante INSAT',
    latitude: 36.8410,
    longitude: 10.1930,
    type: 'harassment',
    description: 'Harcèlement verbal près de l\'arrêt de métro Monfleury',
    created_at: recentPast(45),
    expires_at: inFiveHours(4),
  },
  {
    id: 'alert-2',
    reporter_id: 'mock-user-2',
    reporter_name: 'Étudiante FST',
    latitude: 36.8350,
    longitude: 10.1670,
    type: 'lighting',
    description: 'Lampadaires hors service sur le chemin de la cité universitaire',
    created_at: recentPast(120),
    expires_at: inFiveHours(3),
  },
  {
    id: 'alert-3',
    reporter_id: 'mock-user-3',
    reporter_name: 'Étudiante ESPRIT',
    latitude: 36.8960,
    longitude: 10.1850,
    type: 'animal',
    description: 'Meute de chiens errants agressifs devant l\'entrée ESPRIT',
    created_at: recentPast(30),
    expires_at: inFiveHours(4),
  },
  {
    id: 'alert-4',
    reporter_id: 'mock-user-4',
    reporter_name: 'Étudiante ENIT',
    latitude: 36.8370,
    longitude: 10.1590,
    type: 'suspicious',
    description: 'Individu suspect stationnant depuis plus d\'une heure à proximité',
    created_at: recentPast(75),
    expires_at: inFiveHours(3),
  },
];

export const MOCK_TRIPS: Trip[] = [
  {
    id: 'trip-1',
    creator_id: 'mock-user-5',
    creator_name: 'Amira B.',
    campus_id: 'campus-insat',
    campus_name: 'INSAT',
    departure_time: (() => {
      const d = new Date();
      d.setHours(18, 30, 0, 0);
      return d.toISOString();
    })(),
    route_description: 'INSAT → Métro Monfleury → Arrêt Ben Arous → Résidence El Hayat',
    max_participants: 4,
    current_participants: 2,
    status: 'scheduled',
    created_at: recentPast(15),
  },
  {
    id: 'trip-2',
    creator_id: 'mock-user-6',
    creator_name: 'Sana K.',
    campus_id: 'campus-insat',
    campus_name: 'INSAT',
    departure_time: (() => {
      const d = new Date();
      d.setHours(20, 0, 0, 0);
      return d.toISOString();
    })(),
    route_description: 'INSAT → Bus ligne 19 → Place Barcelone → Métro → La Marsa',
    max_participants: 3,
    current_participants: 1,
    status: 'scheduled',
    created_at: recentPast(60),
  },
  {
    id: 'trip-3',
    creator_id: 'mock-user-7',
    creator_name: 'Yasmine M.',
    campus_id: 'campus-fst',
    campus_name: 'FST',
    departure_time: (() => {
      const d = new Date();
      d.setHours(17, 30, 0, 0);
      return d.toISOString();
    })(),
    route_description: 'FST El Manar → Cité Universitaire → Ariana',
    max_participants: 4,
    current_participants: 3,
    status: 'scheduled',
    created_at: recentPast(90),
  },
];
