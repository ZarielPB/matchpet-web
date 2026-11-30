-- PENDIENTE DE APLICAR (SQL Editor de Supabase o `supabase db push`).
-- 1. Contacto de la portada: guarda las consultas en la base (hoy solo se abre el correo del usuario).
--    Solo se puede insertar; nadie las lee desde la API, se consultan en el panel de Supabase.
-- 2. Regla de negocio: sin cuestionario de compatibilidad no se puede crear una solicitud de adopción
--    (la interfaz ya lo exige; esto lo hace valer también en la base).
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 3 AND 80),
  email      text NOT NULL CHECK (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' AND char_length(email) <= 120),
  phone      text CHECK (phone IS NULL OR char_length(phone) <= 20),
  interest   text NOT NULL CHECK (char_length(interest) <= 80),
  message    text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 10 AND 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.contact_messages FROM anon, authenticated;
GRANT INSERT ON public.contact_messages TO anon, authenticated;
CREATE POLICY "contact_messages_insert" ON public.contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (true); -- los límites están en los CHECK de la tabla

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
