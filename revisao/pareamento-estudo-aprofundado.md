# Pareamento do Estudo Aprofundado

Conferência dos 688 artigos da aba contra o volume de origem (`data/BKP/estudo_aprofundado_bilingual.json`). Feito em 17/12/2026.

## O que estava errado

No volume de origem, quando vários ensinamentos têm o mesmo título, o português do último foi repetido nos anteriores. O gerador da aba descarta textos em português repetidos, então ficou o japonês do primeiro com a tradução do último. Resultado: 22 artigos com japonês e português de casos diferentes, e 26 ensinamentos sem tradução, fora do site.

## 22 artigos: japonês trocado pelo que o português traduz

O português, o id e o título não mudaram. Só o campo japonês.

| Artigo | Japonês que estava | Japonês de agora | Ficou em |
|---|---|---|---|
| JK1_0 | （昭和27年9月1日） 「急所というのは、痛みとか麻痺したとか固まったとか、そこに薬毒があ… | （昭和27年3月16日） 「御浄霊の急所は悪い所だけですね。痺れた所と、それで良いですね。… | JK1_10 |
| heikin_4 | （昭和23年11月3日） 信者の質問 「浄霊の場合、掌より放射される霊気は被浄霊者の体内を… | （昭和25年2月22日） 信者の質問 「同一人を御浄霊の場合、御浄霊致します人によって咳が… | heikin_7 |
| kubi_3 | （昭和28年5月6日） 「お蔭話は今度の栄光に出しますから、それを読めば分かります。 今の… | （昭和28年5月7日） 「それで今は、精神病に限らずどこか具合が悪い人をみると、ほとんど十… | kubi_4 |
| zinzou_0 | （昭和22年2月5日発行） 「本医術は一言にしていえば腎臓医術ともいえるのである。 さきに… | （昭和18年10月5日発行） 「本療法は一言にしていえば腎臓医術といってもいいのである。 … | zinzou_9 |
| JK3_4 | （昭和23年8月7日） 「すっかり治る。脳膜炎は前頭部が熱いのと、割れる程痛いので判る。 … | （昭和24年2月28日） 信者の質問 「生後十カ月の幼児、生まれて間もなく高熱を出し体が硬… | JK3_116 |
| JK5_35 | （昭和25年3月21日） 信者の質問 「本年五十六歳の男子、昭和二十三年一月入信致しており… | （昭和25年5月13日） 信者の質問 「三十一歳の女、昨年十月頃より全身の関節リュウマチに… | JK5_83 |
| JK18_3 | （昭和27年3月5日） 信者の質問 「ＩＮ（二十七歳・男性）昭和十八年中学にて体格検査の結… | （昭和27年3月7日） 信者の質問 「ＥＫ（昨年十一月入信・三十歳・女性）五年前湿性肋膜炎… | JK18_13 |
| JK4_52 | （昭和24年8月29日） 信者の質問 「三十四歳ＹＹ子、最近教修を戴き御屏風観音様を御祭り… | （昭和24年12月23日） 信者の質問 「今年六十四歳の男ですが、心臓喘息で浄化し始めてか… | JK4_121 |
| JK6_2 | （昭和25年10月15日発行） 信者の質問 「昭和二十二年八月入信させていただきましたＴＳ… | （昭和26年8月5日） 信者の質問 「私の夫（ＯＴ・30歳）は昭和二十四年四月発病（肺尖）… | JK6_15 |
| JK24_11 | 信者の質問 「生来の唖（六歳）、御浄霊を極度に嫌います。 ラジオの傍へ耳を近づけてやります… | 信者の質問 「今年六歳の男の子、三歳の五月より耳が遠くなり、今日では全然聞えず、話しするこ… | JK24_22 |
| JK17_0 | （昭和27年2月15日） 信者の質問 「ＭＫ（昭和二十五年四月入信。四十八歳・男性）昨年四… | （昭和27年2月15日） 信者の質問 「ＴＫ（昭和二十三年入信。五十三歳・男性）御神体、御… | JK17_6 |
| JK4_30 | （昭和24年7月26日） 信者の質問 「私の御導きした三十三歳の女、以前は目付きがちょっと… | （昭和24年11月26日） 信者の質問 「五十歳の女、二ケ月前より腹中が痛み二、三時間浄霊… | JK4_120 |
| JK5_32 | （昭和25年3月3日） 信者の質問 「医学では絶対不治とされている心臓弁膜症の原因および浄… | （昭和25年3月3日） 信者の質問 「医学では絶対不治とされている心臓弁膜症の原因及び浄霊… | JK5_82 |
| JK24_1 | 信者の質問 「昭和二十一年十二月十六日、一家揃って教修を受けさせて頂きました。 その後毎日… | 信者の質問 「九歳の子供、三年前突然片目を病み、初めより浄霊致しておりますが瞳に白く雲がか… | JK24_18 |
| JK24_5 | 信者の質問 「一、会員（六十三歳の男子）、中風になり最初より御浄霊をさせて頂きましたが、 … | 信者の質問 「六十三歳の男子、中風症状にて現在迄に約十四、五回浄霊致しました。 特異と思わ… | JK24_19 |
| JK25_9 | 信者の質問 「私の母ともゑ儀昭和十八年頃より下腹部に塊が出来ました。 だんだん大きくなりつ… | 信者の質問 「六十一歳の女、昨年の八月より腹がむくみ、現在では臨月のように大きく、下腹部両… | JK25_23 |
| JK3_21 | （昭和23年11月27日） 信者の質問 「私の子供Ｋ（女子）、十歳になる者、毎夜寝小便が出… | （昭和24年2月15日） 信者の質問 「昭和元年生れ、二十五歳の男ですが、寝小便で困ってお… | JK3_117 |
| JK4_12 | （昭和24年6月29日） 信者の質問 「本年二十四歳、昭和十六年軽い眼病にかかりまして、二… | （昭和24年8月21発行） 信者の質問 「三十年前、八歳のとき眼を患い、稲荷の信仰により治… | JK4_118 |
| JK4_13 | （昭和24年7月1日発行） 信者の質問 「感電して重態に陥っております者に対しては、どこに… | （昭和24年7月30日発行） 信者の質問 「感電して重態に陥ったような病人は、主にどこを御… | JK4_119 |
| JK4_75 | （昭和24年10月12日） 信者の質問 「田舎で俗に「センシャク」と申し、睾丸から下腹部に… | （昭和24年12月25日） 信者の質問 「私、昭和二十年五月突然肛門の約一寸程脇に腫物が出… | JK4_122 |
| JK4_78 | （昭和24年10月16日） 信者の質問 「私は昨年五月入信し、お光を戴きました。 光明如来… | （昭和24年12月20日発行） 信者の質問 「五十三歳の男、五年前より脱腸となりふだんは別… | JK4_123 |
| JK4_105 | （昭和24年11月26日） 信者の質問 「本年五十歳の女、昭和二十年頃より子宮病にて種々病… | （昭和24年12月20日発行） 信者の質問 「七十一歳の婦人、子宮脱出にて出血があるそうで… | JK4_125 |

## 26 artigos novos, traduzidos do japonês

São os ensinamentos que tinham ficado sem tradução. Entram logo depois do artigo de mesmo título. Termos conforme `revisao/padroes-termos.json`; rótulos e cabeçalho no formato dos artigos vizinhos.

### JK1_10 — Os Pontos Vitais do Johrei

Depois de JK1_0.

```
明主様御垂示　「浄霊の急所」　（昭和27年9月1日） 「急所というのは、痛みとか麻痺したとか固まったとか、そこに薬毒があるので、それが急所で、 それを取れば結局熱と痛み、そういったものはなくなります。」
```

Ensinamento de Meishu-Sama: "Os Pontos Vitais do Johrei"　(1º de setembro de 1952) "O ponto vital é o lugar onde há dor, paralisia ou solidificação; ali há toxinas medicinais, e é esse o ponto vital. Eliminando-as, a febre, a dor e coisas assim acabam desaparecendo."

### JK3_116 — Ponto vital do Johrei para meningite

Depois de JK3_4.

```
明主様御垂示　「脳膜炎の浄霊の急所」　（昭和23年8月7日） 「すっかり治る。脳膜炎は前頭部が熱いのと、割れる程痛いので判る。 今一つ非常に眩しく、目が開かぬ。 氷で冷すと神経が動かなくなる。働かなくなる。 頭中の毒を固める。（後不随になる） 前頸部の中を一番よくやる。 脳膜炎の後は頭がよくなる。 固めたために眼が見えぬ。」
```

Ensinamento de Meishu-Sama: "Ponto vital do Johrei para meningite"　(7 de agosto de 1948) "Cura-se completamente. Reconhece-se a meningite porque a região frontal fica quente e dói a ponto de parecer que vai rachar. Além disso, a claridade incomoda muito e a pessoa não consegue abrir os olhos. Resfriando com gelo, os nervos deixam de se mover. Deixam de funcionar. Isso solidifica as toxinas de dentro da cabeça. (Depois, a pessoa fica paralítica.) Ministre mais no interior da parte da frente do pescoço. Depois da meningite, a cabeça fica melhor. Os olhos não enxergam porque as toxinas foram solidificadas."

