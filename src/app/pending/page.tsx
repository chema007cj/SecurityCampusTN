'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

export default function PendingPage() {
  const { user, profile, campuses, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) router.push('/login');
    if (profile?.status === 'verified') router.push('/dashboard');
  }, [user, profile, router]);

  const campus = campuses.find(c => c.id === profile?.campus_id);

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Header */}
      <header style={{
        background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)',
        padding: '0 24px', position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 22 }}>🛡️</span>
            <span style={{ fontWeight: 800, fontSize: 16 }}>SafeCampus TN</span>
          </div>
          <button onClick={handleSignOut} style={{
            fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600,
            background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 14px', cursor: 'pointer',
          }}>
            Se déconnecter
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '60px 24px' }}>
        {/* Pending Status Card */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid rgba(245,158,11,0.3)',
          borderRadius: 20, padding: '48px 40px', textAlign: 'center',
          boxShadow: '0 0 40px rgba(245,158,11,0.06)',
        }}>
          <div style={{
            width: 72, height: 72, margin: '0 auto 24px',
            background: 'rgba(245,158,11,0.12)', border: '2px solid rgba(245,158,11,0.3)',
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36,
          }}>⏳</div>

          <div className="badge badge-pending" style={{ marginBottom: 20 }}>
            Vérification en cours
          </div>

          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 14 }}>
            Votre compte est en attente de validation
          </h1>

          <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, marginBottom: 32 }}>
            L'administrateur de <strong style={{ color: 'var(--text-primary)' }}>{campus?.name?.split(' - ')[0] || 'votre campus'}</strong> est en train de vérifier votre carte étudiante. 
            Vous recevrez une notification par email ou SMS dès que votre compte sera approuvé.
          </p>

          {/* Profile info */}
          <div style={{
            background: 'var(--bg-secondary)', borderRadius: 12, padding: '20px 24px',
            textAlign: 'left', marginBottom: 32,
            border: '1px solid var(--border)',
          }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 }}>
              Informations soumises
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Nom complet', value: profile?.full_name },
                { label: 'Email', value: user?.email },
                { label: 'Téléphone', value: profile?.phone_number },
                { label: 'Campus', value: campus?.name?.split(' - ')[0] || '—' },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600, flexShrink: 0 }}>{label}</span>
                  <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500, textAlign: 'right' }}>{value || '—'}</span>
                </div>
              ))}
            </div>
          </div>

          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 28, lineHeight: 1.6 }}>
            🕒 La vérification prend généralement moins de 24 heures en semaine.
          </p>
        </div>

        {/* Emergency Numbers — Always Accessible */}
        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            🆘 Numéros d'urgence
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Disponibles sans vérification</span>
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            {(campus?.emergency_numbers || [
              { label: 'Police Nationale', number: '197' },
              { label: 'SAMU', number: '190' },
              { label: 'SOS Femmes', number: '+216 71 780 177' },
            ]).map(({ label, number }) => (
              <a key={label} href={`tel:${number}`}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                  padding: '16px 12px',
                  background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)',
                  borderRadius: 12, textDecoration: 'none', color: 'inherit',
                  transition: 'all 0.2s',
                }}
              >
                <span style={{ fontSize: 18, fontWeight: 900, color: '#f87171' }}>{number}</span>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600, textAlign: 'center' }}>{label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Campus Schedule preview */}
        {campus?.exit_schedules && campus.exit_schedules.length > 0 && (
          <div style={{ marginTop: 24, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: '24px' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
              🕐 Horaires de sortie — {campus.name.split(' - ')[0]}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {campus.exit_schedules.map((schedule) => (
                <div key={schedule.day} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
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
  );
}
