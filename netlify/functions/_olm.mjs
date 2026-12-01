import { getSession, setSessionCookie, json } from './_shared.mjs';
// OLM_LOGIN_URL accepts the official login URL (for example https://olm.vn/login).
// OLM_PANEL_BASE_URL remains supported for older deployments.
const configuredUrl = (process.env.OLM_LOGIN_URL || process.env.OLM_PANEL_BASE_URL || 'https://olm.vn').trim();

function normalizeBase(value) {
  const parsed = new URL(value);
  if (parsed.protocol !== 'https:') throw new Error('OLM_LOGIN_URL must use HTTPS.');
  if (parsed.hostname !== 'olm.vn' && !parsed.hostname.endsWith('.olm.vn')) {
    throw new Error('Chỉ chấp nhận tên miền OLM chính thức (olm.vn).');
  }
  if (parsed.search || parsed.hash) throw new Error('OLM_LOGIN_URL không được chứa query hoặc fragment.');
  if (parsed.pathname !== '/' && parsed.pathname !== '/login') {
    throw new Error('OLM_LOGIN_URL phải là URL gốc OLM hoặc đường dẫn /login.');
  }
  return parsed.origin;
}

export const BASE = normalizeBase(configuredUrl);
function ensureConfigured() {
  if (!BASE) throw new Error('Không xác định được máy chủ OLM chính thức.');
}
function cookiesFrom(headers) {
  if (typeof headers.getSetCookie === 'function') return headers.getSetCookie();
  const value = headers.get('set-cookie');
  return value ? [value] : [];
}
function merge(old = {}, lines = []) {
  const cookies = { ...old };
  for (const line of lines) {
    const first = String(line).split(';')[0];
    const i = first.indexOf('=');
    if (i > 0) cookies[first.slice(0, i).trim()] = first.slice(i + 1).trim();
  }
  return cookies;
}
export const cookieHeader = cookies => Object.entries(cookies || {}).map(([k, v]) => `${k}=${v}`).join('; ');
export async function upstream(path, { method = 'GET', cookies = {}, body, headers = {} } = {}) {
  ensureConfigured();
  const h = new Headers(headers);
  const cookie = cookieHeader(cookies);
  if (cookie) h.set('cookie', cookie);
  const response = await fetch(BASE + path, { method, headers: h, body, redirect: 'manual' });
  return { response, cookies: merge(cookies, cookiesFrom(response.headers)) };
}
export function csrf(html) {
  return String(html).match(/name=["']_token["'][^>]*value=["']([^"']+)/i)?.[1]
    || String(html).match(/<meta[^>]+name=["']csrf-token["'][^>]+content=["']([^"']+)/i)?.[1] || '';
}
export async function panel(cookies) {
  const result = await upstream('/panel', { cookies });
  const html = await result.response.text();
  return { ...result, html, token: csrf(html) };
}
export function authenticated(html, response) {
  return response.ok && !/name=["']password["']/i.test(html) && (/logout|đăng xuất/i.test(html) || response.url.includes('/panel'));
}
export function auth(request) {
  const session = getSession(request);
  return session.cookies && Object.keys(session.cookies).length ? session : null;
}
export function persist(session, cookies) {
  return { 'set-cookie': setSessionCookie({ ...session, cookies, updatedAt: Date.now() }) };
}
export function fail(message, status = 502) {
  return json(status, { ok: false, success: false, error: message });
}
