import { supabase } from './supabase';

export async function apiRequest(path, { method = 'GET', body } = {}) {
  const { data: { session } } = await supabase.auth.getSession();

  const headers = {
    ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
  };

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'include',
      cache: 'no-store',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The request took too long. Please try again.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }

  const responseBody = await response.text();
  const data = responseBody ? JSON.parse(responseBody) : null;

  if (!response.ok) {
    throw new Error(
      data?.error?.message ?? `Request failed (${response.status})`
    );
  }

  if (response.status !== 204 && data === null) {
    throw new Error(`The server returned an empty response (${response.status}).`);
  }

  return data;
}
