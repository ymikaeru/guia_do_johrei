# Notebook do Colab para alinhamento (stable-ts)

**Reserva.** O alinhamento agora roda local (`scripts/culto/align_local.py`). Use este arquivo apenas se o local não puder rodar e o usuário **perdeu o notebook salvo** no Drive ou quer recriar do zero. Caso contrário, ele já tem o notebook configurado com essas células.

## Setup inicial

1. Criar novo notebook em [colab.research.google.com](https://colab.research.google.com).
2. Ativar GPU: `Runtime → Change runtime type → T4 GPU → Save`. (Sem GPU vai demorar ~1h ao invés de ~30s.)
3. Salvar no Google Drive (`File → Save a copy in Drive`) e renomear pra "Culto Mensal Alignment" pra reutilizar todo mês.

## Célula 1 — instalação

```python
!pip install -q --upgrade pip setuptools wheel
!pip install -q stable-ts
print("OK")
```

> Demora ~1 min na primeira vez de cada sessão (Colab descarta o ambiente entre sessões).

## Célula 2 — upload

```python
from google.colab import files
print("Selecione 2 arquivos: culto_mensal_atual.mp3 + culto_mensal_atual.fragments.txt")
files.upload()
```

> Abre um seletor de arquivos. O usuário sobe o `.mp3` e o `.fragments.txt` do projeto local.

## Célula 3 — verificar fragments (opcional, sanity check)

```python
import pathlib
frags = [l.strip() for l in pathlib.Path("culto_mensal_atual.fragments.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
print(f"{len(frags)} parágrafos lidos do fragments.txt")
print("Primeiros 2:", frags[:2])
print("Últimos 2:", frags[-2:])
```

## Célula 4 — alinhamento forçado

```python
import stable_whisper, pathlib, json, torch

fragments = [l.strip() for l in pathlib.Path("culto_mensal_atual.fragments.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
print(f"{len(fragments)} parágrafos para alinhar")

device = 'cuda' if torch.cuda.is_available() else 'cpu'
print(f"device: {device}")

# 'medium' é bom equilíbrio para PT-BR. Use 'large-v3' se quiser máxima precisão.
model = stable_whisper.load_model('medium', device=device)

# Alinhamento forçado respeitando quebras de linha como fronteiras de segmento
text = '\n'.join(fragments)
result = model.align(
    'culto_mensal_atual.mp3',
    text=text,
    language='pt',
    original_split=True,
)

# Salva no schema esperado pelo front (begin/end por fragmento, igual ao aeneas)
out = {"fragments": []}
for i, seg in enumerate(result.segments):
    out["fragments"].append({
        "id": f"f{i+1:06d}",
        "language": "por",
        "begin": f"{seg.start:.3f}",
        "end": f"{seg.end:.3f}",
        "children": [],
        "lines": [seg.text.strip()]
    })

pathlib.Path("timestamps.json").write_text(
    json.dumps(out, ensure_ascii=False, indent=2),
    encoding="utf-8"
)
print(f"\nGerados {len(out['fragments'])} segmentos -> timestamps.json")
print(f"Esperado: {len(fragments)} parágrafos")
if len(out['fragments']) != len(fragments):
    print("AVISO: contagens diferem — alguns parágrafos foram fundidos/divididos.")
```

> Em GPU T4: ~30s pra áudio de 30min. Primeira execução baixa ~1.5GB do modelo `medium`. Se trocar pra `large-v3`, baixa ~3GB e fica ~3x mais lento, mas mais preciso.

## Célula 5 — download

```python
from google.colab import files
files.download("timestamps.json")
```

> Baixa o arquivo pro `~/Downloads/timestamps.json` do usuário. Ele renomeia/move pra `data/culto_mensal_atual.timestamps.json` no projeto.

## Troubleshooting

- **`subprocess-exited-with-error` na Célula 1** — Colab fez upgrade de Python e quebrou o setuptools. Roda `Runtime → Restart session` e tenta de novo.
- **GPU não detectada na Célula 4 (`device: cpu`)** — esqueceu de ativar T4 no runtime type. Mude e roda Célula 1 de novo (vai ter que reinstalar stable-ts).
- **Contagem de segments != parágrafos** — ver seção "Contagem de fragments difere" no SKILL.md.
- **`Align: 4%` muito lento (>5min)** — está rodando em CPU. Pare (botão de stop), ative GPU, recomece.
