---
name: culto-mensal-monthly-update
description: >
  Publica a nova orientação do Culto Mensal no projeto guia_johrei: substitui
  o MD + MP3 do mês, regenera os fragments, roda o alinhamento forçado LOCAL
  (stable-ts, scripts/culto/align_local.py), valida o timestamps.json e
  commita os arquivos juntos. Use SEMPRE que o usuário mencionar:
  "publicar culto mensal de [mês]", "atualizar culto mensal", "trocar
  orientação do mês", "novo culto", "trocar mp3 do culto", "subir culto de
  junho/julho/...", "regenerar timestamps do culto", "novo mp3 chegou",
  "novo md do culto", ou qualquer trabalho que envolva os arquivos
  `data/culto_mensal_atual.md`, `assets/audio/culto_mensal_atual.mp3` ou
  `data/culto_mensal_atual.timestamps.json`. Também trigger quando o usuário
  diz "fragments.txt do culto" ou "rodar pipeline do culto".
---

# Atualização Mensal do Culto Mensal

Você está publicando a nova orientação do Culto Mensal no projeto **guia_johrei**. O modal "Orientação do Mês" mostra uma leitura tipo karaokê (highlight + autoscroll) sincronizada com áudio via forced-alignment (stable-ts), rodado neste computador por `scripts/culto/align_local.py`. O Colab ficou só como reserva (`references/colab_cells.md`).

## Por que cada passo importa

O front (`js/culto-mensal.js`) depende de **4 arquivos sincronizados**:

| Arquivo | Função |
|---|---|
| `data/culto_mensal_atual.md` | Texto fonte (título + salmo + N parágrafos do corpo) |
| `assets/audio/culto_mensal_atual.mp3` | Áudio narrado |
| `data/culto_mensal_atual.fragments.txt` | Intermediário — N linhas, uma por parágrafo (input do alinhamento) |
| `data/culto_mensal_atual.timestamps.json` | Output do alinhamento — `begin`/`end` por parágrafo |

**Se a contagem de fragmentos no JSON divergir do nº de parágrafos do MD, o highlight no front vai pra parágrafo errado.** Validação no passo 4 protege contra isso.

## Workflow (5 passos)

### Passo 1: Confirmar arquivos novos

Pergunte ao usuário onde estão o novo MD e o novo MP3. Padrões típicos:

- "ambos em `~/Downloads/`" — listar os arquivos, achar o `.md` e o `.mp3` correspondentes (geralmente nomeados com o mês ou data)
- caminhos explícitos
- "já coloquei no lugar" — pular pro Passo 2

Quando confirmar, copie pros caminhos canônicos (use forward-slash mesmo no Windows, funciona em todo bash):

```bash
cp <user-md-path> data/culto_mensal_atual.md
cp <user-mp3-path> assets/audio/culto_mensal_atual.mp3
```

**Validar estrutura do MD antes de continuar.** O `parseMarkdown` em `js/culto-mensal.js` assume:
- Linha não-vazia 1 = título (ex.: `Culto Mensal 1º – junho – 2026`)
- Linha não-vazia 2 = salmo (ex.: `Salmo – 24 – Ensinamentos da Salvação`)
- Resto = corpo (parágrafos separados por linha em branco)

Se o MD não tem título ou salmo nas duas primeiras linhas não-vazias, o `bodyBlocks.slice(2)` vai pular parágrafos do corpo erroneamente. Avise o usuário e ajuste o MD ou peça o arquivo correto.

### Passo 2: Gerar fragments.txt

```bash
python scripts/aeneas/prepare_fragments.py
```

Deve imprimir `OK: N fragmentos -> data/culto_mensal_atual.fragments.txt`. **Anote o N** — será usado pra validar o alinhamento depois.

Se o número parecer estranho (típico: 30-60 parágrafos por orientação), inspecione `data/culto_mensal_atual.fragments.txt` antes de continuar. Cada linha deve ser um parágrafo completo, sem markdown residual.

### Passo 3: Alinhamento local

Rode na raiz do repositório:

```bash
~/.venvs/culto-align/bin/python scripts/culto/align_local.py
```

(Para o Culto Especial ou de Finados, passe o slug: `... align_local.py culto_especial_atual`.)

Grava direto em `data/culto_mensal_atual.timestamps.json`. Usa o mesmo modelo e parâmetros do caderno antigo do Colab (`medium`, `language='pt'`, `original_split=True`). Num Mac com chip Apple roda no processador e leva menos de 3 min para ~38 min de áudio; a GPU do Mac (MPS) **não funciona** nessa etapa (float64), não tente forçá-la. Rode em segundo plano se o áudio for longo.

**Se o ambiente não existir** (computador novo), prepare uma vez:

