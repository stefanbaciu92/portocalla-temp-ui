import { whileLoading } from './loading.js';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const TOKEN_KEY = 'portocalla_token';
const PAGE_SIZE = 100; // the most the API returns at once

export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// The API sends { error, details: [{ field, message }] }
function errorMessage(body, status) {
  if (body?.details?.length) {
    return body.details
      .map(({ field, message }) => (field ? `${field.replaceAll('_', ' ')}: ${message}` : message))
      .join('. ');
  }
  return body?.error ?? `The API answered with status ${status}`;
}

async function send(method, path, { body, signal, read = 'json' } = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const isFile = body instanceof Blob;
  if (body) headers['Content-Type'] = isFile ? body.type : 'application/json';

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: isFile ? body : body && JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Could not reach the API. Is it running?');
  }

  if (response.ok) return response.status === 204 ? null : response[read]();

  // A login lasts 12 hours. The token is compared so that a slow, old request
  // can't end a newer login.
  if (response.status === 401 && token && token === localStorage.getItem(TOKEN_KEY)) {
    clearToken();
    window.dispatchEvent(new Event('login-expired'));
  }
  throw new Error(errorMessage(await response.json().catch(() => null), response.status));
}

// Every API call goes through here, so each one shows the loader
const request = (...call) => whileLoading(() => send(...call));

// For an <img>. Works only for images that everyone may see.
export const imageUrl = (id) => `${API_URL}/api/images/${id}`;

export const api = {
  get: (path, signal) => request('GET', path, { signal }),
  // Images need this, because an <img> can't send the token for inactive products
  getFile: (path, signal) => request('GET', path, { signal, read: 'blob' }),
  // body is an object, or a file to send as it is
  post: (path, body) => request('POST', path, { body }),
  put: (path, body) => request('PUT', path, { body }),
  patch: (path, body) => request('PATCH', path, { body }),
  delete: (path) => request('DELETE', path),
};

// One page of a list, and whether there may be more after it
export async function getPage(path, offset, signal) {
  const separator = path.includes('?') ? '&' : '?';
  const rows = await api.get(`${path}${separator}limit=${PAGE_SIZE}&offset=${offset}`, signal);
  return { rows, hasMore: rows.length === PAGE_SIZE };
}

export async function getAll(path, signal) {
  const all = [];
  for (;;) {
    const { rows, hasMore } = await getPage(path, all.length, signal);
    all.push(...rows);
    if (!hasMore) return all;
  }
}
