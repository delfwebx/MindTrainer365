// Supabase connection. The URL and publishable key are designed to be public:
// what each person can read or change is enforced by the database rules (supabase/schema.sql).
import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://bwzpuganwrvrxatrkvmb.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_vpRoMBX9gvvwOevPtUb65w_pkXrt9lY';

// Social sign-in switches on once each provider is configured in Supabase.
export const PROVIDERS = { google: false, facebook: false };

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

// Where emails and social sign-in send people back to (this page, without hash or query).
export function siteUrl() {
  return `${window.location.origin}${window.location.pathname}`;
}

export function friendlyError(err) {
  const msg = (err?.message || String(err || '')).trim();
  if (/invalid login credentials/i.test(msg)) return 'That email and password don’t match. Try again, or reset your password.';
  if (/email not confirmed/i.test(msg)) return 'Please confirm your email first. Check your inbox for the link.';
  if (/already registered|already been registered|user already exists/i.test(msg)) return 'An account with this email already exists. Log in instead.';
  if (/password should be at least/i.test(msg)) return 'Use at least 6 characters for your password.';
  if (/rate limit|too many/i.test(msg)) return 'Too many attempts for now. Please wait a few minutes and try again.';
  if (/failed to fetch|network/i.test(msg)) return 'Can’t reach the server. Check your connection and try again.';
  return msg || 'Something went wrong. Please try again.';
}
