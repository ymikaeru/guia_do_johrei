-- ============================================================================
-- Contagem anônima das condições consultadas no Guia do Johrei
-- (auditoria de 12/2026, ID-19)
--
-- Antes: cada consulta virava uma linha em site_events com o nome da condição
-- junto do anon_id (identificador que fica no aparelho) e do session_id.
-- Isso formava, por aparelho, um histórico das condições de saúde consultadas.
--
-- Agora: o site só soma +1 numa tabela por (dia, condição, origem). Não entra
-- nenhum identificador, nem horário: dá para saber O QUE se consulta, não QUEM.
--
-- Rodar no SQL Editor do Supabase ANTES de publicar a versão nova do site
-- (o site chama a função guia_contar_condicao; sem ela, a soma se perde).
-- Pode rodar de novo sem problema.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.guia_condicao_contagem (
  dia        date    NOT NULL,                  -- dia no fuso de São Paulo
  condicao   text    NOT NULL,                  -- nome da condição, como aparece no site
  origem     text    NOT NULL DEFAULT 'mapa',   -- 'mapa' | 'home'
  consultas  bigint  NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, condicao, origem),
  CONSTRAINT guia_condicao_contagem_origem_chk CHECK (origem IN ('mapa', 'home')),
  CONSTRAINT guia_condicao_contagem_nome_chk   CHECK (char_length(condicao) BETWEEN 1 AND 120)
);

ALTER TABLE public.guia_condicao_contagem ENABLE ROW LEVEL SECURITY;

-- Ninguém escreve direto na tabela: só a função abaixo. Leitura só para admin.
REVOKE ALL ON public.guia_condicao_contagem FROM anon, authenticated;
GRANT SELECT ON public.guia_condicao_contagem TO authenticated;

DROP POLICY IF EXISTS "Admins can read guia_condicao_contagem" ON public.guia_condicao_contagem;
CREATE POLICY "Admins can read guia_condicao_contagem"
  ON public.guia_condicao_contagem
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- Função chamada pelo site (chave pública): soma 1 consulta.
-- Não recebe nem guarda identificador algum.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guia_contar_condicao(p_condicao text, p_origem text DEFAULT 'mapa')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_dia    date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_nome   text := btrim(coalesce(p_condicao, ''));
  v_origem text := CASE WHEN p_origem = 'home' THEN 'home' ELSE 'mapa' END;
BEGIN
  -- Nome fora do formato dos nomes do guia: ignora em silêncio.
  IF char_length(v_nome) NOT BETWEEN 1 AND 120 OR v_nome ~ '[<>"&\\`[:cntrl:]]' THEN
    RETURN;
  END IF;

  -- Teto de nomes diferentes por dia (o guia tem 88 condições): impede que
  -- alguém com a chave pública encha a tabela com nomes inventados.
  IF NOT EXISTS (SELECT 1 FROM public.guia_condicao_contagem
                  WHERE dia = v_dia AND condicao = v_nome AND origem = v_origem)
     AND (SELECT count(*) FROM public.guia_condicao_contagem WHERE dia = v_dia) >= 400 THEN
    RETURN;
  END IF;

  INSERT INTO public.guia_condicao_contagem AS c (dia, condicao, origem, consultas)
  VALUES (v_dia, v_nome, v_origem, 1)
  ON CONFLICT (dia, condicao, origem)
  DO UPDATE SET consultas = c.consultas + 1;
END;
$$;

REVOKE ALL ON FUNCTION public.guia_contar_condicao(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.guia_contar_condicao(text, text) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- Histórico: leva para a tabela nova a soma do que já foi registrado em
-- site_events, para o painel não começar do zero. Só a soma por dia e
-- condição; nenhum identificador é copiado. Dias que já têm contagem ficam
-- como estão (por isso pode rodar de novo).
-- ----------------------------------------------------------------------------
INSERT INTO public.guia_condicao_contagem (dia, condicao, origem, consultas)
SELECT (created_at AT TIME ZONE 'America/Sao_Paulo')::date                AS dia,
       btrim(props->>'condicao')                                          AS condicao,
       CASE WHEN props->>'origem' = 'home' THEN 'home' ELSE 'mapa' END    AS origem,
       count(*)                                                           AS consultas
  FROM public.site_events
 WHERE site = 'johrei'
   AND event_type = 'cta'
   AND props->>'label' = 'focal_point'
   AND char_length(btrim(coalesce(props->>'condicao', ''))) BETWEEN 1 AND 120
 GROUP BY 1, 2, 3
ON CONFLICT (dia, condicao, origem) DO NOTHING;
