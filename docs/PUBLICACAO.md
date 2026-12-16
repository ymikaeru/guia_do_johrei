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

## O que já está em produção (16/12/2026)

- Os **textos novos** (seis `tab_*.json`, `guia_atendimento.json`,
  `related_v2.json`) foram enviados ao bucket com
  `node scripts/upload_to_storage.mjs --confirm <arquivos>` (chave em
  `.env.local`, fora do git).
- O `main` recebeu só o ajuste que mantém os links antigos dos artigos
  renomeados (`js/slug-aliases.js`). O visual continua o antigo.
- Etiquetas: `site-antigo` = código de antes de tudo; `site-antigo-textos-novos`
  = código atual da produção (visual antigo, pronto para os textos novos).

## Corrigir um texto sem desfazer outra correção

1. Corrigir em `data/` (e em `data/_source/` quando houver) e registrar no git.
2. `node scripts/upload_to_storage.mjs --confirm <arquivo>`.

Antes de enviar, o roteiro compara cada arquivo do bucket com o último estado
que ele conhece (`scripts/bucket_enviado.json`, no git). Se o bucket mudou por
fora (painel do CdF, outra sessão), ele **não envia** e diz qual arquivo: trazer
a correção para `data/`, rodar `--registrar` e enviar de novo. Só `--force`
envia por cima. Registrar `scripts/bucket_enviado.json` junto com os dados.

## Pôr o novo visual em produção (depois de aprovado)

Aplicar o pedido #98 (`feat/reader-improvements` → `main`). Os textos já estão
no bucket; se algum arquivo de `data/` mudar depois, reenviar com o roteiro acima.

## Voltar ao visual antigo

`git push --force origin site-antigo-textos-novos:main`. Os textos não precisam
ser trocados.

## Voltar também aos textos antigos

Os textos antigos são os de `data/` na etiqueta `site-antigo`:
`git checkout site-antigo -- data`, enviar os oito arquivos com o roteiro e
desfazer o checkout. Nesse caso usar `site-antigo` também para o código.

## Apagar o link provisório

Apagar o repositório `guia_do_johrei_novo` no GitHub (Settings → Delete).
