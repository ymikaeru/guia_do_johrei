#!/usr/bin/env python3
"""Segunda etapa dos padrões de tradução: trocas que mudam o GÊNERO da palavra
(a induração → o nódulo, os gânglios → as glândulas...).

Além de trocar o substantivo, ajusta os determinantes e adjetivos colados a
ele. Frases em que a concordância continua adiante (pronomes, predicativos)
são marcadas para leitura; as correções feitas à mão ficam em
revisao/trocas-genero-manuais.json ([id, de, para], aplicadas depois da troca
automática). Depois de lidas, grava-se com --apply --lidas.

Uso:
    python apply_term_standards_gender.py            # mede, não grava
    python apply_term_standards_gender.py --apply    # grava

Saída: revisao/trocas-de-genero.md
"""
import glob
import json
import os
import re
import sys
from collections import Counter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DATA = os.path.join(ROOT, 'data')
APPLY = '--apply' in sys.argv
MANUAL_FILE = os.path.join(ROOT, 'revisao', 'trocas-genero-manuais.json')
OUT_FILE = os.path.join(ROOT, 'revisao', 'trocas-de-genero.md')
OUT_TITLE = '# Trocas de termos que mudam o gênero\n'

F2M = {'a': 'o', 'as': 'os', 'uma': 'um', 'umas': 'uns', 'da': 'do', 'das': 'dos', 'na': 'no', 'nas': 'nos',
       'pela': 'pelo', 'pelas': 'pelos', 'à': 'ao', 'às': 'aos', 'essa': 'esse', 'essas': 'esses', 'esta': 'este',
       'estas': 'estes', 'aquela': 'aquele', 'aquelas': 'aqueles', 'nessa': 'nesse', 'nessas': 'nesses',
       'dessa': 'desse', 'dessas': 'desses', 'nesta': 'neste', 'nestas': 'nestes', 'desta': 'deste',
       'destas': 'destes', 'daquela': 'daquele', 'daquelas': 'daqueles', 'naquela': 'naquele',
       'naquelas': 'naqueles', 'numa': 'num', 'duma': 'dum', 'alguma': 'algum', 'algumas': 'alguns',
       'nenhuma': 'nenhum', 'muita': 'muito', 'muitas': 'muitos', 'várias': 'vários', 'outra': 'outro',
       'outras': 'outros', 'mesma': 'mesmo', 'mesmas': 'mesmos', 'toda': 'todo', 'todas': 'todos',
       'duas': 'dois', 'certa': 'certo', 'certas': 'certos', 'cuja': 'cujo', 'cujas': 'cujos', 'sua': 'seu',
       'suas': 'seus', 'minha': 'meu', 'minhas': 'meus', 'pouca': 'pouco', 'poucas': 'poucos',
       'tanta': 'tanto', 'tantas': 'tantos', 'quanta': 'quanto', 'quantas': 'quantos', 'própria': 'próprio',
       'próprias': 'próprios', 'tal': 'tal', 'tais': 'tais', 'qualquer': 'qualquer'}
M2F = {v: k for k, v in F2M.items() if k != v}
M2F.update({'o': 'a', 'os': 'as', 'um': 'uma', 'uns': 'umas', 'ao': 'à', 'aos': 'às', 'dois': 'duas'})
INVARIANT = {'grande', 'grandes', 'enorme', 'enormes', 'leve', 'leves', 'forte', 'fortes', 'simples', 'tal', 'tais',
             'qualquer', 'considerável', 'consideráveis', 'semelhante', 'semelhantes', 'firme', 'firmes',
             'mole', 'moles', 'visível', 'visíveis', 'cervical', 'cervicais', 'axilar', 'axilares', 'inguinal',
             'inguinais', 'principal', 'principais', 'maior', 'maiores', 'menor', 'menores', 'tão', 'muito',
             'bem', 'mais', 'menos', 'bastante'}
ADJ_F = re.compile(r'^(.*)(ada|ida|osa|ura|ena|ssa|nda|nsa|ica|iga|eia|tra|sta|uda|ina|rna|ada|ava)(s?)$')
ADJ_LIST_F = {'dura', 'pequena', 'grossa', 'rígida', 'extensa', 'antiga', 'profunda', 'intensa', 'redonda',
              'cheia', 'tóxica', 'nova', 'velha', 'longa', 'larga', 'fina', 'boa', 'má', 'única', 'primeira',
              'segunda', 'terceira', 'última', 'direita', 'esquerda', 'dolorosa', 'grave'}


