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
      const perfilData = await getPerfil(signal);
      setPerfil(perfilData);

      if (perfilData?.cv_url_activo) {
        try {
          const cvData = await getCvActivo(signal);
          setCvActivo(cvData);
        } catch (cvErr) {
          if (cvErr.name === 'AbortError') throw cvErr;
          setCvActivo(null);
        }
      } else {
        setCvActivo(null);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'No se pudo cargar el perfil');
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
