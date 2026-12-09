// -----------------------------------------------------------------------------
// Freedompro cloud client (https://api.freedompro.eu).
//
// Three calls, the same ones the Home Assistant integration (pyfreedompro)
// uses: list the accessories, read every state at once, set the state of one
// accessory. The API key goes in a Bearer header and is never logged.
// -----------------------------------------------------------------------------

export const API_URL = 'https://api.freedompro.eu/api/freedompro/accessories';
const REQUEST_TIMEOUT_MS = 10_000;

/** Error with a stable `code`: 'no_key' | 'auth' | 'network' | 'http'. */
export class FreedomproError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'FreedomproError';
    this.code = code;
  }
}

async function request(apiKey, path = '', { method = 'GET', body } = {}) {
  if (!apiKey) {
    throw new FreedomproError('no_key', 'No Freedompro API key configured');
  }
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    throw new FreedomproError('network', `Freedompro is unreachable: ${err.message}`);
  }
  if (response.status === 401) {
    throw new FreedomproError('auth', 'Freedompro refused the API key');
  }
  if (!response.ok) {
    throw new FreedomproError('http', `Freedompro answered HTTP ${response.status}`);
  }
  return response.json();
}

/** `[{ uid, type, name, characteristics }]` */
export async function listAccessories(apiKey) {
  const accessories = await request(apiKey);
  return Array.isArray(accessories) ? accessories : [];
}

/** `{ [uid]: { on, brightness, currentTemperature... } }` */
export async function getStates(apiKey) {
  const states = await request(apiKey, '/state');
  const byUid = {};
  for (const entry of Array.isArray(states) ? states : []) {
    if (entry?.uid && entry.state) {
      byUid[entry.uid] = entry.state;
    }
  }
  return byUid;
}

/** Send a partial state (`{ on: true }`, `{ position: 40 }`...) to one accessory. */
export async function putState(apiKey, uid, payload) {
  return request(apiKey, `/${encodeURIComponent(uid)}/state`, { method: 'PUT', body: payload });
}
