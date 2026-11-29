# ALAGAESIA — Revisão visual integral e plano de assets de Carvahall

**Solicitação registrada:** 2026-11-28/29  
**Escopo autorizado pelo usuário:** elevar a qualidade de *todos* os elementos visíveis, do primeiro plano ao horizonte; nenhuma família visual deve permanecer como placeholder final.  
**Direção artística já aprovada:** A+B — realismo cinematográfico naturalista com construção documental.  
**Implantação aérea:** aprovada.  
**Status:** seleção inicial aprovada pelo usuário em 2026-11-29. Sete materiais Poly Haven CC0 foram baixados e verificados por MD5; 21 mapas PBR 2K (diffuse, roughness e normal OpenGL) estão versionados em `assets/polyhaven/`. O `index.html` aponta para os mapas locais e mantém os materiais procedurais como fallback. A validação automatizada pós-importação está em execução.

---

## 1. Identificação da captura enviada pelo usuário

A captura enviada mostra a versão legada, publicada a partir de `main`, e não o novo protótipo ALAGAESIA:

- O HUD da imagem exibe `V 1ª/3ª pessoa`, o texto de mercado de inverno e os atalhos H/J/G/F no layout antigo.
- O `index.html` de `main` contém literalmente o controle `V` para alternar primeira/terceira pessoa e importa os módulos antigos `css/style.css` e `js/08-player-animation.js`.
- O `index.html` da branch `alagaesia/carvahall-rebuild` é o protótipo monolítico novo, Three.js r187, primeira pessoa, sem o personagem visível na captura. A página publicada ainda não foi substituída pela branch nova.
- O antigo `js/08-player-animation.js` tenta gerar um personagem articulado por Ara 3D, mas cria um fallback procedural simples caso a geração externa falhe. A imagem isolada não permite afirmar qual dos dois estava ativo no momento da captura; o personagem mostrado, contudo, corresponde ao nível visual provisório que não deve permanecer na versão final.

**Regra:** não confundir screenshot, arquivos e estados de aprovação da versão `main` com o novo blockout na branch de reconstrução.

## 2. Inventário do blockout atual e do que será substituído

O primeiro `index.html` da branch ALAGAESIA é apenas uma maquete técnica para verificar implantação, escala geral, navegação e compatibilidade desktop/mobile. A aprovação do mapa não aprova a qualidade dos elementos.

| Família visual | Estado atual do blockout | Exigência para a versão final |
|---|---|---|
| Solo do vale | Uma textura procedural gerada em canvas sobre uma malha | Materiais PBR escaneados, variação por superfície, altitude e inclinação, mistura sem padrão repetido |
| Caminhos | Faixas geométricas planas | Terra compactada, cascalho, marcas de passagem, bordas irregulares e transição para o terreno |
| Capim seco | Instâncias geométricas muito simples | Tuft assets com alpha/PBR, variação de espécie, densidade, altura, vento e LOD |
| Árvores | Troncos e copas geométricas de baixa complexidade | Modelos botânicos convincentes, casca/folhas detalhadas, espécies e silhuetas variadas, LOD e impostores de alta qualidade |
| Rochas e escarpas | Icosferas e uma parede de terreno simplificada | Modelos escaneados próximos, malha de rocha com displacement/normal, camadas geológicas, erosão e transição à distância |
| Anora | Faixa de água plana | Shader de água, transparência/reflexo, variação de profundidade, pedras submersas, margens e espuma localizada |
| Cataratas | Plano com textura procedural | Cortina de água volumétrica/animada, quedas secundárias, espuma, névoa e rocha molhada |
| Casas | Toras cilíndricas simples e telhados em caixas | Construção de troncos com entalhes/juntas, beirais, estrutura de telhado, telha de madeira ou palha com espessura, portas/janelas/varandas reais |
| Comércio e oficinas | Edifícios genéricos muito semelhantes | Silhuetas próprias e objetos funcionais para taverna, açougue, forja e tanoaria |
| Chaminés e fumaça | Blocos de pedra e esferas translúcidas | Chaminés construídas, fuligem, fumaça volumétrica/sprites suaves e movimento natural |
| Pedras, cercas, lenha e utensílios | Geometria de placeholder | Assets 3D coerentes, dimensões reais, materiais próprios e distribuição funcional |
| Céu, luz e distância | Cores e neblina simples | Céu atmosférico, luz solar, preenchimento, nuvens/HDRI quando adequado, haze em camadas e horizonte rico |
| Eragon / jogador | Ausente no blockout novo; modelo legado é provisório ou depende de serviço externo | Personagem 3D de qualidade, rig, roupa, cabelo, rosto e animações consistentes com a câmera em terceira pessoa |
| Interface e minimapa | HUD técnico temporário | Hierarquia, tipografia, cartografia e indicadores integrados ao mundo final |

