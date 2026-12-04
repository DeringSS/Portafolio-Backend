import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getCvActivo, getPerfil } from '../lib/api.js';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [perfil, setPerfil] = useState(null);
  const [cvActivo, setCvActivo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSiteData = useCallback(async (signal) => {
    setLoading(true);
    setError(null);

    try {
      const [perfilRes, cvRes] = await Promise.allSettled([
        getPerfil(signal),
        getCvActivo(signal),
      ]);

      if (perfilRes.status === 'fulfilled') {
        setPerfil(perfilRes.value);
      } else if (perfilRes.reason?.name !== 'AbortError') {
        setError(perfilRes.reason?.message || 'No se pudo cargar el perfil');
      }

      if (cvRes.status === 'fulfilled') {
        setCvActivo(cvRes.value);
      } else {
        setCvActivo(null);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadSiteData(controller.signal);
    return () => controller.abort();
  }, [loadSiteData]);

  const cvUrl = cvActivo?.archivo_url || perfil?.cv_url_activo || null;

  return (
    <SiteContext.Provider
      value={{
        perfil,
        cvActivo,
        cvUrl,
        loading,
        error,
        reload: () => loadSiteData(),
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite debe utilizarse dentro de SiteProvider');
  }
  return ctx;
}
