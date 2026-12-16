#!/bin/bash
# Atualiza o link provisório de aprovação (https://www.cmu.org.br/guia_do_johrei_novo/)
# com o estado atual do ramo em que você está. Envia uma cópia sem histórico e sem
# a pasta revisao/. Não toca no site em produção. Ver docs/PUBLICACAO.md.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
    echo "Há alterações sem registro; faça o commit antes." >&2; exit 1
fi
IDX="$(mktemp)"; trap 'rm -f "$IDX"' EXIT
GIT_INDEX_FILE="$IDX" git read-tree HEAD
GIT_INDEX_FILE="$IDX" git rm -r -q --cached revisao
TREE="$(GIT_INDEX_FILE="$IDX" git write-tree)"
C="$(git commit-tree "$TREE" -m "Site novo para aprovação (cópia de $(git rev-parse --abbrev-ref HEAD) em $(git rev-parse --short HEAD), sem a pasta revisao)")"
git push --force https://github.com/ymikaeru/guia_do_johrei_novo.git "${C}:refs/heads/main"
echo "Enviado. O GitHub leva cerca de um minuto para atualizar o link."
