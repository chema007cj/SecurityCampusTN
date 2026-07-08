'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: '📍',
    title: 'Partage de trajet en temps réel',
    desc: "Partagez votre position GPS avec vos tuteurs et proches. Ils voient votre trajet en direct jusqu'à votre arrivée à destination.",
    color: '#7c3aed',
  },
  {
    icon: '🚨',
    title: 'Bouton SOS discret',
    desc: "Déclenchez une alerte silencieuse avec un compte à rebours de 5 secondes pour annuler. Vos gardiens reçoivent un appel immédiat.",
    color: '#ef4444',
  },
  {
    icon: '🗺️',
    title: 'Carte collaborative des dangers',
    desc: "Signalez et consultez les zones à risque : harcèlement, éclairage défaillant, chiens errants. Alertes actives pendant 5 heures.",
    color: '#f59e0b',
  },
  {
    icon: '👯‍♀️',
    title: 'Co-piétonnage entre étudiantes',
    desc: "Trouvez des camarades de votre campus effectuant le même trajet. Rentrez ensemble, en sécurité.",
    color: '#10b981',
  },
  {
    icon: '📞',
    title: 'Numéros d\'urgence locaux',
    desc: "Police, SAMU, SOS Femmes, sécurité de votre campus. Tous les numéros accessibles même sans connexion.",
    color: '#3b82f6',
  },
  {
    icon: '🛡️',
    title: 'Vérification par carte étudiante',
    desc: "Communauté réservée aux étudiantes vérifiées par leur carte universitaire. Espace sûr et de confiance.",
    color: '#8b5cf6',
  },
];

const STATS = [
  { value: '4+', label: 'Campus partenaires' },
  { value: '5s', label: 'Délai annulation SOS' },
  { value: '5h', label: "Durée des signalements" },
  { value: '0€', label: 'Gratuit pour les étudiantes' },
];