### JK3_117 — Ponto vital do Johrei para enurese noturna

Depois de JK3_21.

```
明主様御垂示　「寝小便の浄霊の急所」　（昭和23年11月27日） 信者の質問
「私の子供Ｋ（女子）、十歳になる者、毎夜寝小便が出ます。浄霊しても治りません。 霊から来ると伺っておりますが、どう言う訳で御座いましょうか。また、どう信仰したらよろしいでしょうか。」

明主様御垂示
「訳なく治る。 普通は膀胱から尿道へ行く途中に括約筋という筋肉がある。 これが引張られて緩んでいる。 また、頭の悪いのがある。 尿意は前頭部へ来るから、それが鈍っている。 これは延髄をすれば治る。 これで治らぬとすれば急所を外れている。」
```

Ensinamento de Meishu-Sama: "Ponto vital do Johrei para enurese noturna"　(27 de novembro de 1948) Pergunta do fiel  
"Minha filha K., de dez anos, urina na cama todas as noites. Mesmo com o Johrei, não cura. Ouvi dizer que isso vem do espírito; qual seria a razão? E como devo praticar a fé?"  
  
Resposta de Meishu-Sama  
"Cura-se sem dificuldade. Normalmente, no caminho da bexiga para a uretra, há um músculo chamado esfíncter. Ele está sendo repuxado e, por isso, está frouxo. Há também os casos em que a cabeça está ruim. Como a vontade de urinar chega à região frontal, esta está embotada. Isso se cura ministrando no bulbo raquidiano. Se não curar com isso, é porque se está errando o ponto vital."

### JK4_118 — Ponto vital do Johrei para doenças oculares

Depois de JK4_12.

```
明主様御垂示　「眼病の浄霊の急所」　（昭和24年6月29日） 信者の質問
「本年二十四歳、昭和十六年軽い眼病にかかりまして、二年間医療を受け、一時治ったようで御座いましたが、 二十年の秋再発致し、眼球注射を受けておりますうち、段々悪化し、半年の後にはとうとう視力を無くしてしまいました。 二十二年八月教習を受けさせていただき、今年の五月から徳永先生の御指導を受けております。 現在お臍の上と下に一つずつぐりぐりが出来、眼球にも黒いこぶが出て来ました。 私の家では親の代から沢山の蛇を殺しております。 また、最近まで仏壇が御座いませんでした。 先月御屏風観音を祭らせて頂きまして、御浄霊をさせて頂いております。」

明主様御垂示
「これは医者に見えなくされたのである。 臍の上下のグリグリは蛇が憑いたかあるいは失明して白くなったのは医者にやられたのである。 いずれにしても浄霊で治るが、長い。 眼病は眉の上をやらなくてはならぬ。 これが冷たくなると治る。」
```

Ensinamento de Meishu-Sama: "Ponto vital do Johrei para doenças oculares"　(29 de junho de 1949) Pergunta do fiel  
"Tenho vinte e quatro anos. Em 1941 contraí uma doença ocular leve, recebi tratamento médico por dois anos e pareceu ter curado por um tempo, mas no outono de 1945 houve recaída; enquanto recebia injeções no globo ocular, fui piorando aos poucos e, meio ano depois, acabei perdendo a visão. Em agosto de 1947 recebi as aulas e, desde maio deste ano, venho sendo orientado pelo ministro Tokunaga. Atualmente, formou-se um nódulo acima e outro abaixo do umbigo, e também surgiu uma protuberância preta no globo ocular. Em minha casa, desde a geração dos meus pais, muitas cobras foram mortas. Além disso, até pouco tempo atrás não tínhamos altar budista. No mês passado entronizamos a Imagem de Kannon em Biombo e venho ministrando Johrei."  
  
Resposta de Meishu-Sama  
"Foi o médico que o deixou sem enxergar. Os nódulos acima e abaixo do umbigo podem ser encosto de cobra; já ter perdido a visão e o olho ter ficado branco foi obra do médico. De qualquer forma, cura-se com o Johrei, mas demora. Nas doenças oculares é preciso ministrar acima das sobrancelhas. Quando essa parte esfriar, estará curado."

### JK4_119 — Ponto vital do Johrei para pessoas que sofreram choque elétrico

Depois de JK4_13.

```
明主様御垂示　「感電した者に対する浄霊の急所」　（昭和24年7月1日発行） 信者の質問
「感電して重態に陥っております者に対しては、どこに重点を置いて御浄霊いたしましたらよろしゅうございましょうか。

明主様御垂示
「ふつうやけどまたは苦痛がありますから、その場所を浄霊すればよろしい。」
```

Ensinamento de Meishu-Sama: "Ponto vital do Johrei para pessoas que sofreram choque elétrico"　(Publicado em 1º de julho de 1949) Pergunta do fiel  
"No caso de uma pessoa que ficou em estado grave por causa de um choque elétrico, em que local devo concentrar o Johrei?"  
  
Resposta de Meishu-Sama  
"Normalmente há queimadura ou dor; basta ministrar Johrei nesse local."

### JK4_120 — Ponto Vital do Johrei para Dor Abdominal

Depois de JK4_30.

```
明主様御垂示　「腹痛の浄霊の急所」　（昭和24年7月26日） 信者の質問
「私の御導きした三十三歳の女、以前は目付きがちょっと変でしたが、その外は別状ありませんでした。 本年二月入信、以来時々御腹が痛くなり、頭が痛んだりしておりましたが、近所の例祭に御詣りしてから大変御腹が痛くなりました。私共もわかりません。 その人の子供は、御母さんは心に隙があるからだと申しておりますが、いかなる理由でありましょうか。御伺い申し上げます。」

明主様御垂示
「浄化が起ったので、背中をやれば治る。どんな腹痛でも背中をする。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Dor Abdominal"　(26 de julho de 1949) Pergunta do fiel  
"Uma mulher de trinta e três anos, que eu encaminhei à fé, antes tinha o olhar um pouco estranho, mas, fora isso, nada de anormal. Ingressou na fé em fevereiro deste ano e, desde então, de vez em quando tinha dor de barriga ou dor de cabeça; depois de ir ao culto mensal na vizinhança, porém, passou a ter muita dor de barriga. Nós também não entendemos. O filho dela diz que é porque a mãe tem uma brecha no coração; qual seria a razão?"  
  
Resposta de Meishu-Sama  
"É que a purificação ocorreu; ministrando nas costas, cura. Em qualquer dor abdominal, ministra-se nas costas."

### JK4_121 — Ponto Vital do Johrei para Asma Cardíaca

Depois de JK4_52.

```
明主様御垂示　「心臓喘息の浄霊の急所」　（昭和24年8月29日） 信者の質問
「三十四歳ＹＹ子、最近教修を戴き御屏風観音様を御祭り致しました。 心臓喘息があり、現在腹膜になり息切れがし食欲がありません。 昔祖父さんが川に落ちて死んでおります。 信者になる前蛙を呑んだ事があります。 御守護御願い申し上げます。」

明主様御垂示
「蛙を呑んだのが悪い。毒である。 腎臓をよく浄霊すれば治る。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Asma Cardíaca"　(29 de agosto de 1949) Pergunta do fiel  
"Y.Y., mulher de trinta e quatro anos, recebeu as aulas recentemente e entronizou a Imagem de Kannon em Biombo. Tem asma cardíaca e, atualmente, está com peritonite, com falta de ar e sem apetite. Antigamente, o avô dela morreu ao cair em um rio. Antes de se tornar fiel, ela engoliu uma rã. Peço a sua proteção."  
  
Resposta de Meishu-Sama  
"Ter engolido a rã foi ruim. É toxina. Ministrando bem o Johrei nos rins, cura."

### JK4_122 — Ponto Vital do Johrei para Hemorroidas

Depois de JK4_75.