NOT_ADJ = {'ainda', 'nada', 'cada', 'vida', 'saída', 'medida', 'lado', 'sido', 'tido', 'estado', 'resultado',
           'sentido', 'ouvido', 'fígado', 'cuidado', 'passado', 'pescoço', 'caso', 'todo', 'toda'}
ADJ_LIST_M = {'duro', 'pequeno', 'grosso', 'rígido', 'extenso', 'antigo', 'profundo', 'intenso', 'redondo',
              'cheio', 'tóxico', 'novo', 'velho', 'longo', 'largo', 'fino', 'único', 'primeiro', 'último',
              'direito', 'esquerdo', 'inchado', 'inchados', 'próximo'}


def conv_word(w, direction, allow_participle=False):
    """Converte um determinante/adjetivo colado ao substantivo. None = não é concordante conhecido."""
    low = w.lower()
    table = F2M if direction == 'f2m' else M2F
    if low in INVARIANT:
        return w
    if low in table:
        n = table[low]
        return n[0].upper() + n[1:] if w[0].isupper() else n
    base = low[:-1] if low.endswith('s') and len(low) > 3 else low
    pl = 's' if base != low else ''
    if direction == 'f2m':
        if base in NOT_ADJ:
            return None
        if base in ADJ_LIST_F or (allow_participle and re.search(r'(ada|ida|osa)$', base)):
            if base in ('grave',):
                return w
            n = ('mau' if base == 'má' else 'bom' if base == 'boa' else base[:-1] + 'o') + pl
            return n[0].upper() + n[1:] if w[0].isupper() else n
    else:
        if base in NOT_ADJ:
            return None
        if base in ADJ_LIST_M or (allow_participle and re.search(r'(ado|ido|oso)$', base)):
            n = base[:-1] + 'a' + pl
            return n[0].upper() + n[1:] if w[0].isupper() else n
        if base == 'outro':
            return ('Outra' if w[0].isupper() else 'outra') + pl
    return None


# jp, quem bloqueia, [(regex substantivo, singular novo, plural novo)], direção
RULES = [
    dict(jp=['固まり', '固り'], block=['固結', '毒結', '凝り'], direction='f2m',
         nouns=[(r'induraç(ão|ões)', 'nódulo', 'nódulos'), (r'solidificaç(ão|ões)', 'nódulo', 'nódulos')]),
    dict(jp=['固まり', '固り'], block=['固結', '毒結'], direction=None,
         nouns=[(r'caroços?', 'nódulo', 'nódulos')]),
    dict(jp=['凝り'], block=['固まり', '固結'], direction='f2m',
         nouns=[(r'rigidez', 'enrijecimento', 'enrijecimentos'), (r'tens(ão|ões)', 'enrijecimento', 'enrijecimentos')]),
    dict(jp=['凝り'], block=['固まり', '固結'], direction=None,
         nouns=[(r'endurecimentos?', 'enrijecimento', 'enrijecimentos')]),
    dict(jp=['淋巴腺'], block=[], direction='m2f',
         nouns=[(r'gânglios? linfáticos?', 'glândula linfática', 'glândulas linfáticas')]),
    dict(jp=['毒結'], block=['固まり'], direction='m2f',
         nouns=[(r'nódulos? de toxinas?', 'solidificação de toxinas', 'solidificações de toxinas'),
                (r'nódulos? tóxicos?', 'solidificação de toxinas', 'solidificações de toxinas')]),
    dict(jp=['延髄'], block=[], direction='f2m',
         nouns=[(r'medula oblonga', 'bulbo raquidiano', 'bulbos raquidianos')]),
]
SKIP_NEXT = {'na', 'nas', 'da', 'das', 'pela', 'pelas', 'para', 'a', 'as', 'uma', 'no', 'nos', 'do', 'dos', 'pelo',
             'pelos', 'o', 'os', 'ao', 'aos', 'como', 'quando', 'isso', 'isto', 'aqui', 'ainda', 'nada', 'agora',
             'acima', 'abaixo', 'dentro', 'fora', 'cerca', 'logo', 'tudo', 'muito', 'pouco', 'tanto', 'apenas',
             'embora', 'desde', 'entre', 'sobre', 'contra', 'até', 'causa', 'fica', 'está', 'estava', 'era',
             'seria', 'havia', 'significa', 'ocorre', 'aparece', 'surge', 'some', 'diminui', 'aumenta'}
