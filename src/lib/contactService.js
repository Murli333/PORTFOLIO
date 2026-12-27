import {
  classifyDatabaseError,
  fetchWithTimeout,
  getCustomEndpointConfig,
  getSupabaseConfig,
  getSupabaseHeaders,
} from './dbConfig';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CONTACT_ERROR_MESSAGES = {
  offline: 'You appear to be offline. Please reconnect and try again, or email mishramurli76@gmail.com.',
  timeout: 'The request timed out. Please try again in a moment, or email mishramurli76@gmail.com.',
  http_error: 'Could not save your message right now. Please try again or email mishramurli76@gmail.com.',
};

function createHttpError(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}

/**
 * Validate and persist a "Let's Connect" submission to Supabase (or custom endpoint).
 */
export async function submitContactMessage({ name, email, message }) {
  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanMessage = message.trim();

  if (!cleanName || !cleanEmail || !cleanMessage) {
    return { ok: false, error: 'Please fill in your name, email, and message.' };
  }

  if (!EMAIL_PATTERN.test(cleanEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const supabase = getSupabaseConfig();
  const customEndpoint = getCustomEndpointConfig('VITE_CONTACT_ENDPOINT');

  try {
    if (supabase) {
      const res = await fetchWithTimeout(`${supabase.url}/rest/v1/contact_messages`, {
        method: 'POST',
        headers: getSupabaseHeaders(supabase.key, { Prefer: 'return=minimal' }),
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          message: cleanMessage,
        }),
      });

      if (!res.ok) {
        throw createHttpError(`Supabase insert failed with status ${res.status}`, res.status);
      }

      return { ok: true, mode: 'supabase' };
    }

    if (customEndpoint) {
      const res = await fetchWithTimeout(customEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          message: cleanMessage,
        }),
      });

      if (!res.ok) {
        throw createHttpError(`Contact endpoint failed with status ${res.status}`, res.status);
      }

      return { ok: true, mode: 'custom' };
    }

    return {
      ok: false,
      unconfigured: true,
      error:
        'Database not connected yet. Configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env.local or reach out at mishramurli76@gmail.com.',
    };
  } catch (error) {
    const reason = classifyDatabaseError(error);
    return {
      ok: false,
      errorReason: reason,
      error:
        CONTACT_ERROR_MESSAGES[reason] ??
        'Could not send your message right now. Please try again or email mishramurli76@gmail.com.',
    };
  }
}
