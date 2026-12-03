import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Database, Lock, ShieldCheck } from 'lucide-react';
import { VajraLogo } from './VajraLogo';

interface AdminLoginPageProps {
  onAuthenticated: (token: string) => void;
  onBackToSite: () => void;
  initialMessage?: string | null;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onAuthenticated,
  onBackToSite,
  initialMessage,
}) => {
  const [authStatus, setAuthStatus] = useState<{
    configured: boolean;
    usingEnvPassword: boolean;
    dbMode: 'mongodb' | 'local';
    uriConfigured?: boolean;
  } | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [error, setError] = useState<string | null>(initialMessage || null);
  const [busy, setBusy] = useState(false);

  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      const json = await res.json();
      setAuthStatus(json);
    } catch {
      setAuthStatus({ configured: true, usingEnvPassword: false, dbMode: 'local' });
    }
  }, []);

  useEffect(() => {
    fetchAuthStatus();
  }, [fetchAuthStatus]);

  useEffect(() => {
    if (initialMessage) {
      setError(initialMessage);
    }
  }, [initialMessage]);

  const handleBootstrapSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (passwordInput.trim().length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not initialize owner administrator access.');
        await fetchAuthStatus();
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      onAuthenticated(json.token);
    } catch {
      setError('Network error during owner setup.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Invalid administrator password.');
        return;
      }
      setPasswordInput('');
      onAuthenticated(json.token);
    } catch {
      setError('Network error during sign in.');
    } finally {
      setBusy(false);
    }
  };

  const needsFirstRunSetup = Boolean(authStatus && !authStatus.configured);

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12">
      <div className="mx-auto w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#0E2A8C] via-[#1338BE] to-[#FACC15]" />
        <div className="p-8">
          <div className="flex items-center justify-between">
            <VajraLogo />
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0E2A8C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Website
            </button>
          </div>

          <div className="mt-6 flex items-center gap-2 text-[#0E2A8C]">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {needsFirstRunSetup ? 'Owner Initial Setup' : 'VAJRA Admin Login'}
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-600">
            {needsFirstRunSetup
              ? 'Complete one-time administrator password setup to lock public registration and unlock the VAJRA portal.'
              : 'Private portal for authorized VAJRA website owners only. Public account registration is disabled.'}
          </p>

          {authStatus && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <Database className="h-3.5 w-3.5 text-[#0E2A8C]" aria-hidden="true" />
                {authStatus.dbMode === 'mongodb' ? 'MongoDB Connected' : 'Local Store Mode'}
              </span>
              <span className="text-slate-300">|</span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                {authStatus.usingEnvPassword
                  ? 'ADMIN_PASSWORD Secret Active'
                  : authStatus.configured
                    ? 'Scrypt Owner Hash Active'
                    : 'One-Time Setup Required'}
              </span>
            </div>
          )}

          <form
            onSubmit={needsFirstRunSetup ? handleBootstrapSetup : handleLogin}
            className="mt-6 space-y-4"
          >
            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700">
                {needsFirstRunSetup ? 'Set Owner Administrator Password' : 'Administrator Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete={needsFirstRunSetup ? 'new-password' : 'current-password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={needsFirstRunSetup ? 'Minimum 8 characters' : 'Enter administrator password'}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>

            {needsFirstRunSetup && (
              <div>
                <label htmlFor="admin-password-confirm" className="block text-xs font-semibold text-slate-700">
                  Confirm Administrator Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                />
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-[#0E2A8C] py-2.5 text-sm font-semibold text-white hover:bg-[#1338BE] disabled:opacity-60 transition-colors"
            >
              {busy
                ? 'Verifying...'
                : needsFirstRunSetup
                  ? 'Initialize Owner Password & Enter'
                  : 'Sign In to Admin Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