```
明主様御垂示　「痔の浄霊の急所」　（昭和24年10月12日） 信者の質問
「田舎で俗に「センシャク」と申し、睾丸から下腹部にかけて棒のようなものが出て動けなくなる人が御座いますが、 これは霊的で御座いましょうか、御伺い申し上げます。」

明主様御垂示
「霊的でなく薬毒である。垂れて睾丸へ固まる。冷えると固まり易い。浄霊すれば段々治る。 薬を注射すると、薬の重味で段々下へ行く。 痔、睾丸、股のグリグリ、足が痛んだり痙（つ）ったりするのは、薬毒が下って固まる。 痔の原因は股にある。股をすれば治る。 大抵右か左で、右の方の痔は右の股である。 実に世界的大発見である。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Hemorroidas"　(12 de outubro de 1949) Pergunta do fiel  
"No interior há pessoas com o que se chama popularmente de 'senshaku': algo como um bastão surge dos testículos até o baixo-ventre e a pessoa fica sem poder se mover. Isso é de origem espiritual?"  
  
Resposta de Meishu-Sama  
"Não é espiritual; são toxinas medicinais. Elas descem e se solidificam nos testículos. Com o frio, solidificam-se com mais facilidade. Com o Johrei, vai curando aos poucos. Quando se injeta um remédio, ele vai descendo aos poucos pelo próprio peso. Hemorroidas, testículos, nódulos na virilha, pernas que doem ou têm cãibras: são as toxinas medicinais que descem e se solidificam. A causa das hemorroidas está na virilha. Ministrando na virilha, cura. Geralmente é do lado direito ou do esquerdo; a hemorroida do lado direito vem da virilha direita. É realmente uma grande descoberta de alcance mundial."

### JK4_123 — Ponto Vital do Johrei para Hérnia

Depois de JK4_78.

```
明主様御垂示　「脱腸の浄霊の急所」　（昭和24年10月16日） 信者の質問
「私は昨年五月入信し、お光を戴きました。 光明如来様も昨年六月お迎えして御祭りしています。 私の三女Ｔ子（八歳）は小さい時は何ともありませんでしたが、昨年夏頃より脱腸で痛むようになりました。 痛む時は私も浄霊してやり、また先生（教導師）にも御浄霊して戴きましたが、段々悪くなるようです。 今後、浄霊はどうすれば宜しいでしょうか。 また、この病気は霊的関係のものでしょうか。」

明主様御垂示
「治る筈である。見当違いをしているのであろう。 腎臓から下にかけて原因がある。 毒に押されて出るのと、孔が開いて出るのとある。 医者は、腸が長すぎるといって切るが、そんな事はない。 腸が弛緩するのである。 腎臓の周りの毒が腸を圧迫しているのと、腸が弛緩しているのとある。 腎臓の背部の浄霊が肝腎である。 腎臓から腰の方へかけて根よく浄霊すると治る。 痛む方は性がよくない、余計出る。無痛の方がいい。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Hérnia"　(16 de outubro de 1949) Pergunta do fiel  
"Ingressei na fé em maio do ano passado e recebi o Ohikari. Em junho do ano passado também recebi a Imagem de Komyo Nyorai e a tenho entronizada. Minha terceira filha, T. (oito anos), não tinha nada quando pequena, mas desde o verão do ano passado passou a sentir dor por causa de uma hérnia. Quando dói, eu mesmo ministro Johrei, e ela também recebeu Johrei do ministro (orientador), mas parece que vai piorando aos poucos. Como devo ministrar o Johrei daqui em diante? E esta doença tem relação espiritual?"  
  
Resposta de Meishu-Sama  
"Deveria curar. Devem estar equivocados quanto ao local. A causa está dos rins para baixo. Há os casos em que o intestino sai empurrado pelas toxinas e os casos em que sai porque se abriu um orifício. Os médicos dizem que o intestino é comprido demais e o cortam, mas não é nada disso. É o intestino que fica frouxo. Há os casos em que as toxinas ao redor dos rins pressionam o intestino e os casos em que o intestino está frouxo. O essencial é o Johrei na parte de trás dos rins. Ministrando com persistência dos rins em direção à região lombar, cura. Os casos com dor são de natureza pior: sai mais. Os sem dor são melhores."

### JK4_124 — Ponto Vital do Johrei para Dor Abdominal

Depois de JK4_30.

```
明主様御垂示　「腹痛の浄霊の急所」　（昭和24年10月16日） 信者の質問
「私の妹（Ｓ子、十二歳）は時々腹痛を起します。 病み具合は二、三日または十五日位続く事もあります。 そして一日に三、四回は痛み、始めは唸り、段々悪くなると腰を曲げて腹を押えて歩きます。 母は昭和二十年十一月入信して御光を受けており、兄Ｓも昨年三月入信、御光を受けております。 私も昨年十二月入信しました。腹痛の時の浄霊はどうしたら宜しいでしょうか。御伺い申し上げます。」

明主様御垂示
「見当違いをやっている。 背中から腎臓、腰等、後ろの方を浄霊するとよく治る。腹をやっても治らぬ。 背中は霊、腹は体であるから、霊の方を治さなくてはいけない。 肩胛骨の下あたりから腎臓、腰をやって治らなかったら、腎臓の凹んだ所を押すと痛む個所がある。 そこをやれば腹痛など必ず治る。 背、腎臓部等押すと塊がある。そこを浄霊する。 腹部をすると一時よくなるがまた痛む。 盲腸痛など腎盂にきっと塊がある。ドシドシ治る。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Dor Abdominal"　(16 de outubro de 1949) Pergunta do fiel  
"Minha irmã mais nova (S., doze anos) tem dores abdominais de vez em quando. As crises duram dois ou três dias e, às vezes, chegam a uns quinze. Dói três ou quatro vezes por dia; no começo ela geme e, conforme piora, anda curvada, segurando a barriga. Minha mãe ingressou na fé em novembro de 1945 e recebeu o Ohikari; meu irmão mais velho, S., também ingressou na fé em março do ano passado e recebeu o Ohikari. Eu também ingressei na fé em dezembro do ano passado. Como devo ministrar o Johrei na hora da dor abdominal?"  
  
Resposta de Meishu-Sama  
"Estão ministrando de forma equivocada. Ministrando Johrei na parte de trás — das costas aos rins, à região lombar etc. —, cura bem. Ministrando na barriga, não cura. As costas são o espírito e a barriga é o corpo; por isso, é preciso curar o lado do espírito. Se ministrar da altura de baixo das omoplatas até os rins e a região lombar e não curar, ao pressionar a parte côncava dos rins há um ponto que dói. Ministrando ali, a dor abdominal cura sem falta. Ao pressionar as costas, a região dos rins etc., há nódulos. Ministre Johrei neles. Ministrando no abdômen, melhora por um momento, mas volta a doer. Nas dores de apêndice e semelhantes, com certeza há um nódulo na pelve renal. Cura rapidamente."

### JK4_125 — Ponto Vital do Johrei para Prolapso Uterino

Depois de JK4_105.

```
明主様御垂示　「子宮脱出の浄霊の急所」　（昭和24年11月26日） 信者の質問
「本年五十歳の女、昭和二十年頃より子宮病にて種々病院にて治療中子宮脱出となりました。 どこの病院でも手術せねばいけないと言われましたが、 手術が恐ろしくて延ばしているうち二十二年八月観音様の事を知り、九月入信いたし浄霊を続けておりました。 大変身体の調子も良く、その後御主人も入信され引続き光明如来様もお祭りなされました。 しかし子宮は今以て脱出しており、困っておられます。 どういたしたら救われましょうか。」

明主様御垂示
「腎臓をよくすればよく、治る。 萎縮していると子宮に関係した器能の活動力が弱る。 手術さえしなければ治る。 ゆるむのはその器能が衰弱しているためで、活動力が出れば吊し上げる。 浄霊は腎臓の下方と、両股から上へかけてやればよい。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Prolapso Uterino"　(26 de novembro de 1949) Pergunta do fiel  
"Uma mulher de cinquenta anos, que desde cerca de 1945 tratava uma doença uterina em vários hospitais, acabou tendo prolapso uterino. Em todos os hospitais disseram que era preciso operar, mas, com medo da cirurgia, ela foi adiando; nisso, em agosto de 1947, soube de Kannon, ingressou na fé em setembro e continuou recebendo Johrei. Seu estado físico ficou muito bom; depois o marido também ingressou na fé e, em seguida, entronizaram a Imagem de Komyo Nyorai. No entanto, o útero continua para fora até hoje, e ela está aflita. O que se deve fazer para que seja salva?"  
  
Resposta de Meishu-Sama  
"Basta melhorar os rins; cura. Quando eles estão atrofiados, enfraquece a atividade dos órgãos ligados ao útero. Desde que não se opere, cura. O afrouxamento se deve ao enfraquecimento desses órgãos; quando a atividade voltar, eles o suspenderão. O Johrei deve ser ministrado na parte inferior dos rins e de ambas as virilhas para cima."

### JK5_82 — O Ponto Vital do Johrei para a Valvulopatia Cardíaca

Depois de JK5_32.

```
明主様御垂示　「心臓弁膜症の浄霊の急所」　（昭和25年3月3日） 信者の質問
「医学では絶対不治とされている心臓弁膜症の原因および浄霊箇所について御教示ください。」

明主様御垂示
「こんなのわけはない。 これは心臓の周りに毒があって固まろうとする、その固まるときに苦しむんです。 それともう一つの場合は、心臓の周りの毒が浄化して熱を出すため、その熱にあおられてなるんですよ。 それから、たまにはおなかの浄化によることもありますね。 だいたい臍（へそ）の上下に固まりがあり、その浄化熱が心臓に影響するんです。 心臓の表裏とおなかと、おなかの元は腎臓だから腎臓もよくやることですね。 それから狭心症って病気がありますがね、あれは肩をやるときっと治りますよ。 肩の凝りから来るんですからね。」
```