export default function LandingPage() {
  const { user, profile } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>

      {/* Header */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(15,23,42,0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
        padding: '0 24px',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 38, height: 38,
              background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20,
            }}>🛡️</div>
            <div>
              <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>SafeCampus</span>
              <span style={{ color: '#7c3aed', fontWeight: 800, fontSize: 18 }}> TN</span>
            </div>
          </div>

          <nav style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {user ? (
              <Link href={profile?.status === 'verified' ? '/dashboard' : '/pending'}
                className="sc-btn-primary" style={{ padding: '10px 20px', fontSize: 13 }}>
                Mon espace →
              </Link>
            ) : (
              <>
                <Link href="/login"
                  style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: 14, textDecoration: 'none', padding: '8px 16px' }}>
                  Se connecter
                </Link>
                <Link href="/login?tab=signup" className="sc-btn-primary" style={{ padding: '10px 20px', fontSize: 13 }}>
                  Rejoindre →
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section style={{ position: 'relative', padding: '80px 24px 100px', overflow: 'hidden', textAlign: 'center' }}>
        {/* Glow bg */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 600, height: 400,
          background: 'radial-gradient(ellipse, rgba(124,58,237,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{ position: 'relative', maxWidth: 760, margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '6px 14px', borderRadius: 20,
            background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)',
            fontSize: 12, fontWeight: 700, color: '#a78bfa',
            letterSpacing: '0.06em', textTransform: 'uppercase',
            marginBottom: 28,
          }}>
            <span>🛡️</span> Conçu pour les étudiantes tunisiennes
          </div>
          <h1 style={{
            fontSize: 'clamp(36px, 6vw, 68px)',
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '-2px',
            marginBottom: 24,
          }}>
            Rentrez chez vous
            <br />
            <span className="gradient-text">en toute sécurité.</span>
          </h1>
          <p style={{
            fontSize: 19, color: 'var(--text-secondary)',
            maxWidth: 560, margin: '0 auto 40px',
            lineHeight: 1.7,
          }}>
            Partage de trajet, SOS discret, carte des zones de danger, mise en relation avec vos camarades. 
            Votre campus, votre sécurité.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/login?tab=signup" className="sc-btn-primary" style={{ fontSize: 16, padding: '14px 32px', borderRadius: 12 }}>
              🚀 Créer mon compte
            </Link>
            <a href="#features" className="sc-btn-secondary" style={{ fontSize: 16, padding: '14px 32px', borderRadius: 12 }}>
              En savoir plus
            </a>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section style={{ padding: '32px 24px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 24, textAlign: 'center' }}>
          {STATS.map((stat) => (
            <div key={stat.label}>
              <div style={{ fontSize: 36, fontWeight: 900, letterSpacing: '-1px' }} className="gradient-text">
                {stat.value}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600, marginTop: 4 }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-1px', marginBottom: 16 }}>
              Tout ce dont vous avez besoin
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 17, maxWidth: 480, margin: '0 auto' }}>
              Des outils simples et puissants conçus pour vous accompagner à chaque étape de votre trajet.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
            {FEATURES.map((f) => (
              <div key={f.title} className="sc-card" style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                  background: `${f.color}18`, border: `1px solid ${f.color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 22,
                }}>
                  {f.icon}
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{f.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '80px 24px', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-1px', marginBottom: 16 }}>
            Comment ça marche ?
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 17, marginBottom: 56 }}>
            En 3 étapes, votre sécurité est assurée.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 32 }}>
            {[
              { step: '01', title: 'Inscrivez-vous', desc: "Créez votre compte, choisissez votre campus et uploadez votre carte étudiante pour validation.", emoji: '📋' },
              { step: '02', title: 'Vérification rapide', desc: "L'administrateur de votre campus vérifie votre identité. Accès complet en moins de 24h.", emoji: '✅' },
              { step: '03', title: 'Rentrez en sécurité', desc: "Utilisez la carte, le co-piétonnage, le SOS et partagez votre trajet avec vos proches.", emoji: '🏠' },
            ].map((item) => (
              <div key={item.step} style={{ textAlign: 'center' }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(37,99,235,0.2))',
                  border: '2px solid rgba(124,58,237,0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 32, margin: '0 auto 20px',
                }}>
                  {item.emoji}
                </div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#7c3aed', letterSpacing: '0.1em', marginBottom: 8 }}>
                  ÉTAPE {item.step}
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Emergency Numbers (always visible, even before login) */}
      <section style={{ padding: '60px 24px', borderTop: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>
            🆘 Numéros d'urgence en Tunisie
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 36 }}>
            Accessibles immédiatement, même sans compte
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {[
              { label: 'Police Nationale', number: '197', color: '#3b82f6' },
              { label: 'Protection Civile', number: '198', color: '#ef4444' },
              { label: 'SAMU', number: '190', color: '#10b981' },
              { label: 'SOS Femmes', number: '+216 71 780 177', color: '#8b5cf6' },
            ].map((e) => (
              <a key={e.label} href={`tel:${e.number}`}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  padding: '20px 16px',
                  background: `${e.color}12`, border: `1px solid ${e.color}30`,
                  borderRadius: 12, textDecoration: 'none', color: 'inherit',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e2 => (e2.currentTarget.style.transform = 'scale(1.03)')}
                onMouseLeave={e2 => (e2.currentTarget.style.transform = 'scale(1)')}
              >
                <span style={{ fontSize: 22, fontWeight: 900, color: e.color }}>{e.number}</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>{e.label}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        margin: '0 24px 80px',
        padding: '60px 40px',
        background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(37,99,235,0.12))',
        border: '1px solid rgba(124,58,237,0.25)',
        borderRadius: 24,
        textAlign: 'center',
        maxWidth: 900,
        marginLeft: 'auto',
        marginRight: 'auto',
      }}>
        <h2 style={{ fontSize: 34, fontWeight: 900, letterSpacing: '-1px', marginBottom: 16 }}>
          Votre sécurité commence ici. 🛡️
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 17, marginBottom: 32, maxWidth: 480, margin: '0 auto 32px' }}>
          Rejoignez la communauté SafeCampus TN et rentrez chez vous en toute confiance, chaque soir.
        </p>
        <Link href="/login?tab=signup" className="sc-btn-primary" style={{ fontSize: 16, padding: '14px 36px', borderRadius: 12 }}>
          Créer mon compte gratuitement
        </Link>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '32px 24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: 18 }}>🛡️</span>
          <span style={{ fontWeight: 800 }}>SafeCampus TN</span>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          © 2026 SafeCampus TN — Sécurité étudiante en Tunisie. Développé pour WITAA.
        </p>
      </footer>
    </div>
  );
}
