# Publicação: link provisório, troca e volta ao site antigo

## Onde está cada coisa

| | Endereço | De onde vem |
|---|---|---|
| Site em produção (antigo) | https://www.cmu.org.br/guia_do_johrei/ | repositório `ymikaeru/guia_do_johrei`, ramo `main` |
| Link provisório (novo) | https://www.cmu.org.br/guia_do_johrei_novo/ | repositório `ymikaeru/guia_do_johrei_novo`, ramo `main` |
| Trabalho novo | — | ramo `feat/reader-improvements` (só local) |

Os **textos** do site em produção não vêm do repositório: vêm do bucket público
`guia-data` do Supabase (`js/supabase-config.js`), enviados pelo painel de
administração do Caminho da Felicidade. O link provisório é diferente: lê a
pasta `data/` publicada junto com ele, não é indexado por buscadores e não
envia estatísticas (regra em `js/supabase-config.js`, pelo caminho
`/guia_do_johrei_novo/`).

## Atualizar o link provisório

```bash
./scripts/publicar_previa.sh
```

Envia o estado do ramo atual, sem histórico e sem a pasta `revisao/`.

## Pôr o site novo em produção (depois de aprovado)

1. Marcar o site antigo, para poder voltar:
   `git tag site-antigo origin/main && git push origin site-antigo`
2. Guardar os textos atuais do bucket (os arquivos `tab_*.json`,
   `guia_atendimento.json`, `related_v2.json`). Em 16/12/2026 eles eram iguais
   aos do `main`, com uma exceção: em `pratica_031` ("Sobre o Johrei em
   Animais") o último parágrafo foi retirado pelo painel. O ramo novo ainda
   tem esse parágrafo: decidir antes de enviar.
3. Juntar `feat/reader-improvements` ao `main` e enviar (`git push origin main`).
4. Enviar ao bucket os arquivos de `data/` que mudaram: os seis `tab_*.json`,
   `guia_atendimento.json` e `related_v2.json`.

Os passos 3 e 4 devem ser feitos juntos: o layout novo com textos antigos
funciona, mas mostra as traduções antigas e as citações em destaque deixam de
bater com os artigos.

## Voltar ao site antigo

1. `git push --force origin site-antigo:main` (repõe o código antigo).
2. Reenviar ao bucket os arquivos guardados no passo 2.

## Apagar o link provisório

Apagar o repositório `guia_do_johrei_novo` no GitHub (Settings → Delete).