Ensinamento de Meishu-Sama: "O Ponto Vital do Johrei para a Valvulopatia Cardíaca" (3 de março de 1950) Pergunta do fiel  
"Peço que nos ensine a causa e os locais de Johrei da valvulopatia cardíaca, que a medicina considera absolutamente incurável."  
  
Resposta de Meishu-Sama  
"Isso não tem dificuldade nenhuma. Há toxinas ao redor do coração que tendem a se solidificar, e é na hora em que se solidificam que a pessoa sofre. O outro caso é quando as toxinas ao redor do coração se purificam e produzem febre, e o coração é atiçado por essa febre. Além disso, de vez em quando também se deve a uma purificação da barriga. Em geral há nódulos acima e abaixo do umbigo, e a febre dessa purificação afeta o coração. Ministre na frente e atrás do coração e na barriga; e, como a origem da barriga são os rins, ministre bem também nos rins. Existe ainda a doença chamada angina do peito; essa, ministrando nos ombros, cura com certeza. É que ela vem do enrijecimento dos ombros."

### JK5_83 — O Ponto Vital do Johrei para o Reumatismo

Depois de JK5_35.

```
明主様御垂示　「リュウマチの浄霊の急所」　（昭和25年3月21日） 信者の質問
「本年五十六歳の男子、昭和二十三年一月入信致しております。 昨年十二月より疥癬の御浄化を頂き昼夜御浄霊を戴いておりますが、むくみが甚しく、一進一退で、 尿量も一日一升程度出ておりましたのが最近半減し、その上便秘のため排便に非常な苦痛を伴います。 胸元は苦しゅう御座いますが、かなり眠られるようで御座います。夢をよく見て、とりとめもない寝言を申します。 食事は一杯ずつ頂いていましたが、最近は重態で御座います。 なお三十七歳の頃株に手を出し、その返済に七人程の者に二割ばかりの損をかけた事が御座いますので、その恨みではないかとも存じます。 このような事が何か関係御座いましょうか。 （七人の中四人は霊界人となっております） なお本人の妻は長年のリュウマチスにて苦しみ、入信二ケ月前より歩行が出来ず、長男も結核の御浄化を頂いておりましたが、 最近両人共疥癬を頂き感謝致しております。右につき御教えをお願い申し上げます。」

明主様御垂示
「疥癬は一時浮腫が出る。 腹の中が溶けて皮膚から出るのが間に合わぬので、無理に出そうとするから苦しい。 便秘は何でもない。夢も結構である。 株で損をかけた霊ではなく、普通の浄化である。 リュウマチは治る。 膝の裏、臀部の下の所をする。」
```

Ensinamento de Meishu-Sama: "O Ponto Vital do Johrei para o Reumatismo" (21 de março de 1950) Pergunta do fiel  
"Um homem de cinquenta e seis anos, que ingressou na fé em janeiro de 1948. Desde dezembro do ano passado vem recebendo a purificação de sarna e recebe Johrei dia e noite, mas o inchaço é intenso, com avanços e recuos; a urina, que chegava a cerca de um shō (aprox. 1,8 litro) por dia, ultimamente caiu pela metade e, além disso, por causa da prisão de ventre, a evacuação é acompanhada de enorme sofrimento. Sente opressão no peito, mas parece conseguir dormir bastante. Sonha muito e fala coisas desconexas dormindo. Vinha comendo uma tigela por refeição, mas ultimamente seu estado é grave. Além disso, por volta dos trinta e sete anos, ele se envolveu com ações e, na devolução do dinheiro, causou a umas sete pessoas um prejuízo de cerca de vinte por cento; penso que talvez seja o rancor delas. Isso teria alguma relação? (Das sete, quatro já estão no Mundo Espiritual.) A esposa dele sofre há muitos anos de reumatismo e, desde dois meses antes de ingressar na fé, não consegue andar; o filho mais velho também vinha recebendo a purificação de tuberculose; recentemente, os dois receberam a sarna e estão agradecidos. Peço o seu ensinamento a respeito."  
  
Resposta de Meishu-Sama  
"Na sarna, surge inchaço por algum tempo. O que há dentro da barriga se dissolve e, como não dá tempo de sair pela pele, tenta sair à força; por isso há sofrimento. A prisão de ventre não é nada. Os sonhos também são bons. Não são os espíritos das pessoas a quem deu prejuízo com as ações; é uma purificação comum. O reumatismo cura. Ministre atrás dos joelhos e na parte de baixo das nádegas."

### JK6_15 — O ponto vital do Johrei para a tuberculose

Depois de JK6_2.

```
明主様御垂示　「結核に対する浄霊の急所」　（昭和25年10月15日発行） 信者の質問
「昭和二十二年八月入信させていただきましたＴＳ子（二十七歳）と申す信者、昨年十一月より結核の御浄化をいただき、毎日御浄霊をいただいております。 御浄霊をいただきますと楽になり、痰もたくさん出ます。特に腹膜からたくさん出ます。 本人は心から感謝いたしておりますが、一進一退で、しだいに衰弱し、現在では身体全部、特に足部に浮腫が出ております。 またときどき頭がボーッとしてぬけたようになります。 父親は十五年前結核で亡くなり、主人の母親も九年前やはり結核と腹膜で亡くなっております。 御神体はまだお祀りしてございません。御屏風観音様は本年一月お祀りさせていただきました。 主人も親戚の者も、姉一人を除きまして、全部お道がわからず反対でございます。 今後いかなる方針で進ませていただきますればよろしゅうございましょうか。」

明主様御垂示
「これは、反対者の生霊が邪魔しているのだから、請け合うことはできない。 原因は頭脳を第一とし、首筋、肩に毒素があるから、その部を浄霊すればよい。」
```

Ensinamento de Meishu-Sama: "O ponto vital do Johrei para a tuberculose"　(Publicado em 15 de outubro de 1950) Pergunta do fiel  
"Uma fiel chamada T.S. (vinte e sete anos), que ingressou na fé em agosto de 1947, vem recebendo desde novembro do ano passado a purificação de tuberculose e recebe Johrei todos os dias. Ao receber Johrei, sente alívio e sai muito catarro. Sai muito, sobretudo, do peritônio. Ela é grata de coração, mas, entre avanços e recuos, foi enfraquecendo aos poucos e, atualmente, tem inchaço no corpo todo, especialmente nos pés. Além disso, de vez em quando a cabeça fica aérea, como que vazia. O pai morreu de tuberculose há quinze anos, e a mãe do marido também morreu, há nove anos, de tuberculose e peritonite. A Imagem da Luz Divina ainda não foi entronizada. A Imagem de Kannon em Biombo foi entronizada em janeiro deste ano. O marido e os parentes, com exceção de uma irmã mais velha, não compreendem a fé e são todos contrários. Com que orientação devemos prosseguir daqui em diante?"  
  
Resposta de Meishu-Sama  
"Neste caso, os espíritos vivos dos opositores estão atrapalhando; por isso, não posso garantir. Quanto à causa, há toxinas em primeiro lugar na cabeça, e também na nuca e nos ombros; basta ministrar Johrei nessas partes."

### JK17_6 — O ponto vital para o Johrei na úlcera gástrica

Depois de JK17_0.

```
明主様御垂示　「胃潰瘍の浄霊の急所」　（昭和27年2月15日） 信者の質問
「ＭＫ（昭和二十五年四月入信。四十八歳・男性）昨年四月胃の御浄化をいただき、十二月二十六日小康を得、出勤できるようになりましたが、 一月四日再浄化をいただき、食欲が減り、しだいに衰弱の度が加わってまいりました。 特に夜一時から二時ごろまで毎晩胃部に激痛を覚え、耐え難いこともございます。 このように毎晩きまって痛むのは、なにか霊的の原因がございましょうか。 一家入信させていただき、御神体、御屏風観音様は御奉斎させていただいております。 生来至極健康で、昭和十八年四月胃潰瘍で大学病院に二週間入院し、手術すると言われ退院し、断食療法で全快いたしましたことがございます。 右御垂示お願い申し上げます。 明主様御垂示
「この人はどのくらい薬をやっているんですか。」

信者の発言
「ほとんど服んでおりませんようでございます」 明主様御垂示
「薬を服んでいなくて、胃潰瘍になるのは変ですね。 胃潰瘍というのは薬で作るんですね。 霊的ということは、ないことはないが、胃が痛むということはめったにないですね。 子供のうちに服んでいるんじゃないですか。」

信者の発言
「精しくは存じませんので・・・」 明主様御垂示
「必ず服んでますよ。聞いてご覧なさい。 背中を浄霊しているんでしょう。なんでもなく治るんですがね。背中に固まりがありますね。」

信者の発言
「長崎県の信者で、専門の教師がおりませんために、信者さんがいたしております」 明主様御垂示
「浄霊に力が入るんじゃないかな。 力を抜いてやれば、なんでもなく治りますよ。 これは確かに薬毒ですよ。子供のうちかに、必ず服んでますよ。漢方薬かもしれませんね。」
```

