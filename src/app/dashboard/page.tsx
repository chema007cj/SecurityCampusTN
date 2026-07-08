'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { SafetyAlert, Trip, AlertType, ALERT_TYPES } from '../../lib/types';
import { MOCK_ALERTS, MOCK_TRIPS } from '../../lib/mockData';
import dynamic from 'next/dynamic';

// Load map client-side only (Leaflet requires window)
const DangerMap = dynamic(() => import('../../components/DangerMap'), {
  ssr: false,
  loading: () => (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-secondary)', borderRadius: 16,
      flexDirection: 'column', gap: 12,
    }}>
      <div style={{ fontSize: 32 }}>🗺️</div>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Chargement de la carte...</p>
    </div>
  ),
});

type ActiveTab = 'map' | 'trips' | 'emergency' | 'profile';

// SOS States
type SosState = 'idle' | 'counting' | 'triggered';

export default function Dashboard() {
  const router = useRouter();
  const { user, profile, campuses, signOut, isMock } = useAuth();

  const [activeTab, setActiveTab] = useState<ActiveTab>('map');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Map state
  const [alerts, setAlerts] = useState<SafetyAlert[]>([]);
  const [alertFilter, setAlertFilter] = useState<string>('all');
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportCoords, setReportCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [reportType, setReportType] = useState<AlertType>('harassment');
  const [reportDesc, setReportDesc] = useState('');

  // Trips state
  const [trips, setTrips] = useState<Trip[]>([]);
  const [showTripForm, setShowTripForm] = useState(false);
  const [newTripRoute, setNewTripRoute] = useState('');
  const [newTripTime, setNewTripTime] = useState('');
  const [newTripMax, setNewTripMax] = useState(4);

  // SOS state
  const [sosState, setSosState] = useState<SosState>('idle');
  const [sosCountdown, setSosCountdown] = useState(5);
  const sosTimerRef = useRef<NodeJS.Timeout | null>(null);
  const sosIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Auto theme based on time of day
  useEffect(() => {
    const hour = new Date().getHours();
    setTheme(hour >= 7 && hour < 19 ? 'light' : 'dark');
  }, []);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Auth guard
  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (profile?.status === 'pending') { router.push('/pending'); return; }
  }, [user, profile, router]);

  // Load data
  useEffect(() => {
    if (isMock) {
      // Filter out expired alerts
      const now = new Date();
      const validAlerts = MOCK_ALERTS.filter(a => new Date(a.expires_at) > now);
      setAlerts(validAlerts);

      // Filter trips for this campus
      const campusTrips = MOCK_TRIPS.filter(t => t.campus_id === profile?.campus_id);
      setTrips(campusTrips.length > 0 ? campusTrips : MOCK_TRIPS);
    }
  }, [isMock, profile?.campus_id]);

  // SOS Logic
  const triggerSOS = () => {
    if (sosState !== 'idle') return;
    setSosState('counting');
    setSosCountdown(5);

    sosIntervalRef.current = setInterval(() => {
      setSosCountdown(prev => {
        if (prev <= 1) {
          clearInterval(sosIntervalRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    sosTimerRef.current = setTimeout(() => {
      setSosState('triggered');
      clearInterval(sosIntervalRef.current!);
      // In production: trigger Twilio call to emergency contacts
    }, 5000);
  };

  const cancelSOS = () => {
    clearTimeout(sosTimerRef.current!);
    clearInterval(sosIntervalRef.current!);
    setSosState('idle');
    setSosCountdown(5);
  };

  // Report Alert
  const handleMapClick = (lat: number, lng: number) => {
    setReportCoords({ lat, lng });
    setShowReportForm(true);
  };

  const submitReport = () => {
    if (!reportCoords) return;
    const newAlert: SafetyAlert = {
      id: `alert-${Date.now()}`,
      reporter_id: user?.id || 'anon',
      reporter_name: profile?.full_name || 'Étudiante',
      latitude: reportCoords.lat,
      longitude: reportCoords.lng,
      type: reportType,
      description: reportDesc,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 5 * 3600 * 1000).toISOString(),
    };
    setAlerts(prev => [newAlert, ...prev]);
    setShowReportForm(false);
    setReportCoords(null);
    setReportDesc('');
  };

  // Create Trip
  const submitTrip = () => {
    if (!newTripRoute || !newTripTime) return;
    const newTrip: Trip = {
      id: `trip-${Date.now()}`,
      creator_id: user?.id || 'anon',
      creator_name: profile?.full_name || 'Étudiante',
      campus_id: profile?.campus_id || '',
      campus_name: campuses.find(c => c.id === profile?.campus_id)?.name?.split(' - ')[0] || '',
      departure_time: new Date(`${new Date().toDateString()} ${newTripTime}`).toISOString(),
      route_description: newTripRoute,
      max_participants: newTripMax,
      current_participants: 1,
      status: 'scheduled',
      created_at: new Date().toISOString(),
    };
    setTrips(prev => [newTrip, ...prev]);
    setShowTripForm(false);
    setNewTripRoute('');
    setNewTripTime('');
  };

  const campus = campuses.find(c => c.id === profile?.campus_id);
  const mapCenter: [number, number] = campus?.coordinates
    ? [campus.coordinates.lat, campus.coordinates.lng]
    : [36.8443, 10.1956]; // INSAT as default

  const handleLogout = async () => { await signOut(); router.push('/'); };

  if (!user || !profile) return null;

  const navItems: { tab: ActiveTab; icon: string; label: string }[] = [
    { tab: 'map', icon: '🗺️', label: 'Carte' },
    { tab: 'trips', icon: '👯‍♀️', label: 'Trajets' },
    { tab: 'emergency', icon: '📞', label: 'Urgences' },
    { tab: 'profile', icon: '👤', label: 'Profil' },
  ];

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '11px 14px',
    background: 'var(--bg-primary)', border: '1px solid var(--border)',
    borderRadius: 10, color: 'var(--text-primary)', fontSize: 14, outline: 'none',
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column' }}>

      {/* Top Header */}
      <header style={{
        background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)',
        padding: '0 20px', height: 60, position: 'sticky', top: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 20 }}>🛡️</span>
          <div>
            <span style={{ fontWeight: 800, fontSize: 15 }}>SafeCampus TN</span>
            {campus && (
              <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', lineHeight: 1.2 }}>
                {campus.name.split(' - ')[0]}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Demo mode badge */}
          {isMock && (
            <span style={{
              fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20,
              background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
              color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.06em',
            }}>DÉMO</span>
          )}
          {/* Theme toggle */}
          <button
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            style={{
              width: 34, height: 34, borderRadius: 8,
              background: 'var(--bg-primary)', border: '1px solid var(--border)',
              cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            title={theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button onClick={handleLogout} style={{
            fontSize: 12, padding: '6px 12px', borderRadius: 8,
            background: 'none', border: '1px solid var(--border)',
            color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: 600,
          }}>
            Déco.
          </button>
        </div>
      </header>

      {/* SOS OVERLAY — Counting down */}
      {(sosState === 'counting' || sosState === 'triggered') && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: sosState === 'triggered' ? 'rgba(239,68,68,0.97)' : 'rgba(15,23,42,0.95)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 24,
        }}>
          {sosState === 'counting' ? (
            <>
              <div style={{ position: 'relative', width: 160, height: 160 }}>
                <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(239,68,68,0.2)" strokeWidth="8" />
                  <circle
                    cx="80" cy="80" r="70" fill="none"
                    stroke="#ef4444" strokeWidth="8"
                    strokeDasharray="440"
                    strokeDashoffset={440 * (1 - sosCountdown / 5)}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 1s linear' }}
                  />
                </svg>
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ fontSize: 48, fontWeight: 900, color: '#ef4444', lineHeight: 1 }}>{sosCountdown}</span>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>secondes</span>
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: 'white', marginBottom: 8 }}>
                  🚨 Alerte SOS en cours...
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>
                  Vos gardiens seront contactés automatiquement.
                </p>
              </div>
              <button onClick={cancelSOS} style={{
                padding: '14px 40px', borderRadius: 12, fontSize: 16, fontWeight: 800,
                background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.4)',
                color: 'white', cursor: 'pointer', transition: 'all 0.2s',
              }}>
                ✕ Annuler (Fausse alerte)
              </button>
            </>
          ) : (
            <>
              <div style={{ fontSize: 72 }}>🚨</div>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: 26, fontWeight: 900, color: 'white', marginBottom: 12 }}>
                  Alerte SOS déclenchée !
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15, lineHeight: 1.6, maxWidth: 320 }}>
                  Vos contacts d'urgence ont été notifiés avec votre position GPS actuelle.
                </p>
              </div>
              <button onClick={() => setSosState('idle')} style={{
                padding: '14px 40px', borderRadius: 12, fontSize: 16, fontWeight: 800,
                background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.5)',
                color: 'white', cursor: 'pointer',
              }}>
                Je suis en sécurité
              </button>
            </>
          )}
        </div>
      )}

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* MAP TAB */}
        {activeTab === 'map' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
            {/* Filter bar */}
            <div style={{
              padding: '10px 16px', background: 'var(--bg-secondary)',
              borderBottom: '1px solid var(--border)',
              display: 'flex', gap: 8, overflowX: 'auto',
              scrollbarWidth: 'none',
            }}>
              <button
                onClick={() => setAlertFilter('all')}
                style={{
                  padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                  cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s',
                  background: alertFilter === 'all' ? '#7c3aed' : 'var(--bg-primary)',
                  color: alertFilter === 'all' ? 'white' : 'var(--text-secondary)',
                  border: alertFilter === 'all' ? '1px solid #7c3aed' : '1px solid var(--border)',
                }}
              >
                🗺️ Tous ({alerts.length})
              </button>
              {ALERT_TYPES.map(type => {
                const count = alerts.filter(a => a.type === type.value).length;
                const isActive = alertFilter === type.value;
                return (
                  <button key={type.value}
                    onClick={() => setAlertFilter(type.value)}
                    style={{
                      padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                      cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s',
                      background: isActive ? type.color : 'var(--bg-primary)',
                      color: isActive ? 'white' : 'var(--text-secondary)',
                      border: isActive ? `1px solid ${type.color}` : '1px solid var(--border)',
                    }}
                  >
                    {type.icon} {type.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* Map container */}
            <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
              <DangerMap
                alerts={alerts}
                center={mapCenter}
                zoom={14}
                activeFilter={alertFilter}
                onMapClick={handleMapClick}
              />

              {/* Report tip */}
              {!showReportForm && (
                <div style={{
                  position: 'absolute', top: 12, right: 12, zIndex: 10,
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 10, padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                }}>
                  📍 Cliquez sur la carte pour signaler
                </div>
              )}
            </div>

            {/* Report Form Modal */}
            {showReportForm && (
              <div style={{
                position: 'fixed', inset: 0, zIndex: 200,
                background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
                display: 'flex', alignItems: 'flex-end',
              }}>
                <div style={{
                  width: '100%', background: 'var(--bg-card)',
                  borderRadius: '20px 20px 0 0', padding: '28px 24px',
                  border: '1px solid var(--border)',
                  animation: 'slide-up 0.3s ease',
                }}>
                  <h3 style={{ fontSize: 17, fontWeight: 800, marginBottom: 18 }}>
                    🚨 Signaler un danger
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                    {ALERT_TYPES.map(type => (
                      <button key={type.value}
                        onClick={() => setReportType(type.value)}
                        style={{
                          padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: 8,
                          background: reportType === type.value ? `${type.color}20` : 'var(--bg-primary)',
                          border: `1px solid ${reportType === type.value ? type.color : 'var(--border)'}`,
                          color: reportType === type.value ? type.color : 'var(--text-secondary)',
                          fontWeight: 600, fontSize: 13, transition: 'all 0.15s',
                        }}
                      >
                        <span>{type.icon}</span> {type.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    placeholder="Description (optionnel) — ex: 3 chiens errants devant l'entrée..."
                    value={reportDesc}
                    onChange={e => setReportDesc(e.target.value)}
                    rows={2}
                    style={{ ...inputStyle, resize: 'none', marginBottom: 14 }}
                  />
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => setShowReportForm(false)} className="sc-btn-secondary" style={{ flex: 1 }}>
                      Annuler
                    </button>
                    <button onClick={submitReport} className="sc-btn-primary" style={{ flex: 2 }}>
                      📍 Confirmer le signalement
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TRIPS TAB */}
        {activeTab === 'trips' && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px' }}>
            <div style={{ maxWidth: 640, margin: '0 auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800 }}>👯‍♀️ Co-piétonnage</h2>
                <button onClick={() => setShowTripForm(!showTripForm)} className="sc-btn-primary" style={{ padding: '8px 16px', fontSize: 13 }}>
                  {showTripForm ? '✕ Fermer' : '+ Proposer un trajet'}
                </button>
              </div>

              {/* Campus filter info */}
              <div style={{
                padding: '10px 14px', background: 'rgba(124,58,237,0.08)',
                border: '1px solid rgba(124,58,237,0.2)', borderRadius: 10,
                fontSize: 13, color: '#a78bfa', marginBottom: 20,
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <span>🏫</span>
                <span>Trajets depuis : <strong>{campus?.name?.split(' - ')[0] || 'Votre campus'}</strong></span>
              </div>

              {/* Trip Form */}
              {showTripForm && (
                <div style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 16, padding: '20px', marginBottom: 20,
                }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Nouveau trajet</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Itinéraire *</label>
                      <input type="text" placeholder="Ex: INSAT → Métro → Ben Arous" value={newTripRoute}
                        onChange={e => setNewTripRoute(e.target.value)} style={inputStyle} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Heure de départ *</label>
                        <input type="time" value={newTripTime} onChange={e => setNewTripTime(e.target.value)} style={inputStyle} />
                      </div>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Max. participantes</label>
                        <select value={newTripMax} onChange={e => setNewTripMax(+e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                          {[2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} personnes</option>)}
                        </select>
                      </div>
                    </div>
                    <button onClick={submitTrip} className="sc-btn-primary">
                      🚶‍♀️ Publier le trajet
                    </button>
                  </div>
                </div>
              )}

              {/* Trips list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {trips.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: 40, marginBottom: 12 }}>👯‍♀️</div>
                    <p style={{ fontWeight: 600, marginBottom: 6 }}>Aucun trajet proposé pour le moment</p>
                    <p style={{ fontSize: 13 }}>Soyez la première à proposer un trajet groupé !</p>
                  </div>
                ) : trips.map(trip => {
                  const depTime = new Date(trip.departure_time);
                  const isFull = (trip.current_participants || 0) >= trip.max_participants;
                  return (
                    <div key={trip.id} style={{
                      background: 'var(--bg-card)', border: '1px solid var(--border)',
                      borderRadius: 14, padding: '18px 20px',
                      transition: 'all 0.2s',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                            🚶‍♀️ {trip.route_description}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            Proposé par <strong style={{ color: 'var(--text-secondary)' }}>{trip.creator_name}</strong>
                          </div>
                        </div>
                        <div style={{
                          textAlign: 'right', flexShrink: 0, marginLeft: 12,
                        }}>
                          <div style={{ fontSize: 18, fontWeight: 900, color: '#7c3aed', lineHeight: 1 }}>
                            {depTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>départ</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <div style={{ display: 'flex', gap: 3 }}>
                            {Array.from({ length: trip.max_participants }).map((_, i) => (
                              <div key={i} style={{
                                width: 20, height: 20, borderRadius: '50%', border: '2px solid var(--border)',
                                background: i < (trip.current_participants || 0)
                                  ? 'linear-gradient(135deg, #7c3aed, #2563eb)'
                                  : 'var(--bg-primary)',
                              }} />
                            ))}
                          </div>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {trip.current_participants}/{trip.max_participants}
                          </span>
                        </div>
                        <button
                          disabled={isFull || trip.creator_id === user.id}
                          style={{
                            padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 700,
                            cursor: isFull ? 'not-allowed' : 'pointer',
                            background: isFull ? 'var(--bg-primary)' : 'linear-gradient(135deg, #7c3aed, #2563eb)',
                            color: isFull ? 'var(--text-muted)' : 'white',
                            border: 'none', transition: 'all 0.2s',
                          }}
                        >
                          {trip.creator_id === user.id ? '✅ Mon trajet' : isFull ? '🔴 Complet' : '+ Rejoindre'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* EMERGENCY TAB */}
        {activeTab === 'emergency' && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px' }}>
            <div style={{ maxWidth: 640, margin: '0 auto' }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 20 }}>📞 Numéros d'urgence</h2>

              {/* National Numbers */}
              <div style={{ marginBottom: 28 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                  Numéros nationaux
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { label: 'Police Nationale', number: '197', icon: '👮‍♀️', color: '#3b82f6' },
                    { label: 'Protection Civile', number: '198', icon: '🚒', color: '#ef4444' },
                    { label: 'SAMU', number: '190', icon: '🏥', color: '#10b981' },
                    { label: 'SOS Femmes', number: '+216 71 780 177', icon: '🤝', color: '#8b5cf6' },
                  ].map(({ label, number, icon, color }) => (
                    <a key={label} href={`tel:${number}`} style={{
                      display: 'flex', flexDirection: 'column', gap: 8,
                      padding: '18px 14px', borderRadius: 12, textDecoration: 'none',
                      background: `${color}12`, border: `1px solid ${color}25`,
                      transition: 'all 0.2s', cursor: 'pointer',
                    }}>
                      <span style={{ fontSize: 26 }}>{icon}</span>
                      <span style={{ fontSize: 20, fontWeight: 900, color }}>{number}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>{label}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Campus Numbers */}
              {campus?.emergency_numbers && campus.emergency_numbers.length > 0 && (
                <div style={{ marginBottom: 28 }}>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                    Campus — {campus.name.split(' - ')[0]}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {campus.emergency_numbers.map(({ label, number }) => (
                      <a key={label} href={`tel:${number}`} style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '14px 16px', borderRadius: 12, textDecoration: 'none',
                        background: 'var(--bg-card)', border: '1px solid var(--border)',
                        transition: 'all 0.2s',
                      }}>
                        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>
                        <span style={{ fontSize: 15, fontWeight: 800, color: '#7c3aed' }}>{number}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Exit Schedules */}
              {campus?.exit_schedules && (
                <div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
                    🕐 Horaires de sortie
                  </h3>
                  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
                    {campus.exit_schedules.map((schedule, idx) => (
                      <div key={schedule.day} style={{
                        padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'flex-start',
                        borderBottom: idx < campus.exit_schedules.length - 1 ? '1px solid var(--border)' : 'none',
                      }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', minWidth: 120 }}>{schedule.day}</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {schedule.times.map(time => (
                            <span key={time} style={{
                              padding: '3px 10px', borderRadius: 6,
                              background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)',
                              fontSize: 12, fontWeight: 700, color: '#a78bfa',
                            }}>{time}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px' }}>
            <div style={{ maxWidth: 540, margin: '0 auto' }}>
              {/* Avatar */}
              <div style={{ textAlign: 'center', marginBottom: 28 }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%', margin: '0 auto 12px',
                  background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 28, fontWeight: 900, color: 'white',
                  boxShadow: '0 8px 24px rgba(124,58,237,0.3)',
                }}>
                  {profile.full_name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 800 }}>{profile.full_name}</h2>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
                  <span className={`badge badge-${profile.status === 'verified' ? 'verified' : 'pending'}`}>
                    {profile.status === 'verified' ? '✅ Vérifiée' : '⏳ En attente'}
                  </span>
                </div>
              </div>

              {/* Profile info */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: '20px', marginBottom: 16 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 }}>
                  Informations du compte
                </h3>
                {[
                  { label: 'Email', value: user.email },
                  { label: 'Téléphone', value: profile.phone_number },
                  { label: 'Campus', value: campus?.name?.split(' - ')[0] || '—' },
                  { label: 'Inscription', value: new Date(profile.created_at).toLocaleDateString('fr-FR') },
                ].map(({ label, value }) => (
                  <div key={label} style={{
                    display: 'flex', justifyContent: 'space-between', padding: '10px 0',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
                    <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{value || '—'}</span>
                  </div>
                ))}
              </div>

              <button onClick={handleLogout} className="sc-btn-secondary" style={{ width: '100%', color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)' }}>
                🚪 Se déconnecter
              </button>
            </div>
          </div>
        )}

      </main>

      {/* SOS BUTTON — Floating */}
      {sosState === 'idle' && (
        <div style={{
          position: 'fixed', bottom: 90, right: 20, zIndex: 50,
        }}>
          {/* Pulse rings */}
          <div style={{
            position: 'absolute', inset: -8, borderRadius: '50%',
            background: 'rgba(239,68,68,0.2)',
            animation: 'pulse-ring 2s ease-out infinite',
          }} />
          <button
            onClick={triggerSOS}
            style={{
              position: 'relative',
              width: 64, height: 64, borderRadius: '50%',
              background: 'linear-gradient(135deg, #dc2626, #ef4444)',
              border: '3px solid white',
              boxShadow: '0 8px 24px rgba(239,68,68,0.5)',
              cursor: 'pointer', fontSize: 22,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'transform 0.1s',
            }}
            onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.95)')}
            onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
            title="SOS — Alerte d'urgence"
          >
            🆘
          </button>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav style={{
        position: 'sticky', bottom: 0, zIndex: 50,
        background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)',
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
        height: 60,
      }}>
        {navItems.map(item => (
          <button key={item.tab}
            onClick={() => setActiveTab(item.tab)}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 2, cursor: 'pointer', border: 'none', background: 'transparent',
              color: activeTab === item.tab ? '#7c3aed' : 'var(--text-muted)',
              transition: 'color 0.2s', padding: '8px 4px',
            }}
          >
            <span style={{ fontSize: 20 }}>{item.icon}</span>
            <span style={{ fontSize: 10, fontWeight: 700 }}>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