```bash
brew install ffmpeg
python3 -m venv ~/.venvs/culto-align
~/.venvs/culto-align/bin/pip install stable-ts certifi
```

A primeira execução baixa o modelo (~1,5 GB) para `~/.cache/whisper`.

O roteiro termina com código 2 e um AVISO se o nº de segmentos diferir do nº de parágrafos. Um `UserWarning: N/M segments failed to align` é esperado quando há linhas muito curtas na abertura (ver Passo 4).

**Só use o Colab** se o alinhamento local não puder rodar neste computador; nesse caso siga `references/colab_cells.md` e mova o `timestamps.json` baixado para `data/culto_mensal_atual.timestamps.json`.

### Passo 4: Validar

Depois rode esta validação inline (Python via `python -c`):

```python
import json, pathlib, sys

ts = json.loads(pathlib.Path("data/culto_mensal_atual.timestamps.json").read_text(encoding="utf-8"))
frags = ts.get("fragments", [])
expected = sum(1 for l in pathlib.Path("data/culto_mensal_atual.fragments.txt").open(encoding="utf-8") if l.strip())

print(f"Fragmentos no JSON: {len(frags)}")
print(f"Parágrafos esperados: {expected}")
print(f"Match: {'OK' if len(frags) == expected else 'MISMATCH'}")

if frags:
    total = float(frags[-1]['end'])
    print(f"Duração total: {total:.1f}s ({total/60:.1f}min)")
    suspicious = [(i, float(f['end']) - float(f['begin']), f['lines'][0][:50])
                  for i, f in enumerate(frags)
                  if (float(f['end']) - float(f['begin']) > 90
                      or float(f['end']) - float(f['begin']) < 0.15)]
    if suspicious:
        print(f"\n{len(suspicious)} fragmento(s) com duração suspeita:")
        for i, dur, preview in suspicious[:5]:
            print(f"  #{i:03d}  {dur:6.2f}s  '{preview}…'")
```

Critérios:

- **Match de contagem é obrigatório.** Se diverge: NÃO commita. Inspecione `lines` no JSON vs parágrafos no MD pra achar onde o stable-ts juntou/separou. Opções: (a) ajustar manualmente o JSON, (b) re-rodar com `--model large-v3`, (c) ajustar parágrafos no MD pra evitar ambiguidades.

- **Duração total** deve bater com a duração do MP3 (±5s). Se diverge muito, alinhamento falhou em algum trecho.

- **Fragmentos muito curtos** (`< 0.15s`) costumam ser frases tipo "Bom dia." ou "Meishu Sama diz:" — pode ser aceitável. Mostre ao usuário e confirme.

- **Fragmentos muito longos** (`> 90s`) costumam significar que o narrador pulou um parágrafo (e o stable-ts esticou o anterior pra cobrir o gap). Inspecione pessoalmente os 1-2 fragmentos longos.

- **Abertura e encerramento precisam de conferência à mão.** É o ponto fraco conhecido do alinhamento: as primeiras linhas ("Palavras de Orientação…", "Bom dia.") costumam sair com duração zero e empurradas alguns segundos para a frente, e a última linha costuma esticar até o fim do arquivo. Olhe os 3 primeiros e os 2 últimos fragmentos; meça onde a fala começa e termina de fato (por exemplo `ffmpeg -i <mp3> -af silencedetect=noise=-35dB:d=0.4 -f null -` nos primeiros e nos últimos 40 s) e corrija só `begin`/`end` desses fragmentos no JSON. Diga ao usuário quais tempos foram corrigidos e de onde vieram; não chute valores.

Se tudo OK, prossiga. Se algo estranho, mostre ao usuário e pergunte como proceder.

### Passo 5: Commit

Por `CLAUDE.md` do projeto, você está auto-autorizado a commitar trabalho concluído e validado. Use a convenção do projeto (mensagem em inglês, co-author trailer):

**Antes de commitar, anexe a versão ao registro** (`data/culto_mensal_versions.json`).
É o que faz o card do Culto Mensal no admin (`caminho_da_felicidade`) **resetar** pra
esta gravação, guardando a anterior só pra comparação (nada é apagado — o admin fatia
os eventos por `published_at`). Acrescenta um objeto ao array com o título (1ª linha
do MD) e o timestamp UTC de publicação:

```bash
python - <<'PY'
import json, pathlib, datetime
p = pathlib.Path("data/culto_mensal_versions.json")
arr = json.loads(p.read_text(encoding="utf-8")) if p.exists() else []
title = next(l.strip() for l in pathlib.Path("data/culto_mensal_atual.md").read_text(encoding="utf-8").splitlines() if l.strip())
now = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
if not any(v.get("title") == title for v in arr):
    arr.append({"title": title, "published_at": now})
    p.write_text(json.dumps(arr, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("registro atualizado:", title, now)
else:
    print("título já está no registro — nada a fazer")
PY
```

