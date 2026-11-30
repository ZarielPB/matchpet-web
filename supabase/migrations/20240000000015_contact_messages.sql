-- Formulario de contacto de la portada: guarda las consultas en la base.
-- Solo se puede insertar (anon y authenticated); nadie las lee desde la API: se consultan en el panel de Supabase.
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 3 AND 80),
  email      text NOT NULL CHECK (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' AND char_length(email) <= 100),
  phone      text CHECK (phone IS NULL OR char_length(phone) <= 8),
  interest   text NOT NULL CHECK (char_length(interest) <= 80),
  message    text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 10 AND 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.contact_messages FROM anon, authenticated;
GRANT INSERT ON public.contact_messages TO anon, authenticated;
CREATE POLICY "contact_messages_insert" ON public.contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (true); -- los límites están en los CHECK de la tabla