SUSPECT_F = re.compile(r'\b(ela|elas|dela|delas|nela|nelas)\b|-las?\b|\b(é|está|são|estão|foi|foram|fica|ficam|ficou|seja|sejam|torna-se|tornam-se|era|eram|estava|estavam)\s+(\w+\s+){0,2}\w+(a|as)\b')
SUSPECT_M = re.compile(r'\b(ele|eles|dele|deles|nele|neles)\b|-los?\b|\b(é|está|são|estão|foi|foram|fica|ficam|ficou|seja|sejam|torna-se|tornam-se|era|eram|estava|estavam)\s+(\w+\s+){0,2}\w+(o|os)\b')
TOKEN = re.compile(r"[A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ]+")


def swap_unit(pu, ju, rule):
    """Devolve (novo, suspeito) ou (None, motivo)."""
    if not any(j in ju for j in rule['jp']):
        return pu, False
    n_jp = sum(ju.count(j) for j in rule['jp'])
    hits = [(rx, s, p) for rx, s, p in rule['nouns'] if re.search(r'\b(' + rx + r')\b', pu, re.I)]
    if not hits:
        return pu, False
    if any(b in ju for b in rule['block']):
        return None, 'termo concorrente na mesma frase'
    n_pt = sum(len(re.findall(r'\b(' + rx + r')\b', pu, re.I)) for rx, _, _ in rule['nouns'])
    if rule.get('std'):  # forma padrão já presente também conta
        n_pt += len(re.findall(r'\b(' + rule['std'] + r')\b', pu, re.I))
    if n_pt > n_jp:
        return None, 'mais ocorrências em português (%d) que em japonês (%d)' % (n_pt, n_jp)
    cur, suspect = pu, False
    for rx, sing, plur in hits:
        while True:
            m = re.search(r'\b(' + rx + r')\b', cur, re.I)
            if not m:
                break
            old = m.group(0)
            is_pl = bool(re.match(r'\w+(ões|s)\b', old.split()[0])) and not old.lower().startswith('rigidez')
            new = plur if is_pl else sing
            if old.istitle():
                new = new.title()
            elif old[0].isupper():
                new = new[0].upper() + new[1:]
            before, after = cur[:m.start()], cur[m.end():]
            d = rule['direction']
            if d:
                # determinantes/adjetivos imediatamente antes
                toks = TOKEN.findall(before)
                i = len(toks) - 1
                while i >= 1 and toks[i].isspace() and i - 1 >= 0 and re.match(r'[A-Za-zÀ-ÿ]+$', toks[i - 1]):
                    c = conv_word(toks[i - 1], d)
                    if c is None:
                        break
                    toks[i - 1] = c
                    i -= 2
                before = ''.join(toks)
                # adjetivos imediatamente depois
                toks = TOKEN.findall(after)
                i = 0
                while i + 1 < len(toks) and toks[i] == ' ' and re.match(r'[A-Za-zÀ-ÿ]+$', toks[i + 1]):
                    w = toks[i + 1]
                    if w.lower() in INVARIANT or w.lower() in F2M or w.lower() in M2F:
                        if w.lower() in INVARIANT:
                            i += 2
                            continue
                        break
                    c = conv_word(w, d, allow_participle=True)
                    if c is None:
                        # palavra seguinte que parece concordar e não foi convertida: pede leitura
                        if re.search(r'(a|as)$' if d == 'f2m' else r'(o|os)$', w.lower()) and w.lower() not in SKIP_NEXT:
                            suspect = True
                        break
                    toks[i + 1] = c
                    i += 2
                after = ''.join(toks)
                if (SUSPECT_F if d == 'f2m' else SUSPECT_M).search(after):
                    suspect = True
            # marcador temporário para não reprocessar a mesma ocorrência
            cur = before + '\x00' + new + '\x00' + after
    return cur.replace('\x00', ''), suspect