Orientação de Meishu-Sama: "O ponto vital para o Johrei na úlcera gástrica" (15 de fevereiro de 1952) Pergunta do fiel  
"M.K. (Ingressou na fé em abril de 1950. 48 anos, homem). Em abril do ano passado recebeu a purificação do estômago; em 26 de dezembro teve uma melhora e pôde voltar ao trabalho, mas em 4 de janeiro recebeu nova purificação, o apetite diminuiu e o enfraquecimento foi aumentando aos poucos. Sobretudo à noite, da uma às duas horas, sente todas as noites uma dor intensa na região do estômago, às vezes insuportável. Essa dor, que vem todas as noites na mesma hora, teria alguma causa espiritual? Toda a família ingressou na fé e temos entronizadas a Imagem da Luz Divina e a Imagem de Kannon em Biombo. Ele sempre foi extremamente saudável; em abril de 1943 esteve internado por duas semanas no hospital universitário com úlcera gástrica, disseram que iam operá-lo, ele deixou o hospital e curou-se completamente com terapia de jejum. Peço a sua orientação." Orientação de Meishu-Sama  
"Quanto de remédio esta pessoa tomou?"  
  
Fala do fiel  
"Parece que quase não tomou." Orientação de Meishu-Sama  
"É estranho ter úlcera gástrica sem ter tomado remédio. A úlcera gástrica é feita pelos remédios. Causa espiritual não é que não exista, mas é raríssimo o estômago doer por isso. Não terá tomado quando criança?"  
  
Fala do fiel  
"Não sei em detalhes..." Orientação de Meishu-Sama  
"Tomou, com certeza. Pergunte a ele. Estão ministrando Johrei nas costas, não é? Isso cura sem dificuldade nenhuma. Há um nódulo nas costas."  
  
Fala do fiel  
"É um fiel da província de Nagasaki e, como lá não há ministro dedicado, são os fiéis que ministram." Orientação de Meishu-Sama  
"Não estarão colocando força no Johrei? Ministrando com a força retirada, cura sem dificuldade nenhuma. Isto são, sem dúvida, toxinas medicinais. Tomou, com certeza, quando criança ou por aí. Pode ser remédio fitoterápico."

### JK18_13 — O Ponto Vital do Johrei para Tuberculose

Depois de JK18_3.

```
明主様御垂示　「結核の浄霊の急所」　（昭和27年3月5日） 信者の質問
「ＩＮ（二十七歳・男性）昭和十八年中学にて体格検査の結果肋膜を発見、一カ年休学療養いたし、二十年応召し、軍務中発病し、部隊内にて静養。 終戦後は自宅にて療養いたしました。 二十二年第一健康相談所にて気胸不能と言われ、 翌月右胸郭整形手術にて、肋骨八本切断。二十四年左充填手術をし、樹脂球十五個充填。二十五年マイシン四十瓶注射（衰弱したため）し、 二十六年腸結核とのことにマイシン十瓶注射し、以後吸入器、アストールを用い、マイシン二十瓶吸薬す。 今までに使用したマイシンは七十瓶でございます。 樹脂充填後約半年ごろより局部に微疼（びとう）を感じ、水分が生じたためとのことに、パス、チビオンを服薬療養いたしました。 充填部腫状で、その後空洞に豆粒大の穿孔を生じ、該部より出膿、爾来連続して出膿、現在に至っております。 御浄霊をいただきましてより、樹脂球二十個全部脱出いたしました。 その後孔は締まり血膿が少し出ております。 淡黄色の痰は少量となっております。 充填球脱出後は気分軽快となり、尿は濁りが減り、透明となりました。 また食欲も旺盛になりました。以上のような状態でございますが、御浄霊の重点御垂示お願い申し上げます。」 （註　マイシン・・・ストレプトマイシンのこと。ストレプトミセスの一種から得られる抗生物質。特に結核菌に有効で、以前は結核治療薬として用いられたが、難聴などの副作用がある。）

明主様御垂示
「樹脂・・・プラスチックの玉ですね。 マイシン七十本・・・随分金がかかったですね。 脱出・・・これは結構でしたね。 二十個・・・結構ですね。 この人はお医者で作ってもらったんだからね。 最初からうっちゃらかしておけば、とうに治っちゃった。 一生懸命に、いろんなことで病気保存と病気増加法をやっていた。 だから、これは薬毒ですからね。 今まで入れた薬を、できるだけ早く外に出してしまう。そうすると治るんです。 しかし、この人は結果が良いですね。治りますよ。割合に早く治りますね。 痰が出るのは結構ですね。血痰が出ればなお結構です。 ですから浄霊は、自覚症状がいくらかある所ですね。 そこを浄霊すれば良いんですからね。 頸から肩ですね。それから胸のまわり・・・そういう所を触って、熱のある所、そこに薬毒があるんだから、そこを浄霊すれば順調に治りますよ。 それから肺の空洞・・・玉を入れた所ですね。 そこもだんだん埋まってきますから・・・だんだんできてきますから、少しも心配ない。」
```

Orientação de Meishu-Sama: "O Ponto Vital do Johrei para Tuberculose" (5 de março de 1952) Pergunta do fiel  
"I.N. (27 anos, sexo masculino). Em 1943, no exame físico do ginásio, descobriu-se pleurisia; ficou um ano afastado da escola, em tratamento. Em 1945 foi convocado, adoeceu durante o serviço militar e ficou em repouso na própria unidade. Depois do fim da guerra, tratou-se em casa. Em 1947, no Primeiro Posto de Consulta de Saúde, disseram que o pneumotórax não era possível e, no mês seguinte, fez toracoplastia do lado direito, com o corte de oito costelas. Em 1949 fez cirurgia de preenchimento do lado esquerdo, com a colocação de quinze esferas de resina. Em 1950 tomou quarenta frascos de Mycin em injeções (por ter enfraquecido); em 1951, com o diagnóstico de tuberculose intestinal, tomou dez frascos de Mycin em injeções e, depois, usando inalador e Astol, inalou vinte frascos de Mycin. A Mycin usada até hoje soma setenta frascos. Cerca de meio ano depois do preenchimento com resina, passou a sentir uma dor leve no local; disseram que era por ter se formado líquido, e ele se tratou tomando PAS e Tibione. A região preenchida ficou inchada; depois, abriu-se na cavidade um orifício do tamanho de um grão de feijão, por onde saiu pus, e desde então o pus vem saindo sem parar até hoje. Depois que passou a receber Johrei, saíram todas as vinte esferas de resina. Depois disso, o orifício se fechou e sai um pouco de pus com sangue. O catarro amarelo-claro diminuiu. Depois da saída das esferas, ele se sente leve, e a urina ficou menos turva e tornou-se transparente. O apetite também ficou vigoroso. O estado é esse; peço a sua orientação sobre os pontos principais do Johrei." (Nota: Mycin... refere-se à estreptomicina, antibiótico obtido de uma espécie de Streptomyces. É eficaz sobretudo contra o bacilo da tuberculose e foi usado antigamente como remédio contra a tuberculose, mas tem efeitos colaterais, como a surdez.)  
  
Orientação de Meishu-Sama  
"Resina... são bolas de plástico, não é? Setenta frascos de Mycin... gastou-se bastante dinheiro, hein. Saíram... isso foi ótimo. Vinte... ótimo. Nesta pessoa, a doença foi fabricada pelo médico. Se tivesse deixado como estava desde o começo, já teria curado há muito tempo. Com todo o empenho, e de várias maneiras, praticou o método de conservar e de aumentar a doença. Portanto, isto são toxinas medicinais. É pôr para fora, o mais depressa possível, os remédios que entraram até hoje. Assim, cura. Mas esta pessoa está tendo um bom resultado. Vai curar. Vai curar relativamente depressa. Sair catarro é ótimo. Se sair catarro com sangue, melhor ainda. Então, o Johrei é nos lugares onde há algum sintoma perceptível. Basta ministrar Johrei ali. É do pescoço aos ombros. Depois, ao redor do peito... tocando nesses lugares, onde houver febre, ali há toxinas medicinais; ministrando Johrei ali, vai curar sem tropeços. E a cavidade do pulmão... o lugar onde puseram as bolas. Ali também vai se preenchendo aos poucos... vai se formando aos poucos; não há nada com que se preocupar."

### JK24_18 — Ponto Vital do Johrei para Doenças Oculares

Depois de JK24_1.

