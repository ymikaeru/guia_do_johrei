#!/usr/bin/env python3
"""Quinta etapa dos padrões: dois termos que a conferência com o japonês
(17/12/2026) achou fora do padrão.

    教師    ministro (da Igreja), não "professor"
    力を抜く retirar a força (Prompt_Traduca_v2.md §2), não "tirar"/"relaxar"

Mesmo mecanismo das etapas anteriores: troca só na frase cujo japonês tem o
termo.

    python apply_term_standards_ministro.py            # lista, não grava
    python apply_term_standards_ministro.py --apply
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
import apply_term_standards_gender as G

V = lambda de, para: (de + ' a força', para + ' a força', para + ' a força')
G.RULES = [
    dict(jp=['教師'], block=[], direction=None, std=r'ministr[oa]s?',
         nouns=[(r'professor(es)?', 'ministro', 'ministros'), (r'professoras?', 'ministra', 'ministras')]),
    dict(jp=['力を抜'], block=[], direction=None, std=r'retir\w+ a força',
         nouns=[V('tirar', 'retirar'), V('tirando', 'retirando'), V('tire', 'retire'), V('tirem', 'retirem'),
                V('tirarem', 'retirarem'), V('relaxar', 'retirar'), V('relaxando', 'retirando'),
                V('relaxarem', 'retirarem'),
                (r'relaxar o máximo possível', 'retirar a força o máximo possível',
                 'retirar a força o máximo possível')]),
]
G.MANUAL_FILE = os.path.join(G.ROOT, 'revisao', 'trocas-ministro-manuais.json')
G.OUT_FILE = os.path.join(G.ROOT, 'revisao', 'trocas-ministro-forca.md')
G.OUT_TITLE = '# Trocas: 教師 (ministro) e 力を抜く (retirar a força)\n'

DIRECT_FILE = os.path.join(G.ROOT, 'revisao', 'trocas-ministro-diretas.json')


def direct():
    """Frases que a regra deixou (parágrafo com mais ocorrências em português que
    em japonês), lidas e trocadas à mão: [id, de, para]."""
    import glob
    import json
    fixes = json.load(open(DIRECT_FILE, encoding='utf-8'))
    esc = lambda t: json.dumps(t, ensure_ascii=False)[1:-1]
    files = glob.glob(os.path.join(G.DATA, 'tab_*.json')) + glob.glob(os.path.join(G.DATA, '_source', '*_bilingual.json'))
    done = {i: 0 for i in range(len(fixes))}
    for f in files:
        d = json.load(open(f, encoding='utf-8'))
        raw = open(f, encoding='utf-8', newline='').read()
        arts = []

        def walk(o):
            if isinstance(o, dict):
                if 'id' in o and ('conteudo' in o or 'content_pt' in o):
                    arts.append(o)
                for v in o.values():
                    walk(v)
            elif isinstance(o, list):
                for v in o:
                    walk(v)
        walk(d)
        for a in arts:
            pk = 'conteudo' if 'conteudo' in a else 'content_pt'
            for i, (aid, de, para) in enumerate(fixes):
                if a['id'] == aid and a[pk].count(de) == 1:
                    old = a[pk]
                    a[pk] = old.replace(de, para)
                    if raw.count(esc(old)) == 1:
                        raw = raw.replace(esc(old), esc(a[pk]))
                        done[i] += 1
        if G.APPLY:
            open(f, 'w', encoding='utf-8', newline='').write(raw)
    print('trocas diretas:', sum(1 for v in done.values() if v), 'de', len(fixes),
          '| sem uso:', [fixes[i][:2] for i, v in done.items() if not v])


if __name__ == '__main__':
    G.main()
    direct()
