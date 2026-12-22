-- ==============================================================================
-- translation_reports_guia: endurece o INSERT anônimo
--
-- A policy original só conferia o tamanho de selected_text, article_id e
-- description. Com a chave pública (anon) dava para gravar direto pela API:
--   - status 'verified'/'corrected' e pt_before/pt_after forjados (colunas que
--     só o painel admin deveria preencher);
--   - page_url com "javascript:" ou endereço de phishing (o painel e o e-mail
--     de aviso transformam esse campo em link);
--   - article_title, tab, page_url e user_agent sem limite de tamanho.
--
-- O que muda: o público só grava as colunas do formulário, com os mesmos tetos
-- que js/translation-report.js já aplica no navegador. Leitura, edição e
-- exclusão continuam restritas a admins (policies originais, intocadas).
--
-- Execute no SQL Editor do Supabase Dashboard:
-- https://supabase.com/dashboard/project/succhmnbajvbpmoqrktq/sql/new
-- Pode rodar mais de uma vez sem efeito colateral.
-- ==============================================================================

DROP POLICY IF EXISTS "Anyone can submit reports" ON public.translation_reports_guia;

CREATE POLICY "Anyone can submit reports"
ON public.translation_reports_guia
FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(selected_text) BETWEEN 2 AND 2000
  AND char_length(article_id) BETWEEN 1 AND 200
  AND char_length(coalesce(description, '')) <= 500
  AND char_length(coalesce(article_title, '')) <= 500
  AND char_length(tab) <= 50
  AND char_length(coalesce(page_url, '')) <= 1000
  -- só endereço web; http é aceito para o teste em localhost
  AND (page_url IS NULL OR page_url ~* '^https?://')
  AND char_length(coalesce(user_agent, '')) <= 500
  AND coalesce(client_lang, 'pt') IN ('pt', 'ja', 'en')
  AND (paragraph_index IS NULL OR paragraph_index BETWEEN 0 AND 10000)
  -- colunas do painel admin: o público não define
  AND status = 'open'
  AND pt_before IS NULL
  AND pt_after IS NULL
  AND corrected_at IS NULL
  AND verified_at IS NULL
);

-- Segunda trava: o papel anon só tem permissão de INSERT nas colunas do
-- formulário. id, status e created_at ficam com o valor padrão da tabela.
REVOKE INSERT ON public.translation_reports_guia FROM anon;
GRANT INSERT (article_id, article_title, tab, page_url, selected_text,
              description, user_agent, client_lang, paragraph_index)
  ON public.translation_reports_guia TO anon;

-- Verificação (deve listar a policy nova e as três de admin):
-- SELECT policyname, cmd, roles FROM pg_policies WHERE tablename = 'translation_reports_guia';
--
-- Teste pela API com a chave pública (os dois devem ser recusados, 401/403):
--   corpo com "status":"verified"
--   corpo com "page_url":"javascript:alert(1)"