Nenhuma das linhas acima deve ser considerada final por existir no protótipo. A mesma exigência de qualidade se aplica aos objetos a poucos centímetros da câmera e à paisagem a quilômetros de distância aparente.

## 3. Qualidade obrigatória por distância

A distância real será afinada após medições no navegador e nos aparelhos-alvo. Estes valores são bandas iniciais de produção, não cânone nem medidas do livro.

### LOD 0 — primeiro plano / personagem (0–20 m)

- Geometria completa para portas, janelas, varandas, troncos, pedras, utensílios e vegetação que o jogador pode observar de perto.
- Materiais PBR com mapas base color, normal, roughness e AO/ARM; displacement somente quando ele produzir silhueta real e couber no orçamento.
- Texturas 2K/4K para superfícies protagonistas, sem depender de mapas 8K indiscriminadamente.
- Bordas, juntas, espessuras, quinas, nós de madeira, rachaduras, pregos, telhas individuais, folhas e lâminas de capim realmente legíveis.
- Sombras de contato e oclusão com controle para não escurecer tudo.
- Eragon deve manter proporção humana, rosto, roupa e silhueta reconhecíveis na câmera terceira pessoa.

### LOD 1 — vila e paisagem próxima (20–80 m)

- Malhas simplificadas, mas com a mesma silhueta, material e iluminação dos objetos principais.
- 1K/2K maps, materiais compartilhados e instancing para grupos repetidos.
- Variação de cor/rotação/escala controlada; nenhuma repetição evidente de casas, árvores, pedras ou telhados.
- Detalhes pequenos passam a normal/roughness map, não desaparecem em blocos monocromáticos.

### LOD 2 — vale intermediário (80–300 m)

- Clusters de vegetação e rocha, meshes combinadas e atlas de materiais.
- Árvores com LODs reais e/ou impostores multiângulo bem integrados; nunca fileiras de cones ou esferas.
- Campos e caminhos mantêm textura, relevo e contorno, sem parecerem manchas planas.
- Montanhas com camadas de malha e material rochoso; a atmosfera deve reduzir contraste com a distância gradualmente.

### LOD 3 — montanhas e horizonte (300 m+)

- Silhuetas de cristas, vales secundários, paredões, manchas de vegetação e variação geológica continuam visíveis.
- Material rochoso com escala coerente e breakup visual, normal/detail maps e haze atmosférico.
- O horizonte não pode virar apenas uma parede triangular ou um gradiente vazio.
- A catarata e a linha do rio precisam permanecer localizáveis na composição panorâmica.

**Regra de continuidade:** a troca de LOD deve preservar volume, cor, sombra e contorno. Nada pode “estourar”, desaparecer ou mudar bruscamente ao andar/virar a câmera.

## 4. Pesquisa inicial de texturas e assets

A Poly Haven foi priorizada para a primeira seleção porque declara que os modelos, texturas e HDRIs disponíveis em seu catálogo são CC0; cada asset continua sujeito à validação de seus próprios formatos, dimensões, peso e adequação. Fonte da política: https://polyhaven.com/pt-BR/license

### Madeira e construção

