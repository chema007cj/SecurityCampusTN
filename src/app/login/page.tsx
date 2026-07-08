'use client';

import React, { useState, useEffect, Suspense, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

type AuthTab = 'signin' | 'signup' | 'forgot';

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile, campuses, signIn, signUp, resetPassword, uploadStudentCard, isMock } = useAuth();

  const [tab, setTab] = useState<AuthTab>('signin');
  const [step, setStep] = useState<1 | 2>(1); // 2 steps for signup

  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [campusId, setCampusId] = useState('');
  const [cardFile, setCardFile] = useState<File | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'signup') setTab('signup');
    else if (tabParam === 'forgot') setTab('forgot');
    else setTab('signin');
  }, [searchParams]);

  useEffect(() => {
    if (user && profile) {
      if (profile.status === 'verified') router.push('/dashboard');
      else router.push('/pending');
    }
  }, [user, profile, router]);

  const resetForm = (newTab: AuthTab) => {
    setTab(newTab);
    setError(null);
    setSuccess(null);
    setStep(1);
    setPassword('');
  };

  const handleSignin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null);
    const { error: err } = await signIn(email, password);
    if (err) setError(err.message);
    setLoading(false);
  };

  const handleSignupStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return setError('Nom complet requis.');
    if (!phone.trim() || phone.length < 8) return setError('Numéro de téléphone invalide.');
    if (!campusId) return setError('Veuillez sélectionner votre campus.');
    setError(null);
    setStep(2);
  };

  const handleSignupStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return setError('Email requis.');
    if (password.length < 8) return setError('Le mot de passe doit contenir au moins 8 caractères.');
    setLoading(true); setError(null);

    const { error: err } = await signUp({ email, password, full_name: fullName, phone_number: phone, campus_id: campusId });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }

    // Upload student card if provided
    if (cardFile) {
      await uploadStudentCard(cardFile);
    }

    setLoading(false);
    // Will redirect via useEffect
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null);
    const { error: err } = await resetPassword(email);
    if (err) setError(err.message);
    else setSuccess('Un email de réinitialisation a été envoyé à votre adresse.');
    setLoading(false);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 14px',
    background: 'rgba(15,23,42,0.8)',
    border: '1px solid var(--border)',
    borderRadius: 10, color: 'var(--text-primary)',
    fontSize: 14, outline: 'none',
    transition: 'border-color 0.2s',
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px', background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%, -50%)',
        width: 500, height: 500,
        background: 'radial-gradient(ellipse, rgba(124,58,237,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 480, position: 'relative' }}>
        {/* Back link */}
        <Link href="/" style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          color: 'var(--text-secondary)', textDecoration: 'none',
          fontSize: 13, fontWeight: 600, marginBottom: 24,
          transition: 'color 0.2s',
        }}>
          ← Retour à l'accueil
        </Link>

        {/* Card */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 20, padding: '36px 32px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(135deg, rgba(124,58,237,0.04) 0%, transparent 50%)',
            pointerEvents: 'none',
          }} />

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              width: 52, height: 52, margin: '0 auto 14px',
              background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
              borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 26, boxShadow: '0 8px 24px rgba(124,58,237,0.3)',
            }}>🛡️</div>
            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 4 }}>
              {tab === 'signin' && 'Connexion'}
              {tab === 'signup' && (step === 1 ? 'Créer un compte (1/2)' : 'Finalisez votre inscription (2/2)')}
              {tab === 'forgot' && 'Mot de passe oublié'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
              {tab === 'signin' && 'Accédez à votre espace SafeCampus'}
              {tab === 'signup' && step === 1 && 'Informations personnelles et campus'}
              {tab === 'signup' && step === 2 && 'Identifiants de connexion sécurisés'}
              {tab === 'forgot' && 'Entrez votre email pour recevoir un lien'}
            </p>
          </div>

          {/* Demo Mode Banner */}
          {isMock && (
            <div style={{
              marginBottom: 20, padding: '10px 14px',
              background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: 10, fontSize: 12, color: '#a78bfa', display: 'flex', gap: 8, alignItems: 'flex-start',
            }}>
              <span>💡</span>
              <span><strong>Mode Démo :</strong> Les données sont stockées localement dans votre navigateur. Configurez Supabase pour la production.</span>
            </div>
          )}

          {/* Error / Success */}
          {error && (
            <div style={{
              marginBottom: 16, padding: '12px 14px',
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 10, fontSize: 13, color: '#fca5a5',
              display: 'flex', gap: 8,
            }}>
              <span>⚠️</span><span>{error}</span>
            </div>
          )}
          {success && (
            <div style={{
              marginBottom: 16, padding: '12px 14px',
              background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
              borderRadius: 10, fontSize: 13, color: '#6ee7b7',
              display: 'flex', gap: 8,
            }}>
              <span>✅</span><span>{success}</span>
            </div>
          )}

          {/* SIGN IN */}
          {tab === 'signin' && (
            <form onSubmit={handleSignin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Email</label>
                <input type="email" required placeholder="votre@email.com" value={email}
                  onChange={e => setEmail(e.target.value)} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#7c3aed'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Mot de passe</label>
                  <button type="button" onClick={() => resetForm('forgot')}
                    style={{ fontSize: 12, color: '#7c3aed', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                    Oublié ?
                  </button>
                </div>
                <div style={{ position: 'relative' }}>
                  <input type={showPassword ? 'text' : 'password'} required placeholder="••••••••" value={password}
                    onChange={e => setPassword(e.target.value)} style={{ ...inputStyle, paddingRight: 44 }}
                    onFocus={e => e.target.style.borderColor = '#7c3aed'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 16,
                    }}>
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="sc-btn-primary" style={{ width: '100%', marginTop: 4 }}>
                {loading ? <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin-slow 1s linear infinite' }} />
                  Connexion...
                </span> : 'Se connecter →'}
              </button>
              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                Pas encore de compte ?{' '}
                <button type="button" onClick={() => resetForm('signup')}
                  style={{ color: '#7c3aed', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}>
                  S'inscrire
                </button>
              </p>
            </form>
          )}

          {/* SIGN UP STEP 1 */}
          {tab === 'signup' && step === 1 && (
            <form onSubmit={handleSignupStep1} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Nom complet</label>
                <input type="text" required placeholder="Fatima Ben Ali" value={fullName}
                  onChange={e => setFullName(e.target.value)} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#7c3aed'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Numéro de téléphone</label>
                <input type="tel" required placeholder="+216 XX XXX XXX" value={phone}
                  onChange={e => setPhone(e.target.value)} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#7c3aed'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Campus / Université</label>
                <select required value={campusId} onChange={e => setCampusId(e.target.value)}
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  onFocus={e => e.target.style.borderColor = '#7c3aed'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}>
                  <option value="">— Sélectionnez votre campus —</option>
                  {campuses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
                  Carte étudiante <span style={{ color: 'var(--text-muted)', textTransform: 'none', letterSpacing: 0 }}>(optionnel à cette étape)</span>
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: '2px dashed var(--border)', borderRadius: 10, padding: '20px',
                    textAlign: 'center', cursor: 'pointer', transition: 'border-color 0.2s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#7c3aed')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  <div style={{ fontSize: 28, marginBottom: 8 }}>🪪</div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {cardFile ? `📎 ${cardFile.name}` : 'Cliquez pour téléverser votre carte étudiante'}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>JPG, PNG ou PDF · Max 5MB</p>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*,.pdf" style={{ display: 'none' }}
                  onChange={e => setCardFile(e.target.files?.[0] || null)} />
              </div>
              <button type="submit" className="sc-btn-primary" style={{ width: '100%', marginTop: 4 }}>
                Continuer →
              </button>
              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                Déjà inscrite ?{' '}
                <button type="button" onClick={() => resetForm('signin')}
                  style={{ color: '#7c3aed', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}>
                  Se connecter
                </button>
              </p>
            </form>
          )}

          {/* SIGN UP STEP 2 */}
          {tab === 'signup' && step === 2 && (
            <form onSubmit={handleSignupStep2} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{
                padding: '10px 14px', background: 'rgba(16,185,129,0.08)',
                border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10,
                fontSize: 13, color: '#6ee7b7',
              }}>
                ✅ Campus sélectionné : <strong>{campuses.find(c => c.id === campusId)?.name?.split(' - ')[0]}</strong>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Email universitaire</label>
                <input type="email" required placeholder="votre@email.com" value={email}
                  onChange={e => setEmail(e.target.value)} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#7c3aed'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Mot de passe <span style={{ color: 'var(--text-muted)', textTransform: 'none', letterSpacing: 0 }}>(min. 8 caractères)</span></label>
                <div style={{ position: 'relative' }}>
                  <input type={showPassword ? 'text' : 'password'} required placeholder="••••••••" value={password}
                    onChange={e => setPassword(e.target.value)} style={{ ...inputStyle, paddingRight: 44 }}
                    onFocus={e => e.target.style.borderColor = '#7c3aed'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 16,
                    }}>
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => setStep(1)} className="sc-btn-secondary" style={{ flex: 1 }}>
                  ← Retour
                </button>
                <button type="submit" disabled={loading} className="sc-btn-primary" style={{ flex: 2 }}>
                  {loading ? 'Inscription...' : 'Créer mon compte 🎉'}
                </button>
              </div>
            </form>
          )}

          {/* FORGOT */}
          {tab === 'forgot' && (
            <form onSubmit={handleForgot} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Votre email</label>
                <input type="email" required placeholder="votre@email.com" value={email}
                  onChange={e => setEmail(e.target.value)} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#7c3aed'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <button type="submit" disabled={loading || !!success} className="sc-btn-primary" style={{ width: '100%' }}>
                {loading ? 'Envoi...' : success ? '✅ Email envoyé' : 'Envoyer le lien de réinitialisation'}
              </button>
              <button type="button" onClick={() => resetForm('signin')}
                style={{ textAlign: 'center', fontSize: 13, color: '#7c3aed', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}>
                ← Retour à la connexion
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🛡️</div>
          <p style={{ color: 'var(--text-secondary)' }}>Chargement de SafeCampus TN...</p>
        </div>
      </div>
    }>
      <AuthForm />
    </Suspense>
  );
}
