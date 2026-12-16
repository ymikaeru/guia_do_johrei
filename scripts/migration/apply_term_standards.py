#!/usr/bin/env python3
"""Aplica os padrões de tradução (revisao/padroes-termos.json) aos artigos.

Regra de segurança: uma troca só acontece dentro de uma unidade alinhada
(frase, ou parágrafo quando as frases não batem) cujo JAPONÊS contém o termo
e não contém nenhum termo concorrente. Nada é trocado por busca cega no
português. O que não passa nas condições vai para a lista de revisão manual.

Uso:
    python apply_term_standards.py            # só mede e lista (não grava)
    python apply_term_standards.py --apply    # grava data/tab_*.json e _source

Saída: revisao/trocas-de-termos.md (antes e depois de cada troca).
"""
import glob
import json
import os
import re
import sys
from collections import Counter, defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DATA = os.path.join(ROOT, 'data')
APPLY = '--apply' in sys.argv


def keep_case(old, new):
    return new[0].upper() + new[1:] if old[0].isupper() else new


def plural(sing, plur):
    """Devolve função de troca que escolhe singular/plural pelo trecho achado."""
    def f(m):
        txt = m.group(0)
        is_pl = bool(re.search(r'(ões|s)\b', txt.split()[0])) or txt.rstrip().endswith('s')
        return keep_case(txt, plur if is_pl else sing)
    return f


# jp: termo; std: forma padrão (regex, conta como ocorrência já certa);
# swaps: [(regex da forma fora do padrão, troca)]; block: se o japonês da
# unidade tiver algum destes, a unidade vai para revisão manual.
RULES = [
    dict(jp='浄化作用', std=r'aç(ão|ões) purificadoras?',
         swaps=[(r'aç(ão|ões) de purificação', lambda m: keep_case(m.group(0), 'ações purificadoras' if 'ões' in m.group(0) else 'ação purificadora'))]),
    dict(jp='毒血', std=r'sangue intoxicado',
         swaps=[(r'\bsangue (tóxico|toxínico)\b', lambda m: keep_case(m.group(0), 'sangue intoxicado'))]),
    dict(jp='前頭部', std=r'regi(ão|ões) frontal',
         swaps=[(r'\bparte frontal\b', lambda m: keep_case(m.group(0), 'região frontal'))], block=['前面', '前部']),
    dict(jp='後頭部', std=r'occipital',
         swaps=[(r'parte de trás da cabeça', lambda m: keep_case(m.group(0), 'região occipital'))]),
    dict(jp='善言讃詞', std=r'Zengensanji',
         swaps=[(r'Zengon Sanji', lambda m: 'Zengensanji')]),
    dict(jp='鼠蹊部', std=r'virilhas?',
         swaps=[(r'regi(ão|ões) inguina(l|is)', lambda m: keep_case(m.group(0), 'virilhas' if 'ões' in m.group(0) else 'virilha'))]),
    dict(jp='微熱', std=r'febrículas?',
         swaps=[(r'\bfebres? (leve|baixa)s?\b', lambda m: keep_case(m.group(0), 'febrículas' if m.group(0).lower().startswith('febres') else 'febrícula'))]),
    dict(jp='浮腫', std=r'incha(ço|ços|do|da|dos|das|r|m)\b',
         swaps=[(r'\bedemas?\b', lambda m: keep_case(m.group(0), 'inchaços' if m.group(0).endswith('s') else 'inchaço'))]),
    dict(jp='痰', std=r'catarros?',
         swaps=[(r'\bescarros?\b', lambda m: keep_case(m.group(0), 'catarros' if m.group(0).endswith('s') else 'catarro'))], block=['喀血']),
    dict(jp='薬毒', std=r'toxinas? medicina(l|is)',
         swaps=[(r'toxinas (dos|de|das) (remédios|medicamentos)(?! (tomad|usad|aplicad|ingerid|injetad|para |contra |que |chamad|[0-9]))', lambda m: keep_case(m.group(0), 'toxinas medicinais')),
                (r'toxina (do|de|dos) (remédios?|medicamentos?)(?! (tomad|usad|aplicad|ingerid|injetad|para |contra |que |chamad|[0-9]))', lambda m: keep_case(m.group(0), 'toxina medicinal'))]),
    dict(jp='固結', std=r'solidific\w+',
         swaps=[(r'\binduraç(ão|ões)\b', lambda m: keep_case(m.group(0), 'solidificações' if 'ões' in m.group(0) else 'solidificação'))],
         block=['固まり', '固り', '凝り', '毒結', '塊']),
    dict(jp='毒結', std=r'solidificaç(ão|ões) de toxinas',
         swaps=[(r'induraç(ão|ões) de toxinas', lambda m: keep_case(m.group(0), ('solidificações' if 'ões' in m.group(0) else 'solidificação') + ' de toxinas'))]),
    dict(jp='龍神', std=r'Ry[uū]jin',
         swaps=[(r'deus[- ]dragão \(Ry[uū]jin\)', lambda m: 'Ryujin'), (r'[Dd]eus[- ][Dd]ragão(?! \()', lambda m: 'Ryujin')]),
    dict(jp='御霊紙', std=r'Goreishi',
         swaps=[(r'[Pp]apel [Ss]agrado \(Goreishi\)', lambda m: 'Goreishi'), (r'[Pp]apel [Ss]agrado(?! \()', lambda m: 'Goreishi')]),
    dict(jp='曇り', std=r'máculas?',
         swaps=[(r'\bimpurezas\b', lambda m: keep_case(m.group(0), 'máculas')), (r'\bnuvens\b', lambda m: keep_case(m.group(0), 'máculas'))],
         block=['雲', '汚れ', '罪穢', '穢れ', '不純', '曇り空', '薄曇']),
    dict(jp='延髄', std=r'bulbo raquidiano',
         swaps=[(r'\bbulbo\b(?! raquidiano)', lambda m: keep_case(m.group(0), 'bulbo raquidiano'))]),
]

