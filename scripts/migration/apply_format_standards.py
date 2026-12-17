#!/usr/bin/env python3
"""Padroniza o FORMATO do português nas seis abas (não mexe em tradução):

  1. "Meishu-Sama" -> "Meishu-sama" (Prompt_Traduca_v2.md §1.3).
  2. Rótulos de fala das abas de pergunta e resposta:
     **(Pergunta)** e **(Meishu-sama)**, sem as outras sete formas.
  3. Rótulos do Estudo Aprofundado, escolhidos pelo rótulo japonês que
     ocupa a mesma posição:
        明主様御垂示 / 明主様御教え + 「título」  Ensinamento de Meishu-sama:
        明主様御講話 + 「título」              Palestra de Meishu-sama:
        明主様御垂示 (resposta)               Resposta de Meishu-sama
        信者の質問                           Pergunta do fiel
        信者の発言                           Fala do fiel
     Só troca quando o artigo tem o mesmo número de rótulos nas duas línguas.
  4. Linha de fonte: nome do livro em romaji com mácron, em itálico, e
     capítulo em português, montada a partir da linha japonesa:
        （御教え集8　ｐ16）          (*Mioshie-shū n.º 8, pág. 16*)
        （文明の創造　「小児病」）    (*Bunmei no Sōzō*, "Doenças Infantis")

    python apply_format_standards.py            # mede, não grava
    python apply_format_standards.py --apply

Saída: revisao/trocas-de-formato.md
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
OUT_FILE = os.path.join(ROOT, 'revisao', 'trocas-de-formato.md')

# ---------------------------------------------------------------- 2. rótulos
Q_VARIANTS = re.compile(r'\*\*\(?Pergunta do Fiel:?\)?:?\*\*:?')
A_VARIANTS = re.compile(r'\*\*\(?Resposta de Meishu-sama:?\)?:?\*\*:?|\*\*\(Meishu-sama:\)\*\*')

# ------------------------------------------------- 3. rótulos do aprofundado
JP_LABEL = re.compile(r'明主様御垂示|明主様御教え|明主様御講話|信者の質問|信者の発言')
PT_LABEL = re.compile(r'\b(Ensinamentos?|Orientaç(?:ão|ões)|Resposta|Palavras|Palestra|Pergunta|Fala|Relato|Comentário)'
                      r' d[eo] (Meishu-sama|[Ff]iel)(:?)')


def aprofundado_labels(pt, jp):
    """Devolve (novo, None) ou (pt, motivo)."""
    jt = list(JP_LABEL.finditer(jp))
    ptk = list(PT_LABEL.finditer(pt))
    if len(jt) != len(ptk):
        return pt, 'rótulos: %d em japonês, %d em português' % (len(jt), len(ptk))
    out, last, asked = [], 0, False
    for j, p in zip(jt, ptk):
        kind = j.group(0)
        is_m = p.group(2) == 'Meishu-sama'
        if kind.startswith('信者') == is_m:
            return pt, 'rótulo de fiel e de Meishu-sama em posições trocadas'
        # cabeçalho = rótulo + 「título」 + （data）; resposta que só abre aspas não é cabeçalho
        header = bool(re.match(r'[ \u3000]*「[^」\n]{1,80}」[ \u3000]*（', jp[j.end():]))
        if j is jt[0] and not jp[:j.start()].strip() and re.match(r'[ \u3000]*「[^」]{1,80}」', jp[j.end():]):
            header = True  # título sem data
        if kind == '信者の質問':
            new, asked = 'Pergunta do fiel', True
        elif kind == '信者の発言':
            new, asked = 'Fala do fiel', True
        elif header:
            new = ('Palestra' if kind == '明主様御講話' else 'Ensinamento') + ' de Meishu-sama:'
        elif kind == '明主様御講話':
            new = 'Palestra de Meishu-sama'
        else:
            new = ('Resposta' if asked else 'Ensinamento') + ' de Meishu-sama'
        out.append(pt[last:p.start()] + new)
        last = p.end()
    return ''.join(out) + pt[last:], None


# ------------------------------------------------------------------ 4. fontes
ZEN = str.maketrans('０１２３４５６７８９ｐＰ', '0123456789pp')
KD = {'〇': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9}


def knum(s):
    """'二四' -> 24, '一〇二' -> 102, '十五' -> 15, '8' -> 8."""
    s = s.translate(ZEN)
    if s.isdigit():
        return int(s)
    if '十' in s:
        a, b = s.split('十')
        return (KD[a] if a else 1) * 10 + (KD[b] if b else 0)
    return int(''.join(str(KD[c]) for c in s))


N = r'([0-9０-９〇一二三四五六七八九十]+)'
BOOKS = {  # periódicos e coletâneas com número
    '御教え集': 'Mioshie-shū', '御教え': 'Mioshie-shū', '御垂示録': 'Gosui-ji Roku', '地上天国': 'Chijō Tengoku',
}
TITLES = {  # livros com capítulo
    '文明の創造': 'Bunmei no Sōzō', '明日の医術': 'Asu no Ijutsu', '天国の福音': 'Tengoku no Fukuin',
    '教修要綱': 'Kyōshū Yōkō', '天国の礎': 'Tengoku no Ishizue', 'アメリカを救う': 'Amerika o Sukuu',
}
CHAPTERS = {
    '小児病': 'Doenças Infantis', '薬毒の種々相': 'Vários Aspectos das Toxinas Medicinais',
    '薬毒種々相': 'Vários Aspectos das Toxinas Medicinais', '婦人病': 'Doenças Femininas',
    '腎臓病とその他の疾患': 'Doenças Renais e Outras Afecções', '腎臓病と其他の疾患': 'Doenças Renais e Outras Afecções',
    '腎臓病とその他の病': 'Doenças Renais e Outras Doenças', '病気症状の解剖': 'Anatomia dos Sintomas das Doenças',
    '肺患と薬毒': 'Doenças Pulmonares e Toxinas Medicinais', '眼病': 'Doenças Oculares',
    '耳鼻疾患': 'Doenças do Ouvido e do Nariz', '下半身の病気と痔疾': 'Doenças da Parte Inferior do Corpo e Hemorroidas',
    '肺炎と結核': 'Pneumonia e Tuberculose', '心臓病と高血圧': 'Doenças Cardíacas e Pressão Alta',
    '腎臓病と糖尿病': 'Doença Renal e Diabetes', '肝臓、胆嚢、膀胱の結石': 'Cálculos no Fígado, Vesícula Biliar e Bexiga',
    '花柳病': 'Doenças Venéreas', '胃病': 'Doenças Gástricas', '口中の病など': 'Doenças da Boca e Outras',
    '肋膜炎と腹膜炎': 'Pleurisia e Peritonite', '喘息': 'Asma', '人形医学': 'A Medicina de Bonecos',
    '頭脳の重要性': 'A Importância da Cabeça', '腫物及び火傷、切傷': 'Tumores, Queimaduras e Cortes',
    '上半身の病気と中風': 'Doenças da Parte Superior do Corpo e Derrame', '脳貧血其他': 'Anemia Cerebral e Outros',
    '睡眠不足': 'Falta de Sono', '歯槽膿漏及顔面麻痺': 'Piorreia Alveolar e Paralisia Facial',
    '歯槽膿漏及び顔面麻痺': 'Piorreia Alveolar e Paralisia Facial', '扁桃腺炎': 'Amigdalite',
    '脚気とバセドー氏病': 'Beribéri e Doença de Basedow', '慢性気管支炎': 'Bronquite Crônica',
    '咳嗽及び逆上': 'Tosse e Congestão na Cabeça', '其他のもの': 'Outros', 'カリエス': 'Cárie', '胃痛': 'Dor de Estômago',
    '扁桃腺、盲腸炎と手術': 'Amígdalas, Apendicite e Cirurgia', '手術': 'Cirurgia', '痔疾患': 'Hemorroidas',
    '大三災と小三災': 'Os Três Grandes e Pequenos Infortúnios', '小児麻痺': 'Paralisia Infantil',
    '小児病・喘息': 'Doenças Infantis - Asma', '小児病・肺炎': 'Doenças Infantis - Pneumonia',
    '小児病・脱腸': 'Doenças Infantis - Hérnia', '癌病': 'Câncer', '癌': 'Câncer',
    '神経痛とリュウマチ': 'Nevralgia e Reumatismo', '神経痛とリョウマチ': 'Nevralgia e Reumatismo',
    '肺結核': 'Tuberculose Pulmonar',
}


def pages(a, b):
    if not b:
        return 'pág. %d' % knum(a)
    x, y = knum(a), knum(b)
    if y < x:  # "106～10" no original quer dizer 106-110
        y = int(str(x)[:len(str(x)) - len(str(y))] + str(y))
    return 'págs. %d-%d' % (x, y)


def canon_source(jline):
    """Linha japonesa de fonte -> linha padrão em português, ou None."""
    m = re.match(r'^（(.+)）$', jline.strip())
    if not m:
        return None
    s = m.group(1).strip()
    m = re.match(r'^浄霊法講座' + N + r'[ \u3000]*[pｐＰ]' + N + r'(?:[ \u3000]*～' + N + r')?$', s)
    if m:
        return '(*Jōrei Hō Kōza %d, %s*)' % (knum(m.group(1)), pages(m.group(2), m.group(3)))
    for jp_name, ro in BOOKS.items():
        m = re.match(r'^' + jp_name + r'第?' + N + r'号?[ \u3000]*(?:[pｐＰ]' + N + r'(?:～' + N + r')?|' + N + r'頁)$', s)
        if m:
            pg = pages(m.group(2), m.group(3)) if m.group(2) else pages(m.group(4), None)
            return '(*%s n.º %d, %s*)' % (ro, knum(m.group(1)), pg)
    for jp_name, ro in TITLES.items():
        m = re.match(r'^' + jp_name + r'(?:(二)篇?)?[、 \u3000]*「?([^」]*?)」?(?:[ \u3000]*[pｐＰ]' + N + r')?$', s)
        if not m:
            continue
        part, chap, pg = m.group(1), m.group(2).strip(), m.group(3)
        book = '*%s*' % ro + (', Parte 2' if part else '')
        if chap and chap not in CHAPTERS:
            return None
        return '(' + book + (', "%s"' % CHAPTERS[chap] if chap else '') + (', pág. %d' % knum(pg) if pg else '') + ')'
    return None


def fix_sources(pt, jp, log):
    P, J = pt.split('\n'), jp.split('\n')
    if len(P) != len(J):
        return pt
    for i, (p, j) in enumerate(zip(P, J)):
        c = canon_source(j)
        if c is None:
            continue
        m = re.match(r'^(\s*)(.*?)(\s*)$', p)
        if not re.match(r'^\*?\(.*\)\*?$', m.group(2)):
            continue   # a linha portuguesa não é uma fonte entre parênteses
        if m.group(2) != c:
            log.append((m.group(2), c, j.strip()))
            P[i] = m.group(1) + c + m.group(3)
    return '\n'.join(P)


# -------------------------------------------------------------------- geral
def articles(o, out):
    if isinstance(o, dict):
        if 'id' in o and ('conteudo' in o or 'content_pt' in o):
            out.append(o)
        for v in o.values():
            articles(v, out)
    elif isinstance(o, list):
        for v in o:
            articles(v, out)
    return out


def load(path):
    raw = open(path, 'rb').read().decode('utf-8')
    return raw, json.loads(raw)


def dump(path, raw, d):
    """Regrava no mesmo formato do arquivo (indentação 2, mesma quebra de linha)."""
    crlf = '\r\n' in raw
    new = json.dumps(d, ensure_ascii=False, indent=2)
    if crlf:
        new = new.replace('\n', '\r\n')
    new += raw[len(raw.rstrip('\r\n')):]
    open(path, 'wb').write(new.encode('utf-8'))


def roundtrips(raw, d):
    new = json.dumps(d, ensure_ascii=False, indent=2)
    if '\r\n' in raw:
        new = new.replace('\n', '\r\n')
    return new == raw.rstrip('\r\n')


def main():
    counts, skipped, src_log, new_by_id = Counter(), [], [], {}
    for f in sorted(glob.glob(os.path.join(DATA, 'tab_*.json'))):
        raw, d = load(f)
        if not roundtrips(raw, d):
            print('! formato de arquivo não reproduzível, pulado:', os.path.basename(f))
            continue
        tab = os.path.basename(f)[4:-5]
        changed = False
        for a in articles(d, []):
            pk = 'conteudo' if 'conteudo' in a else 'content_pt'
            jk = 'conteudo_jp' if 'conteudo_jp' in a else 'content_jp'
            tk = 'titulo' if 'titulo' in a else 'title_pt'
            pt, jp = a.get(pk) or '', a.get(jk) or ''
            old_pt, old_title = pt, a.get(tk)
            # 1
            n = pt.count('Meishu-Sama')
            pt = pt.replace('Meishu-Sama', 'Meishu-sama')
            counts['1. Meishu-Sama -> Meishu-sama (ocorrências)'] += n
            if a.get(tk) and 'Meishu-Sama' in a[tk]:
                a[tk] = a[tk].replace('Meishu-Sama', 'Meishu-sama')
                counts['1. títulos'] += 1
            # 2
            if tab != 'estudo_aprofundado':
                pt, n = Q_VARIANTS.subn('**(Pergunta)**', pt)
                counts['2. rótulo de pergunta'] += n
                pt, n = A_VARIANTS.subn('**(Meishu-sama)**', pt)
                counts['2. rótulo de resposta'] += n
            # 3
            else:
                new, why = aprofundado_labels(pt, jp)
                if why:
                    skipped.append((a['id'], why))
                else:
                    counts['3. artigos com rótulos trocados'] += new != pt
                    pt = new
            # 4
            log = []
            pt = fix_sources(pt, jp, log)
            counts['4. linhas de fonte'] += len(log)
            src_log += [(a['id'],) + x for x in log]
            if pt != old_pt or a.get(tk) != old_title:
                new_by_id[a['id']] = (old_pt, pt, old_title, a.get(tk))
                a[pk] = pt
                changed = True
        if APPLY and changed:
            dump(f, raw, d)
    # mesmas trocas nos arquivos-fonte
    n_src = 0
    for f in sorted(glob.glob(os.path.join(DATA, '_source', '*_bilingual.json'))):
        raw, d = load(f)
        if not roundtrips(raw, d):
            continue
        changed = False
        for a in articles(d, []):
            if a['id'] not in new_by_id:
                continue
            old_pt, pt, old_title, title = new_by_id[a['id']]
            pk = 'conteudo' if 'conteudo' in a else 'content_pt'
            tk = 'titulo' if 'titulo' in a else 'title_pt'
            if a.get(pk) == old_pt and pt != old_pt:
                a[pk] = pt
                changed = True
                n_src += 1
            if a.get(tk) == old_title and title != old_title:
                a[tk] = title
                changed = True
        if APPLY and changed:
            dump(f, raw, d)

    for k in sorted(counts):
        print('%-48s %d' % (k, counts[k]))
    print('artigos alterados: %d | também em _source: %d | rótulos deixados: %d' % (len(new_by_id), n_src, len(skipped)))

    out = ['# Trocas de formato\n',
           'Geradas por `scripts/migration/apply_format_standards.py`. Nenhuma frase traduzida foi alterada: '
           'só a grafia "Meishu-sama", os rótulos de fala e a linha de fonte.\n',
           '## Contagem\n'] + ['- %s: %d' % (k, counts[k]) for k in sorted(counts)]
    out += ['', '## Linhas de fonte\n', '| Artigo | Antes | Depois | Japonês |', '|---|---|---|---|']
    out += ['| %s | %s | %s | %s |' % (i, b.replace('|', '/'), a, j) for i, b, a, j in src_log]
    out += ['', '## Rótulos do Estudo Aprofundado deixados como estavam\n',
            'O número de rótulos não bate entre as duas línguas; só a grafia "Meishu-sama" foi acertada.\n']
    out += ['- **%s** · %s' % s for s in skipped]
    open(OUT_FILE, 'w', encoding='utf-8').write('\n'.join(out) + '\n')


if __name__ == '__main__':
    main()