def split_units(pt, jp):
    P = [l for l in pt.split('\n') if l.strip()]
    J = [l for l in jp.split('\n') if l.strip()]
    if len(P) != len(J):
        return None
    out = []
    for p, j in zip(P, J):
        ps = [x for x in re.split(r'(?<=[.!?])\s+', p) if x.strip()]
        js = [x for x in re.findall(r'[^。]+。?', j) if x.strip()]
        if len(ps) == len(js) and len(ps) > 1:
            out.extend(zip(ps, js))
        else:
            out.append((p, j))
    return out


def main():
    manual_fix = json.load(open(MANUAL_FILE, encoding='utf-8')) if os.path.exists(MANUAL_FILE) else []
    changes, skipped, per_file = [], [], {}
    used_manual = Counter()
    for f in sorted(glob.glob(os.path.join(DATA, 'tab_*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        for s in d['sub_abas']:
            for c in s['categorias']:
                for a in c['artigos']:
                    pk = 'conteudo' if 'conteudo' in a else 'content_pt'
                    jk = 'conteudo_jp' if 'conteudo_jp' in a else 'content_jp'
                    pt, jp = a.get(pk) or '', a.get(jk) or ''
                    units = split_units(pt, jp) if pt and jp else None
                    if not units:
                        continue
                    new_pt = pt
                    for pu, ju in units:
                        cur, suspect, why = pu, False, None
                        for r in RULES:
                            res, flag = swap_unit(cur, ju, r)
                            if res is None:
                                why = flag
                                continue
                            cur, suspect = res, suspect or bool(flag)
                        if why and cur == pu:
                            skipped.append((a['id'], why, pu))
                        if cur == pu:
                            continue
                        for k, (fid, de, para) in enumerate(manual_fix):
                            if fid == a['id'] and de in cur:
                                cur = cur.replace(de, para)
                                used_manual[k] += 1
                        if new_pt.count(pu) != 1:
                            skipped.append((a['id'], 'trecho repetido no artigo', pu))
                            continue
                        new_pt = new_pt.replace(pu, cur)
                        changes.append((a['id'], a.get('titulo') or a.get('title_pt') or '', pu, cur, ju, suspect))
                    if new_pt != pt:
                        per_file.setdefault(f, []).append((pt, new_pt))

    sus = [c for c in changes if c[5]]
    unused = [manual_fix[k] for k in range(len(manual_fix)) if not used_manual[k]]
    if unused:
        print('correções à mão SEM uso:', unused)
    print('trocas:', len(changes), '| a ler (concordância adiante):', len(sus), '| deixadas:', len(skipped),
          '| correções à mão usadas:', sum(used_manual.values()))

    if APPLY:
        if sus and '--lidas' not in sys.argv:
            print('Há frases a ler; depois de lidas e corrigidas, repita com --lidas.')
            sys.exit(1)
        esc = lambda s: json.dumps(s, ensure_ascii=False)[1:-1].encode('utf-8')
        src = {p: open(p, 'rb').read() for p in glob.glob(os.path.join(DATA, '_source', '*_bilingual.json'))}
        orig = dict(src)
        for f, pairs in per_file.items():
            b = open(f, 'rb').read()
            for old, new in pairs:
                eo, en = esc(old), esc(new)
                if b.count(eo) != 1:
                    print('  ! não gravado:', os.path.basename(f), old[:40])
                    continue
                b = b.replace(eo, en)
                for p in src:
                    if src[p].count(eo) == 1:
                        src[p] = src[p].replace(eo, en)
            open(f, 'wb').write(b)
        for p in src:
            if src[p] != orig[p]:
                open(p, 'wb').write(src[p])

    out = [OUT_TITLE,
           'Geradas por `scripts/migration/' + os.path.basename(sys.argv[0]) + '`. Cada troca foi feita só na frase cujo japonês contém o termo.\n',
           '%d trocas · %d trechos deixados como estavam\n' % (len(changes), len(skipped)), '## Trocas\n']
    for aid, title, old, new, ju, flag in changes:
        out.append('**%s** — %s%s\n- Antes: %s\n- Depois: %s\n- Japonês: %s\n' % (aid, title, ' · A LER' if flag else '', old, new, ju))
    out.append('## Deixados como estavam\n')
    for aid, why, pu in skipped:
        out.append('- **%s** · %s\n  %s' % (aid, why, pu))
    open(OUT_FILE, 'w', encoding='utf-8').write('\n'.join(out) + '\n')


if __name__ == '__main__':
    main()