# Só medidos (não trocados aqui): mudam o gênero da palavra ou dependem do contexto.
MEASURE = {
    '固まり': [('nódulo', r'nódulo'), ('induração', r'induraç'), ('solidificação', r'solidificaç'), ('caroço', r'caroço'), ('massa', r'\bmassa'), ('endurecimento', r'endurec')],
    '凝り': [('enrijecimento / enrijecido', r'enrijec'), ('rigidez / rígido', r'r[ií]gid'), ('tensão / tenso', r'tens[ãoa]'), ('endurecimento / endurecido', r'endurec'), ('duro', r'\bdur[oa]s?\b')],
    '淋巴腺': [('glândulas linfáticas', r'glândulas? linfática'), ('gânglios linfáticos', r'gânglios? linfático')],
    '延髄': [('bulbo raquidiano', r'bulbo'), ('medula oblonga', r'medula oblonga'), ('nuca', r'\bnuca')],
    '毒結': [('solidificação de toxinas', r'solidificaç\w+ de toxina'), ('nódulo de toxinas', r'nódulos? de toxina'), ('toxinas solidificadas', r'toxinas? solidificad'), ('acúmulo de toxinas', r'acúmulos? de toxina'), ('nódulo (só)', r'nódulos?(?! de toxina)')],
    '中風': [('paralisia', r'paralis'), ('apoplexia', r'apoplexia'), ('derrame', r'derrame')],
    '頭脳': [('cabeça', r'cabeça'), ('cérebro', r'cérebro'), ('mente', r'\bmente\b')],
    '御神体': [('Imagem', r'\b[Ii]magem'), ('Goshintai', r'[Gg]oshintai'), ('objeto sagrado', r'objeto sagrado')],
    '教導師': [('orientador', r'orientador'), ('ministro', r'\bministros?\b'), ('instrutor', r'instrutor')],
    '見当違い': [('equívoco / equivocado', r'equ[ií]voc'), ('lugar errado', r'lugar(es)? errado'), ('errando o ponto vital', r'err\w+ o ponto vital'), ('alvo', r'\balvo'), ('engano', r'engan')],
    '霊力': [('força espiritual', r'força espiritual'), ('poder espiritual', r'poder espiritual')],
    '後頭部': [('região occipital', r'occipital'), ('parte de trás da cabeça', r'trás da cabeça'), ('nuca', r'\bnuca')],
    '前頭部': [('região frontal', r'região frontal'), ('parte frontal', r'parte frontal'), ('testa', r'\btesta')],
    '痰': [('catarro', r'catarro'), ('escarro', r'escarro'), ('expectoração', r'expector'), ('muco', r'\bmuco')],
}


