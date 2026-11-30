-- ============================================================================
-- MATCHPET — QA: endurecimiento de seguridad e integridad
-- ----------------------------------------------------------------------------
-- 1. Escalada de privilegios: la política profiles_update_own permitía a cualquier
--    usuario autenticado ejecutar UPDATE profiles SET role = 'refugio' sobre su
--    propia fila (y cambiar su correo). Ahora solo puede editar full_name.
-- 2. Pérdida de datos: borrar una mascota arrastraba (ON DELETE CASCADE) las
--    solicitudes y entregas de adopción. Se bloquea si ya hay adopción aprobada.
-- ============================================================================
REVOKE UPDATE ON public.profiles FROM authenticated, anon;
GRANT UPDATE (full_name) ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.block_delete_pet_with_adoption()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF pg_trigger_depth() > 1 THEN RETURN OLD; END IF; -- borrado en cascada (cuenta/refugio): no se bloquea
  IF EXISTS (
    SELECT 1 FROM public.adoption_applications a
    WHERE a.pet_id = OLD.id AND a.status IN ('aprobada', 'completada')
  ) THEN
    RAISE EXCEPTION 'No se puede eliminar una mascota con una adopción aprobada o completada.'
      USING ERRCODE = '22023';
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS pets_block_delete_with_adoption ON public.pets;
CREATE TRIGGER pets_block_delete_with_adoption
  BEFORE DELETE ON public.pets
  FOR EACH ROW EXECUTE FUNCTION public.block_delete_pet_with_adoption();
