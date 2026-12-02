-- Migración 3: Cierre de políticas admin en tablas de fase 2 y revocación de permisos sobrantes en usuarios

ALTER POLICY "admin puede todo en perfil_traduccion" ON public.perfil_traduccion TO authenticated USING (public.es_admin()) WITH CHECK (public.es_admin());
ALTER POLICY "admin puede todo en experiencia_traduccion" ON public.experiencia_traduccion TO authenticated USING (public.es_admin()) WITH CHECK (public.es_admin());
ALTER POLICY "admin puede todo en habilidad_traduccion" ON public.habilidad_traduccion TO authenticated USING (public.es_admin()) WITH CHECK (public.es_admin());
ALTER POLICY "admin puede todo en educacion_traduccion" ON public.educacion_traduccion TO authenticated USING (public.es_admin()) WITH CHECK (public.es_admin());
ALTER POLICY "admin puede todo en proyecto_traduccion" ON public.proyecto_traduccion TO authenticated USING (public.es_admin()) WITH CHECK (public.es_admin());
ALTER POLICY "admin puede leer analytics" ON public.vista_analytics TO authenticated USING (public.es_admin());
REVOKE SELECT ON TABLE public.usuarios FROM anon;
REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLE public.usuarios FROM anon, authenticated;
