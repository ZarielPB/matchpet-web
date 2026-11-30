-- PENDIENTE DE APLICAR (SQL Editor de Supabase o `supabase db push`).
-- Regla de negocio: sin cuestionario de compatibilidad no se puede crear una solicitud de adopción
-- (la interfaz ya lo exige; esto lo hace valer también en la base).
CREATE OR REPLACE FUNCTION public.require_quiz_before_application()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.compatibility_profiles c WHERE c.user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'Primero completa el cuestionario de compatibilidad.' USING ERRCODE = '22023';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS applications_require_quiz ON public.adoption_applications;
CREATE TRIGGER applications_require_quiz BEFORE INSERT ON public.adoption_applications
  FOR EACH ROW EXECUTE FUNCTION public.require_quiz_before_application();
