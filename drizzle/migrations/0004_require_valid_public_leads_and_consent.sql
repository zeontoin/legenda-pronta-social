ALTER TABLE public.leads ADD COLUMN consentimento boolean NOT NULL DEFAULT false;
ALTER POLICY "Público pode apenas enviar leads" ON public.leads
WITH CHECK (
  consentimento IS TRUE
  AND char_length(nome) BETWEEN 2 AND 120 AND char_length(btrim(nome)) >= 2
  AND char_length(whatsapp) BETWEEN 8 AND 30 AND char_length(btrim(whatsapp)) >= 8
  AND whatsapp ~ '^[0-9+()[:space:]-]+$'
  AND char_length(nome_loja) BETWEEN 2 AND 160 AND char_length(btrim(nome_loja)) >= 2
  AND char_length(o_que_vende) BETWEEN 2 AND 1000 AND char_length(btrim(o_que_vende)) >= 2
  AND posts_por_semana BETWEEN 1 AND 100
);