#!/usr/bin/env python3
"""Aplica as correções da leitura completa de Fundamentos e Prática contra o japonês.

  1. Trocas pontuais de revisao/leitura-fundamentos-pratica-trocas.json
     ([id, de, para, motivo]); cada "de" tem de aparecer uma única vez no artigo.
  2. Em pratica_001, pratica_005 e pratica_012 o campo japonês trazia, dentro dele,
     uma cópia antiga do português (blocos "#### PT" / "#### JP"); fica só o japonês.

Sem --apply só mede. Mantém o formato e a quebra de linha dos arquivos.
"""
import json
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
FIXES = os.path.join(ROOT, 'revisao', 'leitura-fundamentos-pratica-trocas.json')
TABS = ['tab_fundamentos.json', 'tab_pratica.json']
BLOCK = re.compile(r'\*\*Fonte\*\*: \*[^*\n]+\* ／ ([^\n]+)\n\n#### PT\n\n.*?\n\n#### JP\n\n', re.S)


def main():
    apply = '--apply' in sys.argv
    fixes = json.load(open(FIXES, encoding='utf-8'))
    done, cleaned = set(), []
    for tab in TABS:
        path = os.path.join(ROOT, 'data', tab)
        raw = open(path, 'rb').read().decode('utf-8')
        d = json.loads(raw)
        crlf = '\r\n' in raw
        new = json.dumps(d, ensure_ascii=False, indent=2)
        assert (new.replace('\n', '\r\n') if crlf else new) == raw.rstrip('\r\n'), tab + ': formato inesperado'
        for s in d['sub_abas']:
            for c in s['categorias']:
                for a in c['artigos']:
                    for i, (aid, de, para, _why) in enumerate(fixes):
                        if aid != a['id']:
                            continue
                        n = a['conteudo'].count(de)
                        if n == 1:
                            a['conteudo'] = a['conteudo'].replace(de, para)
                            done.add(i)
                        elif para in a['conteudo']:
                            done.add(i)  # já aplicada
                        else:
                            sys.exit('%s: "%s" aparece %d vezes' % (aid, de, n))
                    jp = a.get('conteudo_jp', '')
                    if '#### PT' in jp:
                        nj = BLOCK.sub(lambda m: '**出典**: ' + m.group(1) + '\n\n', jp)
                        assert '#### ' not in nj and not re.search(r'[a-zà-ú]{4}', nj), a['id']
                        a['conteudo_jp'] = nj
                        cleaned.append(a['id'])
        if apply:
            out = json.dumps(d, ensure_ascii=False, indent=2)
            if crlf:
                out = out.replace('\n', '\r\n')
            open(path, 'wb').write((out + raw[len(raw.rstrip('\r\n')):]).encode('utf-8'))
    missing = [fixes[i][0] for i in range(len(fixes)) if i not in done]
    print('trocas: %d de %d | japonês limpo em: %s | não achadas: %s' % (len(done), len(fixes), cleaned, missing))


if __name__ == '__main__':
    main()
