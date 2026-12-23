import { createClient } from '@supabase/supabase-js';

/**
 * Lee las variables de entorno de Vite (y admite respaldo manual desde Config / Sync).
 */
export function resolveSupabaseConfig(overrideCfg = {}) {
  const envUrl = import.meta.env?.VITE_SUPABASE_URL?.trim() || '';
  const envKey = import.meta.env?.VITE_SUPABASE_ANON_KEY?.trim() || '';

  const url = envUrl || overrideCfg?.url?.trim() || '';
  const anonKey = envKey || overrideCfg?.anonKey?.trim() || '';

  const isConfigured =
    Boolean(url) &&
    Boolean(anonKey) &&
    !url.includes('fitocontrol-cloud.supabase.co') &&
    !url.includes('TU_PROJECT_REF');

  return {
    url,
    anonKey,
    source: envUrl && envKey ? 'env' : overrideCfg?.url && overrideCfg?.anonKey ? 'manual' : 'none',
    isConfigured
  };
}

let cachedClient = null;
let cachedSignature = '';

/**
 * Devuelve una instancia única del cliente de Supabase si hay URL y Key válidas.
 */
export function getSupabaseClient(overrideCfg = {}) {
  const { url, anonKey, isConfigured } = resolveSupabaseConfig(overrideCfg);
  if (!isConfigured) return null;

  const signature = `${url}::${anonKey}`;
  if (cachedClient && cachedSignature === signature) {
    return cachedClient;
  }

  cachedClient = createClient(url, anonKey, {
    auth: { persistSession: false }
  });
  cachedSignature = signature;
  return cachedClient;
}