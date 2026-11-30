function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

/**
 * Returns the backend HTTP base URL when deployed separately (e.g. Vercel frontend + Render backend),
 * or an empty string for same-origin deployments (AI Studio, local dev, or full-stack Render).
 */
export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_URL?.trim();
  return configured ? trimTrailingSlash(configured) : '';
}

export function getApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

export function getWsUrl(path = '/ws'): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const configuredWs = import.meta.env.VITE_WS_URL?.trim();
  if (configuredWs) {
    return `${trimTrailingSlash(configuredWs)}${normalizedPath}`;
  }

  const apiBase = getApiBaseUrl();
  if (apiBase) {
    const wsBase = apiBase.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');
    return `${wsBase}${normalizedPath}`;
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}${normalizedPath}`;
}