```bash
git -c core.autocrlf=false add \
  data/culto_mensal_atual.md \
  data/culto_mensal_atual.fragments.txt \
  data/culto_mensal_atual.timestamps.json \
  data/culto_mensal_versions.json \
  assets/audio/culto_mensal_atual.mp3

git -c core.autocrlf=false commit -m "$(cat <<'EOF'
feat(culto-mensal): update monthly orientation — <MES>/<ANO>

<N> paragraphs, <DURAÇÃO> min audio.
Forced alignment via stable-ts, run locally.

Co-Authored-By: <a linha de atribuição desta sessão>
EOF
)"
```

Substitua `<MES>`, `<ANO>`, `<N>`, `<DURAÇÃO>` pelos valores reais (extraídos do MD e do timestamps.json).

**NÃO faça push automaticamente** — deixa o usuário decidir quando publicar (testar local antes geralmente).

Depois do commit, mostre:
- Hash do commit
- `git status` (deve estar limpo)
- Lembrete de teste: `python -m RangeHTTPServer 8004` e abrir o modal do Culto Mensal.
  Em localhost o `guiaDataUrl` lê de `data/` local, então dá pra testar a gravação
  nova antes de publicar (ver memória `guia-data-served-from-supabase-bucket`).
- **Publicação tem 2 passos, host primeiro** (os dados vêm do Storage, o MP3 do host):
  1. `git push` → GitHub Pages publica o MP3 + código (~90s; confirme o deploy).
  2. **Depois do deploy:** `node scripts/upload_to_storage.mjs --confirm culto_mensal_atual.md culto_mensal_atual.timestamps.json culto_mensal_versions.json`
     — sobe MD + timestamps + registro de versões pro bucket. **Subconjunto** (não a
     whitelist toda). O roteiro tem uma trava: se disser que o bucket mudou por
     fora, NÃO use `--force`; traga a diferença para `data/` antes (ver
     `docs/PUBLICACAO.md`). Se subir o
     Storage antes do deploy, o Mensal fica com texto novo + áudio velho até o deploy.

## Casos especiais

### Só o MD mudou (revisão de texto após gravação)
Comum. Mesmo workflow — o alinhamento muda porque os parágrafos mudaram. Não pule o Passo 3.

### Só o MP3 mudou (regravação)
Raro mas acontece. Mesmo workflow — o alinhamento muda porque o áudio mudou. Não pule o Passo 3.

### Contagem de fragments difere do nº de parágrafos
Inspecione o `lines` de cada fragmento no JSON e compare com o `bodyBlocks` que o front esperaria (rode `prepare_fragments.py` e veja `fragments.txt`).

Causas comuns:
- Narrador pulou um parágrafo curto (tipo "Meishu Sama diz:") → stable-ts juntou no anterior. Fix: editar o JSON manualmente pra inserir um fragmento com `begin == end` no índice certo.
- Parágrafo muito longo foi quebrado pelo stable-ts em 2 fragmentos. Fix: mergear no JSON, somando os spans.

Se >5 fragmentos divergem, considere re-rodar com `--model large-v3` (baixa ~3 GB, mais lento).

### Audio bar não aparece no front após commit
Cache do browser. Bumpe a versão de `js/culto-mensal.js` em `index.html` (ex.: de `v=14` pra `v=15`). NÃO esquece de fazer isso se mudou qualquer coisa em `js/culto-mensal.js`, `css/culto-mensal.css` ou parsing do MD.

### `prepare_fragments.py` não existe ou foi modificado
Este script está em `scripts/aeneas/prepare_fragments.py`. Se foi removido/movido, NÃO improvise — pergunte ao usuário onde está ou peça pra restaurar. A lógica dele tem que espelhar `parseMarkdown` em `js/culto-mensal.js` (pula 2 primeiros blocks = título + salmo).

### Servidor local não suporta seek de áudio
Use `python -m RangeHTTPServer 8004` ao invés de `python -m http.server`. O `http.server` padrão NÃO suporta HTTP Range requests, então o timeline do `<audio>` não funciona. `fast_start.sh` já usa RangeHTTPServer com fallback.

## O que NÃO fazer

- **Não inventar timestamps.** Se o alinhamento falhar, rode de novo ou mostre o erro ao usuário. JSON inventado vai dessincronizar o highlight do front.
- **Não commitar com count mismatch.** O front vai apontar pra parágrafos errados — pior que não ter highlight nenhum.
- **Não push automático.** O usuário testa local primeiro.
- **Não modificar `js/culto-mensal.js` ou `css/culto-mensal.css` neste workflow.** Esta skill é só sobre conteúdo mensal. Mudanças de código entram em outros commits.
