CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE _user_id = auth.uid() AND user_id = auth.uid() AND role = _role
  );
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.stamp_lead_consent_time()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
AS $$
BEGIN
  NEW.consentimento_em := statement_timestamp();
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.stamp_lead_consent_time() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER stamp_lead_consent_time BEFORE INSERT ON public.leads
FOR EACH ROW EXECUTE FUNCTION public.stamp_lead_consent_time();

DO $$
DECLARE
  admin_id uuid;
  other_id uuid := gen_random_uuid();
  previous_claims text := current_setting('request.jwt.claims', true);
  previous_sub text := current_setting('request.jwt.claim.sub', true);
BEGIN
  SELECT user_id INTO admin_id FROM public.user_roles WHERE role = 'admin' LIMIT 1;
  IF admin_id IS NULL THEN RAISE EXCEPTION 'Role regression requires an existing administrator'; END IF;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', other_id, 'role', 'authenticated')::text, true);
  IF public.has_role(admin_id, 'admin') THEN RAISE EXCEPTION 'Other accounts can inspect administrator membership'; END IF;
  IF public.has_role(other_id, 'admin') THEN RAISE EXCEPTION 'Non-administrator gained administrator access'; END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', admin_id, 'role', 'authenticated')::text, true);
  IF NOT public.has_role(admin_id, 'admin') THEN RAISE EXCEPTION 'Administrator cannot check own role'; END IF;
  IF public.has_role(other_id, 'admin') THEN RAISE EXCEPTION 'Administrator can inspect another account'; END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF public.has_role(admin_id, 'admin') THEN RAISE EXCEPTION 'Unauthenticated role lookup disclosed membership'; END IF;
  PERFORM set_config('request.jwt.claims', coalesce(previous_claims, ''), true);
  PERFORM set_config('request.jwt.claim.sub', coalesce(previous_sub, ''), true);
END;
$$;

DO $$
DECLARE
  stored_time timestamptz;
BEGIN
  BEGIN
    INSERT INTO public.leads (nome, whatsapp, nome_loja, o_que_vende, posts_por_semana, consentimento, consentimento_em)
    VALUES ('Teste segurança', '11900000000', 'Loja teste', 'Produtos teste', 3, true, '2000-01-01T00:00:00Z')
    RETURNING consentimento_em INTO stored_time;
    IF stored_time IS DISTINCT FROM statement_timestamp() THEN RAISE EXCEPTION 'Caller controls consent timestamp'; END IF;
    RAISE EXCEPTION USING ERRCODE = 'Z0001', MESSAGE = 'Rollback successful consent regression fixture';
  EXCEPTION WHEN SQLSTATE 'Z0001' THEN NULL;
  END;
END;
$$;