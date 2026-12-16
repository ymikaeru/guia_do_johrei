#!/usr/bin/env python3
"""Quarta etapa dos padrões: quatro termos tirados dos livros da Igreja.

Fonte da escolha: O Evangelho de Deus e os Sagrados Ensinamentos (CMU), lidos
ao lado do japonês na ferramenta de conferência do site maior.

    肩胛骨  omoplata
    平均浄化 purificação proporcional
    中風   derrame
    毒血   sangue impuro

Usa o mesmo mecanismo da etapa de gênero (troca só na frase cujo japonês tem o
termo, concordância ajustada, frases duvidosas marcadas para leitura).

    python apply_term_standards_books.py                  # lista, não grava
    python apply_term_standards_books.py --apply --lidas
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
import apply_term_standards_gender as G

G.RULES = [
    dict(jp=['肩胛骨', '肩甲骨'], block=[], direction=None,
         nouns=[(r'escápulas?', 'omoplata', 'omoplatas')]),
    dict(jp=['平均浄化'], block=[], direction=None,
         nouns=[(r'purificaç(ão|ões) (equilibradas?|de nivelamento|de equilíbrio|médias?)',
                 'purificação proporcional', 'purificações proporcionais')]),
    dict(jp=['中風'], block=['麻痺', '不随'], direction='f2m', std=r'derrames?',
         nouns=[(r'apoplexias?', 'derrame', 'derrames'), (r'paralisias?', 'derrame', 'derrames'),
                (r'hemiplegias?', 'derrame', 'derrames')]),
    dict(jp=['毒血'], block=[], direction=None, std=r'sangue impuro',
         nouns=[(r'sangue (intoxicado|viciado|sujo|tóxico|toxínico)', 'sangue impuro', 'sangue impuro')]),
]
G.MANUAL_FILE = os.path.join(G.ROOT, 'revisao', 'trocas-livros-manuais.json')
G.OUT_FILE = os.path.join(G.ROOT, 'revisao', 'trocas-pelos-livros.md')
G.OUT_TITLE = '# Trocas pelos termos dos livros da Igreja\n'

if __name__ == '__main__':
    G.main()
