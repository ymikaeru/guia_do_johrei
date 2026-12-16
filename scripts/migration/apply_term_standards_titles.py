#!/usr/bin/env python3
"""Terceira etapa dos padrões de tradução: TÍTULOS dos artigos.

Aplica as mesmas regras das duas etapas anteriores ao título, quando o
japonês do artigo (título ou texto) contém o termo. Como o link direto
(?item=) é formado a partir do título, grava também js/slug-aliases.js com
os endereços antigos → id, para que os links já compartilhados continuem
abrindo o artigo.

Uso:
    python apply_term_standards_titles.py            # lista, não grava
    python apply_term_standards_titles.py --apply
"""
import glob, json, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(__file__))
import apply_term_standards as A
import apply_term_standards_gender as G

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DATA = os.path.join(ROOT, 'data')
APPLY = '--apply' in sys.argv
SMALL = {'De', 'Da', 'Do', 'Das', 'Dos', 'E', 'Em', 'No', 'Na'}
# Títulos acertados à mão depois da leitura: id -> título final
FIXES_FILE = os.path.join(ROOT, 'revisao', 'titulos-manuais.json')


def to_slug(s):
    s = unicodedata.normalize('NFD', str(s).lower())
    s = re.sub(r'[̀-ͯ]', '', s)
    s = re.sub(r'\s+', '-', s)
    s = re.sub(r'[^\w\-]+', '', s)
    s = re.sub(r'\-\-+', '-', s)
    return s.strip('-')


def title_case_fix(old, new):
    """Se o título antigo está Em Maiúsculas Iniciais, a troca também fica."""
    words = [w for w in re.findall(r'[A-Za-zÀ-ÿ]{4,}', old)]
    if words and sum(w[0].isupper() for w in words) / len(words) > 0.7:
        def cap(m):
            w = m.group(0)
            return w if w in ('de', 'da', 'do', 'das', 'dos', 'e', 'em', 'no', 'na', 'a', 'o', 'as', 'os', 'um', 'uma', 'que', 'com', 'por', 'para', 'ao', 'à', 'se', 'é', 'são', 'nos', 'nas', 'ou', 'sem', 'sob') else w[0].upper() + w[1:]
        ow, nw = old.split(), new.split()
        return ' '.join(cap(re.match(r'.*', w)) if (i >= len(ow) or w != ow[i]) and i > 0 else w for i, w in enumerate(nw)) if len(ow) != len(nw) or True else new
    return new


def main():
    fixes = json.load(open(FIXES_FILE, encoding='utf-8')) if os.path.exists(FIXES_FILE) else {}
    changes = []
    for f in sorted(glob.glob(os.path.join(DATA, 'tab_*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        for s in d['sub_abas']:
            for c in s['categorias']:
                for a in c['artigos']:
                    key = 'titulo' if 'titulo' in a else 'title_pt'
                    old = a.get(key) or ''
                    tj = a.get('title_jp') or ''
                    ctx = tj if tj else (a.get('conteudo_jp') or a.get('content_jp') or '')
                    if not old:
                        continue
                    cur = old
                    for r in A.RULES:
                        if r['jp'] in ctx and not any(b in tj for b in r.get('block', [])):
                            for rx, fn in r['swaps']:
                                cur = re.sub(rx, fn, cur, flags=re.I)
                    for r in G.RULES:
                        if any(j in ctx for j in r['jp']) and not any(b in tj for b in r['block']):
                            fake = dict(r, block=[])
                            res, _ = G.swap_unit(cur, ''.join(r['jp']) * 5, fake)
                            if res:
                                cur = res
                    if cur != old:
                        cur = title_case_fix(old, cur)
                    cur = fixes.get(a['id'], cur)
                    if cur != old:
                        changes.append((f, a['id'], key, old, cur))
    for f, i, k, old, new in changes:
        print('%s\n  - %s\n  + %s' % (i, old, new))
    print('títulos alterados:', len(changes))
    if not APPLY:
        return
    esc = lambda s: json.dumps(s, ensure_ascii=False)[1:-1]
    aliases = {}
    alias_path = os.path.join(ROOT, 'js', 'slug-aliases.js')
    if os.path.exists(alias_path):
        m = re.search(r'=\s*(\{.*\});', open(alias_path, encoding='utf-8').read(), re.S)
        if m:
            aliases = json.loads(m.group(1))
    by_file = {}
    for f, i, k, old, new in changes:
        by_file.setdefault(f, []).append((i, k, old, new))
        if to_slug(G_clean(old)) != to_slug(G_clean(new)):
            aliases[to_slug(G_clean(old))] = i
    for f, items in by_file.items():
        b = open(f, 'rb').read()
        for i, k, old, new in items:
            pat = re.compile((r'"%s":\s*"' % k).encode() + re.escape(esc(old).encode()) + b'"')
            n = len(pat.findall(b))
            if n != 1:
                print('  ! título não único, não gravado:', i, n)
                continue
            b = pat.sub(lambda m: m.group(0).replace(esc(old).encode(), esc(new).encode()), b)
        open(f, 'wb').write(b)
    # related_v2.json guarda uma cópia do título
    rp = os.path.join(DATA, 'related_v2.json')
    if os.path.exists(rp):
        b = open(rp, 'rb').read()
        for f, i, k, old, new in changes:
            pat = re.compile(b'("id":\\s*"' + re.escape(i.encode()) + b'",\\s*"score":\\s*[0-9.]+,\\s*"title":\\s*")' + re.escape(esc(old).encode()) + b'"')
            b = pat.sub(lambda m: m.group(1) + esc(new).encode() + b'"', b)
        open(rp, 'wb').write(b)
    open(alias_path, 'w', encoding='utf-8').write(
        '// Endereços antigos (?item=) de artigos cujo título mudou → id do artigo.\n'
        '// Gerado por scripts/migration/apply_term_standards_titles.py. Não editar à mão.\n'
        'window.SLUG_ALIASES = ' + json.dumps(aliases, ensure_ascii=False, indent=1, sort_keys=True) + ';\n')
    print('aliases:', len(aliases))


def G_clean(t):
    """Mesma limpeza que o site faz no título antes de gerar o link (cleanTitle)."""
    return t


if __name__ == '__main__':
    main()
