# Leitura completa de Fundamentos e Prática contra o japonês

Feita em 17/12/2026. Os 43 artigos (12 de Fundamentos, 31 de Prática) foram lidos parágrafo a parágrafo, japonês e português lado a lado.

## Resultado

A tradução é fiel. Em 43 artigos apareceu um erro de sentido que muda a instrução (fundamentos_010), meia dúzia de deslizes menores, alguns termos fora do padrão e um defeito de dados em três artigos de Prática. Nenhum trecho omitido ou acrescentado.

## Corrigido (26 trocas)

Aplicadas por `scripts/migration/apply_reading_fixes.py` a partir de `revisao/leitura-fundamentos-pratica-trocas.json`.

| Artigo | Estava | Ficou | Motivo |
|---|---|---|---|
| fundamentos_010 | quanto mais indurações houver, menos se deve colocar força | quanto mais duro estiver, menos se deve colocar força | ウンと固ければ固い程: fala da dureza, não da quantidade |
| fundamentos_005 | O mesmo ocorre com as grandes religiões. | Quanto maior a religião, mais isso se verifica. | 大宗教程然りである |
| fundamentos_005 | com isso, esclareci o certo e o errado, investiguei a raiz do bem e do mal, corrigi todos os erros e, | com isso, pretendo esclarecer o certo e o errado, investigar a raiz do bem e do mal, corrigir todos os erros e, | 明らかにし…究明し…是正し…出現せんとする: intenção, não fato consumado |
| fundamentos_005 | vinha avançando, farei com que a cultura espiritualista dê | vinha avançando, fazer com que a cultura espiritualista dê | mesma frase |
| fundamentos_005 | Se perguntarem se a mácula se acumula no local do espírito como mencionado acima, isso é a ação purificadora incessante, onde | Quanto ao porquê de a mácula se acumular em um local do espírito, como mencionado acima, isso é a ação purificadora incessante, em que | 集るかというと: explica o porquê, não pergunta se |
| fundamentos_011 | tenho recebido Johrei nos ombros para amolecê-los | venho ministrando Johrei nos ombros para amolecê-los | 肩を浄霊しました: é ele quem ministra (adiante: 私も始終やっています) |
| fundamentos_011 | insere-se a luz pelos dedos | introduz-se a energia espiritual pelos dedos | 指から霊を入れる: 霊, não 光 |
| fundamentos_011 | não havendo ninguém que não as tenha | não havendo ninguém que não os tenha | concordância com nódulos |
| fundamentos_011 | elas irão se dissolvendo aos poucos | eles irão se dissolvendo aos poucos | concordância com nódulos |
| fundamentos_011 | por estarem com indurações assim | por estarem com nódulos assim | 固まり = nódulo (padrão) |
| fundamentos_006 | que não se sabe se são motivos extremamente difíceis ou desculpas | que não se sabe se são razões muito forçadas ou desculpas | 甚だ苦しい理由: razão forçada |
| fundamentos_007 | foi concedida a seguinte Resposta de Meishu-sama | foi concedida a seguinte Orientação de Meishu-sama | 御垂示; não há pergunta antes |
| fundamentos_007 | que não se pode sequer imaginar um pouco | que mal se pode imaginar | 一寸想像も附かない |
| fundamentos_012 | a região frontal e a parte de trás são diferentes | a região frontal e a região occipital são diferentes | 後頭部 = região occipital (padrão) |
| fundamentos_001 | (doravante chamadas de indurações tóxicas) | (doravante chamadas de solidificações de toxinas) | 毒結 = solidificação de toxinas (padrão) |
| fundamentos_001 | ocorrem porque as indurações tóxicas que estavam | ocorrem porque as solidificações de toxinas que estavam | 毒結 |
| fundamentos_001 | a dissolução das indurações tóxicas é interrompida | a dissolução das solidificações de toxinas é interrompida | 毒結 |
| fundamentos_001 | solidificar novamente as indurações tóxicas que haviam | endurecer novamente as solidificações de toxinas que haviam | 毒結 |
| pratica_003 | acredito que os ministrantes devem aprimorar | acredito que os ministros e afins devem aprimorar | 教師など = ministro (padrão) |
| pratica_005 | é preciso retirar a força e fazer com que o espírito passe para o outro lado | é preciso retirar a força e fazer com que o espírito chegue à pessoa | 霊が向うに通る: 向う é a pessoa que recebe |
| pratica_005 | deve-se retirar a força e deixar o espírito passar para o outro lado | deve-se retirar a força e fazer o espírito chegar à pessoa | mesma expressão |
| pratica_013 | deve-se emitir a luz espiritual pelos dedos | deve-se emitir a energia espiritual pelos dedos | 指から霊を出す: 霊, não 光 |
| pratica_013 | emitindo a luz pelo dedo médio. Como a luz que sai deste dedo é forte | emitindo a energia espiritual pelo dedo médio. Como a energia espiritual que sai deste dedo é forte | 霊 |
| pratica_024 | sabedoria (*Chie-Shokaku*) | sabedoria e discernimento (*Chie-Shōkaku*) | 智慧証覚: mesma tradução de Fundamentos |
| pratica_027 | Ultimamente tenho ouvido bastante, mas as pessoas | Ultimamente tenho perguntado bastante, e as pessoas | この頃大分聞きますが: 聞く aqui é perguntar (sobre cirurgias) |
| pratica_027 | para a cabeça e formou indurações ali | para a cabeça e se solidificou ali | 固まる |

## Defeito de dados corrigido

Em pratica_001, pratica_005 e pratica_012 o campo japonês trazia dentro dele uma cópia antiga do português de cada subseção (blocos `#### PT` / `#### JP`). Quem abria o japonês via português no meio. Ficou só o japonês, com a linha de fonte japonesa (`**出典**`). Com isso os 43 artigos passam a ter os parágrafos casados um a um.

## Para decidir (nada alterado)

1. **天底** — fundamentos_011 traz "zênite (centro da testa)" e pratica_015 traz "base do crânio" para a mesma palavra. O próprio texto a explica como 額の中央 (centro da testa), e JK4_9 tem 天庭 traduzido como "região frontal (Tentei)". 天庭 é o nome tradicional do centro da testa; 天底 parece ser grafia variante dele. Sugestão: "centro da testa (Tentei)" nos dois artigos. "Base do crânio" contradiz a explicação do próprio texto.
2. **pratica_002** — そうすれば信者に一ぺんに束になって来ます。 Está "virão aos fiéis todos de uma vez". A frase seguinte (今信者になっている人) favorece "virão em massa para se tornar fiéis".
3. **fundamentos_011** — 後の所は人にやってもらう. Está "pedir para alguém ministrar nas partes de trás". Se a leitura for あとの所, é "nos demais locais". O japonês escrito admite as duas.
4. **pratica_021** — o título ("Em Casos Graves, ao Examinar o Corpo, Deve-se Captar a Vontade da Pessoa...") não corresponde ao texto, que trata dos rins, das costas e da pelve renal. O texto e o japonês batem entre si; o título parece ser de outro trecho.
5. **pratica_023** — o japonês diz 続けてやらないで一旦気を入れる ("focar a atenção por um momento"), mas o título e a frase final falam em soltar a concentração (気を抜く). A tradução segue o japonês como está; pode ser erro da transcrição japonesa.
6. **Medidas antigas** — pratica_009, 010 e 014 convertem shaku/ken/sun em metros entre colchetes; fundamentos_005 traduz 数尺 por "alguns palmos" e 二寸 por "duas polegadas". Vale escolher um só critério.