```
明主様御垂示　「眼病の浄霊の急所」 信者の質問
「昭和二十一年十二月十六日、一家揃って教修を受けさせて頂きました。 その後毎日浄霊を致しておりますが、母の眼病は良くもならず悪くもなりません。 その上逆睫（さかまつげ）が生えて痛みます。 若い頃二度手術をした事があります。 原因と浄霊法を御教え下さいませ。」

明主様御垂示
「瞼を手術したものである。治る。 浄霊者の霊力が不足している。 眼をするには霊力が必要である。 延髄から背中をする。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Doenças Oculares" Pergunta do fiel  
"Em 16 de dezembro de 1946, a família toda recebeu as aulas. Desde então ministramos Johrei todos os dias, mas a doença ocular de minha mãe não melhora nem piora. Além disso, nasceram cílios virados para dentro, que doem. Quando jovem, ela foi operada duas vezes. Peço que me ensine a causa e o método de Johrei."  
  
Resposta de Meishu-Sama  
"Operaram a pálpebra. Cura. Falta força espiritual a quem ministra o Johrei. Para ministrar nos olhos é preciso força espiritual. Ministre do bulbo raquidiano às costas."

### JK24_19 — Ponto Vital do Johrei para Derrame Reverso

Depois de JK24_5.

```
明主様御垂示　「逆中気の浄霊の急所」 信者の質問
「一、会員（六十三歳の男子）、中風になり最初より御浄霊をさせて頂きましたが、 最近右肩が痛み出し、非常に痰が出ておりますが、右手、左足は未だ不自由でございます。 全快致しましょうか。なお御浄霊の急所はどこどこでございましょうか。 二、中風患者の食事はやはり菜食が宜しいでしょうか。 三、右の人は勿論その一家は皆熱心な信者でございますが、急に中風の御浄化を頂きました。 今迄熱心であっただけに多少の迷いを生じたかに見られますが、 このような場合どのように指導させて頂いたら宜しいでしょうか。 右、御教示御願い申し上げます。」

明主様御垂示
「一、痰になり、出るだけ出ればよい。急所は痛い所、または押してみて痛い所。逆中気である。 二、菜食がよい。肉食は血が濃くなるから、中気が起りやすい。 三、信者でない場合よりは軽く済む。迷わずにやれば中風でも治る。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Derrame Reverso" Pergunta do fiel  
"1. Um membro (homem de sessenta e três anos) teve derrame e recebeu Johrei desde o início; ultimamente o ombro direito começou a doer e está saindo muito catarro, mas a mão direita e o pé esquerdo continuam sem movimento livre. Ele ficará completamente curado? E quais são os pontos vitais do Johrei? 2. Para quem tem derrame, a alimentação vegetariana é mesmo a melhor? 3. Essa pessoa, e naturalmente toda a sua família, são fiéis fervorosos, mas ele recebeu de repente a purificação de derrame. Justamente por terem sido tão fervorosos até agora, parece ter surgido certa dúvida; como devo orientá-los num caso assim? Peço o seu ensinamento."  
  
Resposta de Meishu-Sama  
"1. Basta que vire catarro e saia tudo o que tiver de sair. O ponto vital é onde dói, ou onde dói ao pressionar. É derrame reverso. 2. A alimentação vegetariana é boa. A alimentação com carne engrossa o sangue e, por isso, facilita o derrame. 3. Passa de forma mais leve do que se não fosse fiel. Prosseguindo sem vacilar, até o derrame cura."

### JK24_20 — Ponto Vital do Johrei para Derrame Reverso

Depois de JK24_5.

```
明主様御垂示　「逆中気の浄霊の急所」 信者の質問
「愚妻、右手足にお浄化を戴き、右手は上げ下ろしは出来ますが、握力が出ませんが、いかが致しましたものでしょうか。霊的に原因を御伺い申し上げます。」

明主様御垂示
「（足は普通、言葉はきける・・・） 逆中気である。逆中気は割合い軽い。気長にすれば治る。 多分、右の耳下、頸部をする。 その元は右の腎臓に塊がある。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Derrame Reverso" Pergunta do fiel  
"Minha esposa recebeu a purificação na mão e no pé direitos; consegue levantar e abaixar a mão direita, mas não tem força para apertar. O que devo fazer? Pergunto a causa do ponto de vista espiritual."  
  
Resposta de Meishu-Sama  
"(O pé está normal e ela consegue falar...) É derrame reverso. O derrame reverso é relativamente leve. Com paciência, cura. Provavelmente, ministre abaixo da orelha direita e no pescoço. A origem disso é um nódulo no rim direito."

### JK24_21 — Ponto Vital do Johrei para Doenças Oculares

Depois de JK24_1.

```
明主様御垂示　「眼病の浄霊の急所」 信者の質問
「四歳の頃おできが全身に出来、医療にて治りましたら背中に瘤のような塊が出来、生長するに従いだんだん大きくなり、身長は四尺位より伸びません。 その上三年位前より眼疾におかされ、痛み激しく、昨年十月頃より浄霊を受けております。 本年一月入信させて頂き、毎日浄霊を受けますようになりましてより痛みは大分軽くなりましたが、時々現在でも激痛があります。 治りますでしょうか。原因と浄霊法を御伺い申し上げます。」

明主様御垂示
「痛みのあるものは必ず治る。 頭と延髄を充分浄霊する。 頭の方は頭の毒（濁血）が眼へ集る。 延髄は送血管圧迫のため、眼を貧血させる。 抑えたものが内攻して背中へ出た。 脊椎の活動も瘤のため伸びなかったのである。 これは非常に難しい。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Doenças Oculares" Pergunta do fiel  
"Por volta dos quatro anos, surgiram furúnculos pelo corpo todo; depois de curados com tratamento médico, formou-se nas costas um nódulo parecido com uma corcova, que foi aumentando com o crescimento, e a estatura não passou de uns quatro shaku (aprox. 1,20 m). Além disso, há cerca de três anos foi acometido por uma doença nos olhos, com dor intensa, e desde outubro do ano passado recebe Johrei. Ingressou na fé em janeiro deste ano e, desde que passou a receber Johrei todos os dias, a dor ficou bem mais leve, mas ainda hoje tem dores intensas de vez em quando. Vai curar? Pergunto a causa e o método de Johrei."  
  
Resposta de Meishu-Sama  
"O que tem dor cura sem falta. Ministre bastante Johrei na cabeça e no bulbo raquidiano. Na cabeça, porque as toxinas da cabeça (sangue turvo) se concentram nos olhos. No bulbo raquidiano, porque a compressão dos vasos que levam o sangue deixa os olhos anêmicos. O que foi reprimido voltou-se para dentro e saiu nas costas. Também a atividade da coluna, por causa da corcova, não se desenvolveu. Este caso é muito difícil."

### JK24_22 — Ponto Vital do Johrei para Deficiência Auditiva

Depois de JK24_11.

```
明主様御垂示　「聴覚障害の浄霊の急所」 信者の質問
「生来の唖（六歳）、御浄霊を極度に嫌います。 ラジオの傍へ耳を近づけてやりますと、タイコを打つ真似を致します。 やる事なす事子供離れがしております。 この子の母方は唖の筋だと云われておりますが、いかなる原因によるのでしょうか。」

明主様御垂示
「丹毒の毒が、頭を冷したか何かで固まっている。 耳を中心にし、頬から前頭の横、淋巴腺を浄霊すれば治る。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Deficiência Auditiva" Pergunta do fiel  
"Uma criança de seis anos, muda de nascença, detesta ao extremo o Johrei. Quando aproximamos seu ouvido do rádio, faz o gesto de bater tambor. Tudo o que faz não parece coisa de criança. Dizem que no lado materno há mudez na linhagem; qual seria a causa?"  
  
Resposta de Meishu-Sama  
"As toxinas da erisipela se solidificaram, por terem resfriado a cabeça ou algo assim. Ministrando Johrei com o centro no ouvido, e da bochecha à lateral da região frontal e nas glândulas linfáticas, cura."

### JK25_23 — Ponto Vital do Johrei para Abscesso Ovariano

Depois de JK25_9.

```
明主様御垂示　「卵巣膿腫の浄霊の急所」 信者の質問
「私の母ともゑ儀昭和十八年頃より下腹部に塊が出来ました。 だんだん大きくなりつつありましたが、御光を頂き浄霊を受けまして大きくはならなくなりましたが、昨今やや大きくなり出しました。 いかなる原因の病気でしょうか。御教え下さいませ。治る可能性が御座いましょうか。」

明主様御垂示
「これは卵巣で、卵巣膿腫と水腫とあるが、固さと、押した痛みと、熱の有無、位置等診（み）なくては正確に判らぬ。 固ければ膿腫である。 腎臓が肝腎であるから、浄めると白帯下になって出る。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Abscesso Ovariano" Pergunta do fiel  
"Em minha mãe, Tomoe, formou-se um nódulo no baixo-ventre por volta de 1943. Vinha crescendo aos poucos; depois que ela recebeu o Ohikari e passou a receber Johrei, parou de crescer, mas ultimamente voltou a crescer um pouco. Qual é a causa desta doença? Peço que me ensine. Haveria possibilidade de cura?"  
  
