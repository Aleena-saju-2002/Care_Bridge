import { promises as dns } from 'dns';

import net from 'net';
import { config } from '../../config/env';

const TIMEOUT_MS = config.externalApis.timeoutMs; // EXTERNAL_API_TIMEOUT_MS in .env
const MAX_REDIRECTS = 3;
const MAX_HTML_CHARS = 200_000;

export class ExternalServiceError extends Error {}

// JSON from a fixed public API (pincode, IFSC, OpenStreetMap). Returns null on 404.
export async function getJson<T>(url: string, headers: Record<string, string> = {}): Promise<T | null> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/json', ...headers },
      signal: AbortSignal.timeout(TIMEOUT_MS), // never wait more than 6 s
    });
  } catch {
    throw new ExternalServiceError(`No answer from ${new URL(url).host}`);
  }
  if (response.status === 404) return null;
  if (!response.ok) throw new ExternalServiceError(`${new URL(url).host} answered ${response.status}`);
  return (await response.json()) as T;
}

// ---------- Website opening (the URL is typed by the user, so be careful) ----------

// Private / local addresses must never be opened from our server (SSRF protection)
const isPrivateIp = (ip: string): boolean => {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
  }
  const lower = ip.toLowerCase();
  if (lower.startsWith('::ffff:')) return isPrivateIp(lower.slice(7));
  return lower === '::1' || lower === '::' || lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80');
};

const assertPublicUrl = async (url: URL): Promise<void> => {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new ExternalServiceError('Only http and https websites are allowed.');
  }
  if (url.username || url.password) throw new ExternalServiceError('Website address is not allowed.');
  const addresses = await dns.lookup(url.hostname, { all: true }).catch(() => {
    throw new ExternalServiceError('Website domain does not exist.');
  });
  if (addresses.some((entry) => isPrivateIp(entry.address))) {
    throw new ExternalServiceError('Website address is not allowed.');
  }
};

export interface PageResult {
  finalUrl: string;
  status: number;
  html: string;
}

// Opens a public web page, following at most 3 redirects, checking each one.
export async function getPublicPage(rawUrl: string): Promise<PageResult> {
  let url = new URL(rawUrl);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    await assertPublicUrl(url);
    let response: Response;
    try {
      response = await fetch(url, {
        redirect: 'manual', // we check every redirect target ourselves
        headers: { 'User-Agent': 'CareBridgeVerifier/1.0', Accept: 'text/html' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch {
      throw new ExternalServiceError('Website did not respond.');
    }
    const location = response.headers.get('location');
    if (response.status >= 300 && response.status < 400 && location) {
      url = new URL(location, url);
      continue;
    }
    const html = response.headers.get('content-type')?.includes('html')
      ? (await response.text()).slice(0, MAX_HTML_CHARS)
      : '';
    return { finalUrl: url.toString(), status: response.status, html };
  }
  throw new ExternalServiceError('Website redirects too many times.');
}