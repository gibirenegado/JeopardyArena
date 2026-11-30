function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

function normalizeUrl(url: string): string {
  const trimmed = trimTrailingSlash(url.trim());
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function isSameOriginHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.run.app')
  );
}

/**
 * Returns the backend HTTP base URL when deployed separately (e.g. Vercel frontend + Render backend),
 * or an empty string for same-origin environments (AI Studio preview, local dev, or full-stack hosting).
 */
export function getApiBaseUrl(): string {
  if (isSameOriginHost()) return '';
  const configured = import.meta.env.VITE_API_URL;
  if (!configured || !configured.trim()) return '';
  const normalized = normalizeUrl(configured);
  if (typeof window !== 'undefined' && normalized === window.location.origin) {
    return '';
  }
  return normalized;
}

export function getApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

export function getWsUrl(path = '/ws'): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!isSameOriginHost()) {
    const configuredWs = import.meta.env.VITE_WS_URL?.trim();
    if (configuredWs) {
      return `${trimTrailingSlash(configuredWs)}${normalizedPath}`;
    }

    const apiBase = getApiBaseUrl();
    if (apiBase) {
      const wsBase = apiBase.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');
      return `${wsBase}${normalizedPath}`;
    }
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}${normalizedPath}`;
}