def split_units(pt, jp):
    """Pares (pt, jp) alinhados: por frase quando dá, senão por parágrafo."""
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
    changes = []            # (file, id, title, jp_term, old_unit, new_unit, jp_unit)
    manual = []             # (id, jp_term, motivo, pt_unit)
    stats = defaultdict(Counter)
    unaligned = 0
    per_file = defaultdict(list)   # file -> [(old_content, new_content)]

    for f in sorted(glob.glob(os.path.join(DATA, 'tab_*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        for s in d['sub_abas']:
            for c in s['categorias']:
                for a in c['artigos']:
                    pk = 'conteudo' if 'conteudo' in a else 'content_pt'
                    jk = 'conteudo_jp' if 'conteudo_jp' in a else 'content_jp'
                    pt, jp = a.get(pk) or '', a.get(jk) or ''
                    if not pt or not jp:
                        continue
                    units = split_units(pt, jp)
                    if units is None:
                        unaligned += 1
                        continue
                    new_pt = pt
                    for pu, ju in units:
                        for term, variants in MEASURE.items():
                            if term in ju:
                                hit = [n for n, rx in variants if re.search(rx, pu, re.I)]
                                stats[term]['+'.join(hit) if hit else '(nenhuma das formas)'] += 1
                        cur = pu
                        for r in RULES:
                            if r['jp'] not in ju:
                                continue
                            n_jp = ju.count(r['jp'])
                            found = [(rx, fn) for rx, fn in r['swaps'] if re.search(rx, cur)]
                            if not found:
                                continue
                            if any(b in ju for b in r.get('block', [])):
                                manual.append((a['id'], r['jp'], 'termo concorrente na mesma frase', pu))
                                continue
                            n_pt = len(re.findall(r['std'], cur, re.I)) + sum(len(re.findall(rx, cur)) for rx, _ in r['swaps'])
                            if n_pt > n_jp:
                                manual.append((a['id'], r['jp'], 'mais ocorrências em português (%d) que em japonês (%d)' % (n_pt, n_jp), pu))
                                continue
                            for rx, fn in found:
                                cur = re.sub(rx, fn, cur)
                        if cur != pu:
                            if new_pt.count(pu) != 1:
                                manual.append((a['id'], '—', 'trecho repetido no artigo', pu))
                                continue
                            new_pt = new_pt.replace(pu, cur)
                            changes.append((os.path.basename(f), a['id'], a.get('titulo') or a.get('title_pt') or '', pu, cur, ju))
                    if new_pt != pt:
                        per_file[f].append((pt, new_pt))

    print('artigos sem alinhamento de parágrafos (não tocados):', unaligned)
    print('trocas:', len(changes), '| para revisão manual:', len(manual))
    print('\n== formas usadas na frase que traduz cada termo ==')
    for term, c in stats.items():
        print(term, dict(c.most_common(8)))

    if APPLY:
        esc = lambda s: json.dumps(s, ensure_ascii=False)[1:-1].encode('utf-8')
        src_files = glob.glob(os.path.join(DATA, '_source', '*_bilingual.json'))
        src = {p: open(p, 'rb').read() for p in src_files}
        for f, pairs in per_file.items():
            b = open(f, 'rb').read()
            for old, new in pairs:
                eo, en = esc(old), esc(new)
                if b.count(eo) != 1:
                    print('  ! não gravado (texto não único no arquivo):', os.path.basename(f), old[:40])
                    continue
                b = b.replace(eo, en)
                for p in src:
                    if src[p].count(eo) == 1:
                        src[p] = src[p].replace(eo, en)
            open(f, 'wb').write(b)
        for p, b in src.items():
            if b != open(p, 'rb').read():
                open(p, 'wb').write(b)
                print('  _source atualizado:', os.path.basename(p))

    out = ['# Trocas de termos aplicadas\n',
           'Geradas por `scripts/migration/apply_term_standards.py` a partir de `revisao/padroes-termos.json`.',
           'Cada troca foi feita só na frase cujo japonês contém o termo.\n',
           '%d trocas · %d trechos deixados para revisão manual\n' % (len(changes), len(manual)),
           '## Trocas\n']
    for fn, aid, title, old, new, ju in changes:
        out.append('**%s** — %s\n- Antes: %s\n- Depois: %s\n- Japonês: %s\n' % (aid, title, old, new, ju))
    out.append('## Para revisão manual\n')
    for aid, term, why, pu in manual:
        out.append('- **%s** · %s · %s\n  %s' % (aid, term, why, pu))
    os.makedirs(os.path.join(ROOT, 'revisao'), exist_ok=True)
    open(os.path.join(ROOT, 'revisao', 'trocas-de-termos.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')


if __name__ == '__main__':
    main()