Resposta de Meishu-Sama  
"Isso é no ovário; há o abscesso ovariano e a hidropisia, mas não dá para saber ao certo sem examinar a dureza, a dor à pressão, a presença ou não de febre, a posição etc. Se for duro, é abscesso. Como os rins são o essencial, ao purificá-los sai em forma de leucorreia."

### JK25_24 — Ponto Vital do Johrei para Abscesso Ovariano

Depois de JK25_9.

```
明主様御垂示　「卵巣膿腫の浄霊の急所」 信者の質問
「光明如来様をお祀りして一年半になる婦人（三十五歳）、三ケ月程前より下腹部に拳大の固結があり、 爾来毎日浄霊を続けておりますが、益々大きくなり、 ただ今は鼠蹊部より臍下迄拡がり、指で圧しても固い程で、本人は重く感じ、仕事を致すと苦しむ程度・・・。霊的に関係ありますか。」

明主様御垂示
「卵巣膿腫か水腫である。 腎臓を浄霊してやるとよい。 水腫は妊娠より大きくなる。 卵巣をいくら浄霊してもよけいに拡がる。拡がるだけ拡がる。結局は小便である。 これは治りいいのと治り難いのとある。しかし苦痛はない。柔かくなると、峠を越した訳である。」
```

Ensinamento de Meishu-Sama: "Ponto Vital do Johrei para Abscesso Ovariano" Pergunta do fiel  
"Uma senhora (trinta e cinco anos) que tem a Imagem de Komyo Nyorai entronizada há um ano e meio apresenta, há cerca de três meses, uma solidificação do tamanho de um punho no baixo-ventre. Desde então vem recebendo Johrei todos os dias, mas ela cresce cada vez mais; agora se estende da virilha até abaixo do umbigo, é dura mesmo quando se aperta com o dedo, e ela sente peso e chega a sofrer quando trabalha... Há relação espiritual?"  
  
Resposta de Meishu-Sama  
"É abscesso ovariano ou hidropisia. Convém ministrar Johrei nos rins. A hidropisia fica maior que uma gravidez. Por mais que se ministre Johrei no ovário, ela se espalha ainda mais. Espalha-se tudo o que tiver de se espalhar. No fim, sai pela urina. Há os casos fáceis de curar e os difíceis de curar. Mas não há sofrimento. Quando amolece, é que passou do pico."

### zinzou_9 — A Medicina dos Rins e o Método de Rejuvenescimento

Depois de zinzou_0.

```
明主様御教え　「腎臓医術と若返り法」　（昭和22年2月5日発行） 「本医術は一言にしていえば腎臓医術ともいえるのである。 さきに詳説したごとく、病原としての毒素は然毒、尿毒、薬毒の三種で、 その三毒が最も作用する局所としては腎臓である。まずその順序を説いてみよう。
人間がこの世に生を享けるや、既説のごとく先天性毒素としての然毒が、まず背面腎臓部に集溜する。 嬰児といえどもほとんどは背面腎臓部に相当の毒素を保有している。 幼児の起き歩きの後れる原因もそのためである。 そうして人間は成人するに従い、然毒の凝結圧迫により腎臓は萎縮し余剰尿が溜結、 なんらかの病気発生となり、それの浄化停止のため薬毒を使用する。 すなわち以上三毒の圧迫加わり、腎臓はいよいよ萎縮する。 元来　腎臓はホルモンの製出と、生理的残渣（ざんさ）を尿によって排泄するという重要機能である以上、 腎臓萎縮は全身的浄化微弱とホルモンの欠乏を促す。 その結果としての老衰は免れ得ない。 この理によって人間の元気旺盛なるは腎臓機能の活発によるのであるから 人間の強靱なる健康こそ、全く腎臓の強盛に正比例するのである。
腎臓が完全なる活動状態となるにおいて、まず全身が軽くなり挙措（きょそ）敏捷となる。 頭脳は明晰となるから能率は増進する。 仕事に当って倦（う）む事を知らず、かつ困苦に堪え、万事楽観的となり、常に爽快感を保つから怒る事を厭（いと）い協調的となる故、 人から敬愛され、成功者となる訳である。 また婦人にあっては浄血の持主となるから著しく美を増し、不断の快感は接する人に好感を与え、ホルモンの増加は著しい魅力を発揮する。 故に夫婦は円満となり、家庭内の風波は起り得なくなる。 また老年者といえどもまず二十年は若返るであろう。 その結果として普通九十歳以上の長寿者となる事は敢（あえ）て難事ではない。
私は、人類の腎臓を完全たらしむるにおいて病者の絶滅、出産の増加はもちろん、戦争の絶滅をも期し得らるる事を信ずるのである。 何となれば完全なる腎臓は完全なる健康体となり、完全なる精神を持ち得、 完全なる精神の持主は闘争を厭い、平和を好み怠惰を厭い、利己愛を捨て、すべて常識的に事を処理するというようになるからである。 私は思う。本医術を他所（よそ）にして世界の真の平和の実現は得られないであろう事を。」　（「天国の福音」より）
```

Ensinamento de Meishu-Sama: "A Medicina dos Rins e o Método de Rejuvenescimento" (Publicado em 5 de fevereiro de 1947) "Esta arte médica, em uma palavra, pode ser chamada de medicina dos rins. Como expliquei detalhadamente antes, as toxinas que são causa das doenças são de três tipos: toxina natural, toxina urinária e toxinas medicinais; e o local onde essas três toxinas mais atuam são os rins. Primeiramente, explicarei a ordem disso.  
Quando o ser humano nasce neste mundo, a toxina natural, que é a toxina congênita, como já expliquei, acumula-se primeiro na região dorsal dos rins. Mesmo os bebês, quase todos, guardam uma quantidade considerável de toxinas na região dorsal dos rins. É essa também a causa de as crianças pequenas demorarem a se levantar e a andar. Assim, à medida que o ser humano se torna adulto, os rins atrofiam pela pressão da toxina natural solidificada, a urina excedente se acumula e se solidifica, surge alguma doença e, para deter essa purificação, usam-se as toxinas medicinais. Ou seja, soma-se a pressão dessas três toxinas e os rins atrofiam cada vez mais. Como os rins têm, por natureza, a importante função de produzir hormônios e de eliminar pela urina os resíduos fisiológicos, a atrofia dos rins leva ao enfraquecimento da purificação em todo o corpo e à falta de hormônios. A decrepitude que daí resulta é inevitável. Por esse princípio, como o vigor do ser humano se deve à atividade da função renal, a saúde robusta do ser humano é, de fato, diretamente proporcional ao vigor dos rins.  
Quando os rins entram em estado de plena atividade, em primeiro lugar o corpo todo fica leve e os movimentos se tornam ágeis. A cabeça fica lúcida e, por isso, a eficiência aumenta. A pessoa não se cansa do trabalho, suporta as dificuldades, torna-se otimista em tudo e, por manter sempre uma sensação de bem-estar, evita irar-se e torna-se cooperativa; por isso é estimada e respeitada pelos outros e torna-se bem-sucedida. A mulher, por sua vez, passa a ter sangue puro e, com isso, sua beleza aumenta notavelmente; o bem-estar constante causa boa impressão em quem convive com ela, e o aumento dos hormônios lhe dá um encanto notável. Por isso, o casal vive em harmonia e não há como surgirem tormentas no lar. Também os idosos rejuvenescerão bem uns vinte anos. Como resultado, não é nada difícil chegar normalmente a uma longevidade de mais de noventa anos.  
Eu acredito que, tornando perfeitos os rins da humanidade, pode-se esperar não só a extinção dos doentes e o aumento dos nascimentos, mas até a extinção das guerras. Isso porque rins perfeitos resultam em um corpo perfeitamente saudável, capaz de ter uma mente perfeita; e quem tem a mente perfeita detesta a luta e ama a paz, detesta a preguiça, abandona o amor egoísta e passa a resolver tudo com bom senso. Eu penso que, deixando de lado esta arte médica, não se alcançará a verdadeira paz no mundo." (Extraído de "Tengoku no Fukuin")

### kubi_4 — A Importância das Glândulas Linfáticas da Região Cervical

Depois de kubi_3.

