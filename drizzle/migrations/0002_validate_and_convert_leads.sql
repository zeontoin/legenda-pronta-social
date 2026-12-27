ALTER TABLE public.leads ADD CONSTRAINT leads_valid_fields CHECK (length(trim(nome)) BETWEEN 2 AND 120 AND length(whatsapp) BETWEEN 8 AND 30 AND whatsapp ~ '^[0-9+()[:space:]-]+$' AND length(trim(nome_loja)) BETWEEN 2 AND 160 AND length(trim(o_que_vende)) BETWEEN 2 AND 1000 AND posts_por_semana BETWEEN 1 AND 100);
ALTER TABLE public.clients ADD CONSTRAINT clients_valid_fields CHECK (length(trim(nome)) BETWEEN 2 AND 120 AND length(whatsapp) BETWEEN 8 AND 30 AND whatsapp ~ '^[0-9+()[:space:]-]+$' AND length(trim(nome_loja)) BETWEEN 2 AND 160 AND length(trim(o_que_vende)) BETWEEN 2 AND 1000 AND posts_por_semana BETWEEN 1 AND 100 AND status IN ('novo','ativo','pausado'));
CREATE OR REPLACE FUNCTION public.convert_lead(_lead_id uuid) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE result uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Acesso restrito ao administrador'; END IF;
  INSERT INTO public.clients (lead_id, nome, whatsapp, nome_loja, o_que_vende, posts_por_semana)
  SELECT id, nome, whatsapp, nome_loja, o_que_vende, posts_por_semana FROM public.leads WHERE id = _lead_id
  ON CONFLICT (lead_id) DO UPDATE SET lead_id = EXCLUDED.lead_id
  RETURNING id INTO result;
  IF result IS NULL THEN RAISE EXCEPTION 'Lead não encontrado'; END IF;
  RETURN result;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.convert_lead(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.convert_lead(uuid) TO authenticated;