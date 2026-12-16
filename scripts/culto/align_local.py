#!/usr/bin/env python3
"""
Alinhamento forçado do Culto Mensal rodando neste computador (sem Colab).

Mesmo modelo e parâmetros da Célula 4 do caderno do Colab: stable-ts,
modelo 'medium', language='pt', original_split=True. Lê o fragments.txt
(uma linha por parágrafo) e o MP3, grava o timestamps.json no formato que
js/culto-mensal.js espera.

Preparo (uma vez por computador):
    brew install ffmpeg                      # macOS
    python3 -m venv ~/.venvs/culto-align
    ~/.venvs/culto-align/bin/pip install stable-ts certifi

Uso (na raiz do repositório):
    python3 scripts/aeneas/prepare_fragments.py
    ~/.venvs/culto-align/bin/python scripts/culto/align_local.py
    ~/.venvs/culto-align/bin/python scripts/culto/align_local.py culto_especial_atual
    ... --model large-v3        # mais preciso, mais lento
    ... --out /caminho/x.json   # grava em outro lugar (para comparar)
    ... --device cpu            # força o processador
"""
import argparse
import json
import os
import sys
import time
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug", nargs="?", default="culto_mensal_atual")
    ap.add_argument("--model", default="medium")
    ap.add_argument("--out")
    ap.add_argument("--device", choices=["cuda", "mps", "cpu"])
    args = ap.parse_args()

    audio = REPO / "assets" / "audio" / f"{args.slug}.mp3"
    frag_file = REPO / "data" / f"{args.slug}.fragments.txt"
    out = Path(args.out) if args.out else REPO / "data" / f"{args.slug}.timestamps.json"
    for p in (audio, frag_file):
        if not p.exists():
            print(f"ERRO: não encontrei {p}", file=sys.stderr)
            return 1

    fragments = [l.strip() for l in frag_file.read_text(encoding="utf-8").splitlines() if l.strip()]
    print(f"{len(fragments)} parágrafos para alinhar")

    # O Python instalado pelo python.org no macOS não traz os certificados
    # raiz; sem isto o download do modelo falha com erro de SSL.
    if not os.environ.get("SSL_CERT_FILE"):
        try:
            import certifi
            os.environ["SSL_CERT_FILE"] = certifi.where()
        except ImportError:
            pass

    import torch
    import stable_whisper

    if args.device:
        devices = [args.device]
    elif torch.cuda.is_available():
        devices = ["cuda"]
    else:
        # A GPU do Mac (MPS) não serve aqui: o alinhamento do Whisper usa
        # float64, que o MPS não aceita. No processador de um chip Apple um
        # áudio de 38 min alinha em menos de 3 min (medido em 16/12/2026).
        devices = ["cpu"]

    result = None
    for device in devices:
        print(f"device: {device} | modelo: {args.model}")
        t0 = time.time()
        try:
            model = stable_whisper.load_model(args.model, device=device)
            # Quebras de linha são as fronteiras dos segmentos (um por parágrafo)
            result = model.align(str(audio), text="\n".join(fragments),
                                 language="pt", original_split=True)
            print(f"alinhado em {time.time() - t0:.0f}s")
            break
        except Exception as e:  # noqa: BLE001 — queremos tentar o próximo device
            print(f"falhou em {device}: {type(e).__name__}: {e}", file=sys.stderr)
    if result is None:
        return 1

    data = {"fragments": []}
    for i, seg in enumerate(result.segments):
        data["fragments"].append({
            "id": f"f{i + 1:06d}",
            "language": "por",
            "begin": f"{seg.start:.3f}",
            "end": f"{seg.end:.3f}",
            "children": [],
            "lines": [seg.text.strip()],
        })
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    n = len(data["fragments"])
    print(f"{n} segmentos -> {out}")
    if n != len(fragments):
        print(f"AVISO: esperados {len(fragments)} parágrafos; alguns foram fundidos/divididos.")
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