```
明主様御講話　「頸部淋巴腺の重要性」　（昭和28年5月6日） 「お蔭話は今度の栄光に出しますから、それを読めば分かります。 今の精神病で血膿が下ったというのは、後頭部の固まりなのです。 大体延髄付近です。 ここがやっぱり脳の血管を圧迫して、そこで貧血しているために霊が憑るというわけです。 ところが今ほとんどの病人は頭が一番多いのです。 これはあなた方も知っているでしょう。 そのための熱です。 それで頭がぼんやりするとか、食欲がないとか、元気が出ないというのは、ほとんど後頭部にあります。 だからここにある固まりですが、ここはどっちかが必ず腫れてます。 たいてい左の方が多いです。
それからその次は頸部淋巴腺です。 これでたいていな病気はなおります。 結核などでもこれ（淋巴腺）が多いです。 だから胸の病気というのは間違っているといつも言いますが、 つまりこれが溶けて肺に浸入して、そこに固まりができるのです。 そこで固まりがあるから胸の病気と言うのです。 元は淋巴腺にあるのです。 だからまず、今言った所をやれば、たいていな病気はなおります。 延髄が一番目、淋巴腺が二番目、それから三番目は前頭部です。
ここを触ってみると熱があります。 熱のない人はないので、ほとんどあります。 これはここの中の熱と淋巴腺が影響する熱と両方ありますが、これは熟練しなければ見分けができませんが、 大体上面が熱いのと芯から熱いのがありますが、芯から熱いのは前頭部の中からのものです。
それから上面が熱いのは淋巴腺の影響です。 それで上面の熱い人ならたいてい、淋巴腺に熱があります。 それから脳天ですが、これは患者をかがまして、できるだけ奥の方をやるのです。 それだけやれば体の方はたいてい良くなります。 まして精神病などはきっとなおります。 それから目の悪いのもなおります。 いつも言うとおり、目の悪いのは後頭部の真ん中で、ここに必ず固まりがありますから、これを浄霊すれば目ははっきりします。 それから後頭部の固まりは下痢の原因にもなります。 これからは精神病とまではいかなくても、精神病に近い人はたくさん出ます。 今でもたくさんあります。ちょっと頭の変な人はみんなそうです。 精神病でなくても、言うことのトンチンカンな人や、線を外れる人はよくあります。 それから心得ておかなければならないことは、後頭部を浄霊すると胸が気持ち悪くなります。 軽い吐き気や胸がムカつくことがありますが、これは溶けたのが胃にはいるのですから、これも浄霊してやる必要があります。 そうしてこれがすむと、今度は下痢になって出ます。 その順序を心得てやればよいです。」
```

Palestra de Meishu-Sama: "A Importância das Glândulas Linfáticas da Região Cervical" (6 de maio de 1953) "O relato de graça sairá no próximo Eikō; lendo-o, vocês entenderão. No caso dessa doença mental em que desceu pus com sangue, tratava-se do nódulo da região occipital. Fica mais ou menos perto do bulbo raquidiano. É ele que comprime os vasos sanguíneos do cérebro; com isso há anemia ali, e por isso o espírito encosta. Acontece que hoje, em quase todos os doentes, o mais frequente é a cabeça. Isso vocês também devem saber. A febre é por causa disso. Assim, a cabeça ficar aérea, não ter apetite, não ter ânimo — quase tudo isso está na região occipital. Quanto ao nódulo que há aqui: um dos lados está sempre inchado. Geralmente é mais o esquerdo.  
Depois, em seguida, vêm as glândulas linfáticas da região cervical. Com isso, a maioria das doenças se cura. Mesmo na tuberculose, o que mais há é isto (as glândulas linfáticas). Por isso sempre digo que é um erro falar em doença do peito; ou seja, isto se dissolve, penetra nos pulmões e ali se forma um nódulo. E, por haver ali um nódulo, dizem que é doença do peito. A origem está nas glândulas linfáticas. Por isso, ministrando primeiro nos lugares que acabo de dizer, a maioria das doenças se cura. O bulbo raquidiano em primeiro lugar, as glândulas linfáticas em segundo e, em terceiro, a região frontal.  
Tocando aqui, há febre. Não há quem não tenha; quase todos têm. Há a febre daqui de dentro e a febre por influência das glândulas linfáticas, as duas; sem prática não se consegue distinguir, mas, em linhas gerais, há o calor na superfície e o calor que vem do fundo, e o que vem do fundo é do interior da região frontal.  
Já o calor na superfície é influência das glândulas linfáticas. Assim, quem tem a superfície quente geralmente tem febre nas glândulas linfáticas. Depois, o topo da cabeça: neste caso, faz-se o paciente se curvar e ministra-se o mais fundo possível. Ministrando só isso, o corpo geralmente melhora. Ainda mais as doenças mentais: curam com certeza. E os problemas de vista também curam. Como sempre digo, o problema de vista está no meio da região occipital; ali há sempre um nódulo e, ministrando Johrei nele, a vista fica nítida. Além disso, o nódulo da região occipital também é causa de diarreia. Daqui em diante, mesmo sem chegar à doença mental, vai aparecer muita gente próxima dela. Já agora há muitas. Quem tem a cabeça um pouco estranha é tudo isso. Mesmo sem ser doença mental, é comum haver gente que diz coisas sem nexo ou que sai da linha. Outra coisa que é preciso ter em mente: ao ministrar Johrei na região occipital, o peito fica com mal-estar. Pode haver uma náusea leve ou enjoo, mas é o que se dissolveu entrando no estômago; por isso, é preciso ministrar Johrei ali também. E, terminado isso, sai depois em forma de diarreia. Basta ministrar tendo em mente essa ordem."

### heikin_7 — Sobre a Purificação Proporcional

Depois de heikin_4.

```
明主様御垂示　「平均浄化について」　（昭和23年11月3日） 信者の質問
「浄霊の場合、掌より放射される霊気は被浄霊者の体内を直線的に通過致しますか。 また、神経系統等により体内に分散あるいは曲折致しますか。 なお、霊体の曇りの種類及び濃淡により放射霊気が曲折、反発、消滅することが御座居ますか。 右、御尋ね致します。」

明主様御垂示
「無論直線的である。屈曲はしない。 （アインシュタインの原理）太陽の光線で、患部へ直射してその部が浄化される。 そこが綺麗になるとそれを伝って他の部分も綺麗になる。 それは身体全部に関連しているから、そのため平均浄化が起る。 平均せんがための自然浄化が起る。 背中をするとお腹と・・・身体は段々浄化し、溶けてくる。それで全体に治る。 よく医学では別々にしているが、実に嗤うべき事である。 例えば頭が悪いという事はどこかが悪い。その奥がある。 その位の簡単な事さえ医学で判っていない。 例えば、先の女中で、歯が痛いというので査べてみると、盲腸の毒が出たのである。 肺病を査べると股にあった。」
```

Orientação de Meishu-Sama: "Sobre a Purificação Proporcional" (3 de novembro de 1948) Pergunta do fiel  
"No Johrei, a energia espiritual irradiada da palma da mão atravessa em linha reta o corpo de quem recebe? Ou ela se dispersa ou se curva dentro do corpo por causa do sistema nervoso etc.? E pode acontecer de a energia irradiada se curvar, ser repelida ou desaparecer conforme o tipo e a densidade das máculas do corpo espiritual? É o que pergunto."  
  
Resposta de Meishu-Sama  
"Naturalmente, é em linha reta. Não se curva. (Princípio de Einstein.) Como os raios do sol, incide diretamente na parte afetada e essa parte é purificada. Quando ali fica limpo, isso se transmite e as outras partes também ficam limpas. É que tudo no corpo está interligado; por isso ocorre a purificação proporcional. Ocorre uma purificação natural para igualar. Ministrando nas costas, a barriga e... o corpo vai se purificando aos poucos e se dissolvendo. Assim, cura por inteiro. A medicina costuma tratar tudo separadamente, o que é realmente risível. Por exemplo, a cabeça estar ruim quer dizer que algum lugar está ruim. Há algo por trás. Nem uma coisa tão simples a medicina compreende. Por exemplo, uma empregada que tive: ela dizia ter dor de dente e, ao examinar, eram as toxinas do apêndice que tinham saído. Ao examinar uma doença pulmonar, estava na virilha."

## Pontos para conferir

- **JK3_116**: o japonês diz 前頸部 (parte da frente do pescoço). Pelo contexto da meningite pode ser erro de digitação de 前頭部 (região frontal). Traduzi como está escrito.
- **JK4_118**: 徳永先生 ficou "ministro Tokunaga"; a segunda frase da resposta está truncada no original (蛇が憑いたかあるいは…) e foi traduzida na leitura mais direta.
- **JK4_122**: 「センシャク」 ficou como "senshaku", sem tradução; 股 ficou "virilha", como na maioria dos artigos.
- **JK4_123**: 先生（教導師） ficou "ministro (orientador)".
- **JK18_13**: a pergunta fala em 15 esferas colocadas e 20 expelidas; está assim no original.
- **JK25_23 / JK25_24**: 水腫 ficou "hidropisia"; 卵巣膿腫 ficou "abscesso ovariano", como no título já existente.
- **JK25_23**: o original traz o nome da mãe (ともゑ), mantido como "Tomoe".
- **zinzou_9**: 本医術 ficou "esta arte médica"; 腎臓医術 ficou "medicina dos rins", como no artigo de 1943.
- **zinzou_0 e heikin_1** agora mostram o mesmo ensaio de 1943, como no volume de origem.
- 御神体 ficou "Imagem da Luz Divina", a forma mais comum na aba; `padroes-termos.json` diz "Imagem".
- Em JK4_30, JK4_105 e heikin_4 o português tem uma linha em branco a mais que o japonês; não mexi no português.
