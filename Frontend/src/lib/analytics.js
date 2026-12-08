const THEME_METRICS_KEY = 'portfolio_theme_metrics';

function safeReadMetrics() {
  try {
    const raw = localStorage.getItem(THEME_METRICS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object') {
      return {
        sessionsDark: Number(parsed.sessionsDark) || 0,
        sessionsLight: Number(parsed.sessionsLight) || 0,
        togglesToLight: Number(parsed.togglesToLight) || 0,
        togglesToDark: Number(parsed.togglesToDark) || 0,
        lastTheme: parsed.lastTheme || 'dark',
        updatedAt: parsed.updatedAt || null,
      };
    }
  } catch {
    // Silencioso en entornos sin storage disponible
  }
  return {
    sessionsDark: 0,
    sessionsLight: 0,
    togglesToLight: 0,
    togglesToDark: 0,
    lastTheme: 'dark',
    updatedAt: null,
  };
}

function safeWriteMetrics(metrics) {
  try {
    localStorage.setItem(THEME_METRICS_KEY, JSON.stringify(metrics));
  } catch {
    // Silencioso en entornos restringidos
  }
}

export function trackEvent(eventName, payload = {}) {
  if (typeof window === 'undefined') return;

  try {
    window.dispatchEvent(
      new CustomEvent('portfolio:analytics', {
        detail: {
          event: eventName,
          payload,
          timestamp: new Date().toISOString(),
        },
      })
    );
  } catch {
    // Ignorar si CustomEvent no está disponible
  }

  try {
    if (typeof window.va === 'function') {
      window.va('event', { name: eventName, data: payload });
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
    if (typeof window.plausible === 'function') {
      window.plausible(eventName, { props: payload });
    }
    if (window.umami && typeof window.umami.track === 'function') {
      window.umami.track(eventName, payload);
    }
  } catch {
    // Nunca romper el flujo UI por errores de terceros
  }
}

export function recordThemeInit(theme, source = 'default') {
  const metrics = safeReadMetrics();
  if (theme === 'light') {
    metrics.sessionsLight += 1;
  } else {
    metrics.sessionsDark += 1;
  }
  metrics.lastTheme = theme;
  metrics.updatedAt = new Date().toISOString();
  safeWriteMetrics(metrics);

  trackEvent('theme_initialized', {
    theme,
    source,
    sessionsDark: metrics.sessionsDark,
    sessionsLight: metrics.sessionsLight,
  });
}

export function recordThemeToggle(fromTheme, toTheme) {
  const metrics = safeReadMetrics();
  if (toTheme === 'light') {
    metrics.togglesToLight += 1;
  } else {
    metrics.togglesToDark += 1;
  }
  metrics.lastTheme = toTheme;
  metrics.updatedAt = new Date().toISOString();
  safeWriteMetrics(metrics);

  trackEvent('theme_toggled', {
    from: fromTheme,
    to: toTheme,
    togglesToLight: metrics.togglesToLight,
    togglesToDark: metrics.togglesToDark,
  });
}

export function getThemeMetrics() {
  return safeReadMetrics();
}