| Candidato | Uso em estudo | Licença / dados verificados | Decisão técnica preliminar |
|---|---|---|---|
| [Rough Wood](https://polyhaven.com/a/rough_wood) | Veios, rachaduras e variação de troncos/peças de madeira | CC0; material 0,5 m; oferece 1K/2K/4K/8K; pacote completo 60,9 MB | Candidato principal para madeira envelhecida. Usar 2K/4K nas peças principais; variar UV e tonalidade |
| [Weathered Planks](https://polyhaven.com/a/weathered_planks) | Tábuas de varanda, portas, venezianas e cercas | CC0; 2 m; mapas PBR; pacote completo 67,05 MB | Candidato para superfícies planas; não usar como substituto de troncos cilíndricos |
| [Roof Planks](https://polyhaven.com/a/roof_planks) | Madeira de cobertura e tábuas expostas | CC0; 1,5 m; pacote completo 58,45 MB | Candidato para telhado de shingles somente com geometria de peças sobrepostas; a textura sozinha não substitui a espessura das telhas |
| [Riet 01](https://polyhaven.com/a/riet_01) | Palha/reed de telhados | CC0; 2,5 m; 1K/2K/4K/8K; pacote completo 60,01 MB | Candidato para telhado de palha, testando cor, escala e espessura de beiral |

### Solo, caminhos e vegetação seca

| Candidato | Uso em estudo | Licença / dados verificados | Decisão técnica preliminar |
|---|---|---|---|
| [Dirt](https://polyhaven.com/a/dirt) | Terra batida e caminhos | CC0; 2 m; mapas PBR; pacote completo 75,85 MB | Candidato para caminhos e quintais, com marcas e variação geométrica |
| [Dry Ground 01](https://polyhaven.com/a/dry_ground_01) | Solo ressecado e encostas expostas | CC0; 4 m; 1K/2K/4K/8K; pacote completo 82,24 MB | Candidato para trechos mais secos; usar em blend, não em todo o vale |
| [Withered Grass](https://polyhaven.com/a/withered_grass) | Superfície de capim seco/baixo | CC0; 2 m; textura PBR | Candidato para a base dos campos; combinar com tufos 3D, não deixar só um mapa chapado |
| [Rock Ground](https://polyhaven.com/a/rock_ground) | Margens pedregosas e solo exposto | CC0; 1,5 m; mapas PBR; pacote completo 88,62 MB | Candidato para beira do Anora, leitos e trilhas rochosas |

### Rochas e árvores

| Candidato | Dados verificados | Decisão técnica preliminar |
|---|---|---|
| [Rock Moss Set 02](https://polyhaven.com/a/rock_moss_set_02) | CC0; 7 pedras; 58 mil tris no conjunto; pacote 37,16 MB | Bom candidato para rochas de primeiro plano; usar musgo somente em trechos úmidos/sombreados e criar LODs para repetição distante |
| [Pine Tree 01](https://polyhaven.com/a/pine_tree_01) | CC0; 17 milhões de tris; pacote completo 1,31 GB | **Não integrar diretamente**. Pode servir como referência de forma ou fonte para extração/otimização de um LOD, após verificar arquivos individuais |
| [Fir Tree 01](https://polyhaven.com/a/fir_tree_01) | CC0; 8 milhões de tris; pacote completo 956,57 MB | **Não integrar diretamente**. Custo excessivo para a cena inteira; somente estudar redução e variantes LOD |
| [Tree Small 02](https://polyhaven.com/a/tree_small_02) | CC0; 5 milhões de tris; altura 4,6 m; pacote completo 263,02 MB | **Não integrar diretamente**. Adequado apenas como fonte para retopologia/decimação e geração de LODs |

Os modelos de árvores acima são bons exemplos de por que “gratuito e CC0” não significa “pronto para o jogo”. Os números de polígonos/peso impedem seu uso bruto em dezenas de instâncias, especialmente no mobile.

## 5. Direção de construção por família

- **Casas:** arquitetura autoral modular, não uma cabana genérica baixada e duplicada. Variar largura, altura, empena, porch, beiral, chaminé, idade e reparos. Usar toras com juntas de canto visíveis, encaixes e pontas expostas fundamentadas em referências históricas. As construções de madeira do Norsk Folkemuseum são referência de técnica, não modelo para cópia: https://norskfolkemuseum.no/en/setesdal
- **Telhados:** peças reais de palha ou shingles sobre estrutura, com espessura, sombra entre camadas, cumeeira, borda irregular e reparos. Evitar planos inclinados pintados.
- **Solo:** combinar Dirt, Dry Ground, Withered Grass e Rock Ground por superfície, inclinação, distância de caminhos e umidade; adicionar decals de pegadas, marcas de roda e desgaste onde o uso justificar.
- **Vegetação:** usar espécie/silhueta coerente por setor do vale. Criar LOD0/1/2/3. O modelo hero deve ter tronco, galhos, ramos e folhas com escala botânica; o distante pode ser simplificado, mas deve manter a leitura.
- **Rochas e montanhas:** hero rocks de alta qualidade próximos; clusters instanciados em média distância; terreno/rock face texturizado no horizonte. Nada de Icospheres lisas como rocha final.
- **Anora e cataratas:** água com shader, variação de profundidade, reflexão/roughness, bordas com pedras, espuma e névoa. A catarata precisa volume e movimento, não somente uma placa texturizada.
- **Estabelecimentos:** taverna, açougue, forja e tanoaria precisam de formas, objetos e materiais próprios. A função de cada local deve ser legível sem recorrer a letreiros inventados.
- **Fumaça e atmosfera:** partículas/sprites de borda suave, escala variada, vento e dissipação; não esferas visíveis. Haze por distância e céu com gradiente/atmosfera coerente com a hora do dia.
- **Eragon:** a reconstrução de Carvahall deve retomar o personagem jogável em **terceira pessoa como perspectiva padrão**; primeira pessoa pode existir como alternância se mantida. O fallback geométrico simples do build antigo não é o modelo final. Pesquisar modelo rigado/GLB, proveniência/licença, rosto, cabelo, roupas, escala e animações; não aceitar um personagem genérico sem revisão.

## 6. Regras de qualidade e desempenho

- Produção usa assets locais versionados no repositório ou em armazenamento Git LFS quando necessário; nada de hotlink instável para modelos/texturas.
- Usar mapas 4K apenas nos elementos protagonistas em que a resolução realmente aparece; 2K para a maior parte das superfícies próximas; 1K/atlas para LODs.
- Converter texturas de produção para formatos adequados ao runtime (por exemplo KTX2/Basis Universal após validar o pipeline Three.js); reduzir tamanho sem apagar detalhe perceptível.
- Usar GLB/glTF com compressão de malha/textura, materiais compartilhados e instancing, sem transformar todas as formas em caixas ou simplificações geométricas.
- Medir draw calls, triângulos, textura GPU, memória e FPS em desktop e em um dispositivo móvel real; reduzir custo por LOD e não simplesmente desligar todos os detalhes.
- Preservar a mesma composição e conteúdo do mundo em desktop/mobile; apenas qualidade adaptativa de LOD/resolução/sombras e UI pode variar tecnicamente, sem criar uma vila diferente.
- Criar manifest de assets com autor, URL, licença exata, hash, formato, dimensão física, triângulos, textura/resolução, LOD e objeto/família que usa o asset.

## 7. Integração inicial aprovada (2026-11-29)

O usuário aprovou a seleção inicial Poly Haven CC0. O importador reprodutível está em `scripts/import-polyhaven-assets.py`; o workflow `.github/workflows/import-polyhaven-assets.yml` baixa as variantes 2K JPG pela API oficial, confere MD5 e grava os arquivos localmente em `assets/polyhaven/`, além de gerar `assets/polyhaven/manifest.json` com autor, URL, resolução, bytes e hash. O manifesto aprovado de importação está em `assets/import-manifest.json`.

A primeira integração do runtime em `index.html` troca os mapas canvas de madeira, shingles, palha, terra e pedra por mapas locais diffuse, roughness e normal (OpenGL) assim que carregados. O material procedural continua como fallback se algum arquivo não existir. Esta é apenas a primeira camada de materiais: não substitui ainda geometria, árvores, arbustos, rochas hero, água, cataratas, céu, montanhas, horizonte ou Eragon.

**Aprovação não equivale a QA:** o download e a verificação MD5 foram concluídos; a integração só será considerada tecnicamente validada depois que o browser confirmar os 21 mapas locais e os testes desktop/mobile passarem. A inspeção visual de cada família e distância ainda exige revisão do usuário.

## 8. Critérios para uma família ser considerada pronta

Uma família só passa para **REVISADO VISUALMENTE** quando:

1. O usuário aprova as referências/opções apresentadas.
2. O asset real foi obtido da origem verificada e a licença está registrada.
3. Formato, escala, UV, mapas, materiais e LODs são validados.
4. O objeto aparece corretamente em primeiro plano e nas bandas de distância previstas.
5. Não existe repetição óbvia, escala errada, material esticado, textura pixelada ou pop-in evidente.
6. Funciona em desktop e mobile landscape sem falhas de carregamento ou colisão.
7. Há capturas do objeto em contexto e do cenário geral.

## 8. Próximo portão de aprovação

Esta pesquisa documenta candidatos, mas **não autoriza ainda a baixar/integrar todos eles**. Próxima entrega: prancha comparativa por família (madeira/telhados, solo/capim, árvores, rochas, água/escapras, Eragon) com previews reais, orçamento de geometria/textura e decisão recomendada. A integração começa somente depois da aprovação dessa prancha.
