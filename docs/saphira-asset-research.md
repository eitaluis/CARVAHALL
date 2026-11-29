# Saphira — pesquisa de asset, cânone e montaria

**Projeto:** CARVAHALL — Palancar Valley  
**Data da pesquisa:** 29/11/2026  
**Estado:** pesquisa técnica feita; asset ainda não inspecionado visualmente dentro do projeto; nenhuma criatura ou interação foi publicada nesta fase.

## 1. Regra de cânone

### CÂNONE — livro e autor
- Saphira é uma dragão quadrúpede com duas asas, não um wyvern de duas pernas.
- O corpo é coberto por escamas azul-safira; Christopher Paolini explica que a cor deve refratar a luz como pedras preciosas.
- A descrição inicial do livro aponta cabeça aproximadamente triangular, duas pequenas presas superiores brancas, garras marfim ligeiramente serrilhadas, pequenas espinhas dorsais que seguem da cabeça até a cauda, olhos azul-gelo e asas apoiadas por dedos ósseos.
- A base do pescoço tem uma concavidade atrás das espinhas, onde Eragon se segura na primeira experiência de voo.
- Saphira é inteligente, independente, leal, corajosa e gentil com Eragon; a presença dela não deve ser apenas a de um veículo sem personalidade.

### ADAPTAÇÃO DE JOGABILIDADE
A Saphira em Carvahall, já grande o bastante para transportar Eragon, antecipa a cronologia do primeiro romance. No início, ela ainda não tem tamanho ou força para carregar o cavaleiro. A versão montável será explicitamente uma adaptação de gameplay, sem alterar a cronologia declarada do livro.

### SELA
A sela descrita por Brom não é uma sela equestre comum. A referência textual é uma peça de couro acolchoada, com três partes costuradas, alça/argola frontal que abraça uma espinha do pescoço, faixas largas ao redor do ventre e passagens para as pernas que funcionam como estribos. A posição do cavaleiro fica atrás da base do pescoço, entre as espinhas dorsais. O modelo deve respeitar a anatomia da criatura e não atravessar as espinhas.

**Passagens de referência em Eragon, PDF enviado pelo usuário:** descrição da jovem Saphira e anatomia (pp. 25–26), primeiro voo e apoio na espinha (pp. 43–44), descrição da sela de Brom (pp. 64–65).

## 2. Requisitos para o asset

O arquivo final precisa cumprir todos os critérios abaixo antes de ser integrado:

- GLB/glTF com esqueleto e animações embutidas.
- Quatro patas independentes e duas asas articuladas, cada asa com dedos/membranas que deformem.
- Cauda longa com segmentos articulados.
- Rig com pescoço e mandíbula; espinhas não devem deformar como tentáculos.
- Materiais PBR que permitam uma superfície azul-safira e variação especular fina; escamas legíveis sem brilho metálico excessivo.
- Escala realista configurável, com espaço para o corpo e Eragon sentado.
- Animações separadas para repouso, caminhada, decolagem, voo batido, planar, pairar, curvas/rolagem, pouso e reação.
- Licença clara e permissão de incorporação num jogo publicado no GitHub Pages.
- O asset deve ser inspecionado em repouso, frente, perfil, costas e durante voo antes de aprovação.

Não aceitar:
- Wyvern (duas pernas + duas asas usadas como membros dianteiros).
- Dragão low-poly, blocado ou com aparência de mascote.
- Modelo estático sem rig.
- Texturas com tema de fogo, metal negro ou emissivos fortes que exijam reconstrução excessiva.
- Modelo que não comporte sela/cavaleiro sem atravessar o corpo ou as espinhas.

## 3. Shortlist de assets

### A. Primeira opção técnica — AFK.ai Sample Dragon
**Página:** https://afk.ai/auto-rig/dragon  
**GLB:** https://afk.ai/auto-rig-models/dragon.glb

- Amostra GLB publicada com 2,3 MB, 100 articulações e 19 animações.
- O template de esqueleto é explicitamente para quatro patas, duas asas, chifres e cauda longa; cada asa tem braço de cinco ossos e cinco dedos de membrana, e a cauda tem seis segmentos.
- Inclui Fly Flap, Fly Glide, Idle, Walk, Fly Hover, Fly Glide Left/Right, Roar, Fire Breath, Tail Swipe, Bite, Death, Dive Attack, Hit, Land, Perch, Sleep Curled, Take Off e Wing Shield.
- A amostra é declarada CC0, inclusive para uso comercial.

**Limitação decisiva:** a ficha técnica confirma a anatomia e as animações, mas a aparência da amostra ainda não foi inspecionada no CARVAHALL. Ela é uma base de rig/voo pronta, não uma garantia de que o rosto, a cabeça, as proporções e as cores já correspondam a Saphira. A amostra precisará de revisão visual e possível retheme para azul-safira.

**Estado:** candidata prioritária para o primeiro teste visual por ser grátis, leve, GLB e ter o conjunto de voo mais completo encontrado. Não aprovada como modelo final até inspeção real.

### B. Alternativa azul pronta — 3DDisco Realistic Blue Dragon
**Página:** https://3ddisco.itch.io/realistic-blue-dragon-animated-low-poly-3d-model

- GLB incluído; rig e 16 animações.
- Idle, Talk, Walk, TakeOff, IdleFlying, Fly, Glide, Land, FireFlying, FireStanding, Attack, Dive, Defend, GetHit, Sleep e Death.
- 38.550 polígonos, 36.013 vértices, texturas PBR 4K.
- A aparência já é azul, mas a ilustração do produto mostra peito/pescoço muito claros, cristas ciano e espinhos bastante marcados.
- Preço publicado na data da pesquisa: US$ 129,99.

**Estado:** opção tecnicamente completa, porém cara e visualmente estilizada. Não comprar nem incorporar sem autorização explícita.

### C. Alternativa de baixo custo — Fire Dragon, cerberies3D
**Página:** https://cerberies3d.itch.io/fire-dragon

- GLB com texturas e sete animações; corpo quadrúpede; 47 ossos e 63.214 triângulos.
- Idle, Walk, TakeOff, Fly, Land, FireBreath e FlyFire.
- Escala real publicada de aproximadamente 9,8 m do focinho à cauda.
- O controlador incluído é para Unity; no CARVAHALL, somente o GLB e as animações podem ser usados diretamente, e a lógica de voo precisaria ser refeita em Three.js.
- O modelo é vermelho/fogo, não Saphira. Exigiria retheme integral das texturas e não tem clips próprios de planar, pairar ou curvas.
- Preço publicado na data da pesquisa: promoção a partir de US$ 0,39; licença permite modificar e usar em jogos pessoais/comerciais, mas proíbe redistribuir os arquivos do asset.

**Estado:** backup barato, não a recomendação principal.

### D. Alternativa adicional — Emperor's War-mount, Literock Studios
**Página:** https://literock-studios.itch.io/emperors-war-mount

- GLB/FBX, 55 ossos, 16 animações, 4 LODs, materiais PBR 4K e envergadura de 9,8 m.
- Inclui takeoff, hover, flight, glide, bank left/right e land.
- A aparência é de dragão de guerra com armadura negra e brasas emissivas no peito e na garganta; não corresponde à paleta serena azul-safira de Saphira.
- Preço publicado na data da pesquisa: US$ 15 em promoção.
- Licença permite modificar e usar em jogos, mas não redistribuir o asset.

**Estado:** tecnicamente interessante; descartado como primeira opção visual.

### E. Não recomendado para a câmera deste projeto — Fantasy Creatures (CC0)
**Página:** https://algumacoisaqq.itch.io/fantasy-creatures-wolf-giant-rat-spider-wasp-centipede

O dragão possui quatro pernas e duas asas, 14 animações e textura pintada 4K. Entretanto, o pacote é distribuído como exportações e cenas Unity, sem GLB pronto, tem 298 MB, não fornece assento/cavaleiro e o próprio autor o direciona a câmera top-down, avisando que close-ups revelam a resolução pintada. O estilo e o uso de câmera não correspondem à apresentação naturalista em terceira pessoa de CARVAHALL.

## 4. Interação e compatibilidade com CARVAHALL

### Compatível como referência técnica — threejs-procedural-animals
**Repositório:** https://github.com/majidmanzarpour/threejs-procedural-animals  
**Licença:** MIT  
**Compatibilidade declarada:** Three.js r160+; ES modules.

A biblioteca não contém dragão. Ela fornece, porém, um contrato de pontos de encaixe por osso (motion.attachments), inclusive o ponto seat e estribos do cavalo. É uma referência útil para implementar um riderSocket em Saphira. Não será adicionada como dependência apenas para montar Saphira; usar o padrão de attachment é mais leve e não exige substituir o jogador atual.

### Não integrar — XR Publisher
**Página:** https://www.npmjs.com/package/@antpb/xr-publisher

Tem um bloco pronto com interação E para montar/desmontar e opção de veículo flying. Mas requer React e Three.js >= 0.170, enquanto CARVAHALL usa HTML estático e Three.js 0.160; a licença é GPL-3.0-only. Importar o framework alteraria a arquitetura e o licenciamento do projeto. Não é um encaixe adequado.

### Não integrar diretamente — three-player-controller
**Repositório:** https://github.com/hh-hang/three-player-controller

É MIT e aceita Three.js >= 0.159, mas a implementação documentada de veículos depende de chassi e quatro rodas. Tem controles de voo e câmera, mas não fornece um sistema pronto de sela/assento de criatura. Pode ser referência de controles, não dependência para Saphira.

## 5. Plano de integração em CARVAHALL

### Módulos propostos
- js/09-saphira-model.js: carregar o GLB, verificar malha, escala, ossos e clipes; normalizar materiais; construir os anchors e a sela.
- js/10-saphira-interaction.js: proximidade, prompt de montar, transições de subida/descida, sincronização de Eragon com o ponto de assento.
- js/11-saphira-flight.js: estados e movimento aéreo, colisões, altitude, velocidade, curvas, planar, pouso e câmera montada.

Apenas depois de o asset real estar no repositório, esses módulos podem ser ativados pelo bootstrap do HTML. Não criar um dragão procedural substituto se o GLB falhar.

### Estados e interação
1. **Grounded / idle:** respiração, olhar, pequenas mudanças de peso, movimento suave da cauda e asas.
2. **Approach:** Eragon aproxima-se; a tecla E só é exibida dentro do raio de interação.
3. **Mount:** Saphira abaixa o corpo; Eragon sobe e é conectado a um riderSocket entre a base do pescoço e as espinhas dorsais, sobre a sela. O sistema de movimento a pé é suspenso.
4. **Takeoff:** animação de preparação, impulso das patas e transição para voo.
5. **Flight:** WASD orienta e acelera; a câmera acompanha a direção; Space ganha altitude/batida de asa; Ctrl desce; Shift mergulha/acelera. Curvas inclinam o corpo e as asas.
6. **Landing:** Saphira aproxima-se do terreno, alinha as patas, executa o clipe de pouso e devolve o controle a Eragon.
7. **Dismount:** E desmonta somente quando Saphira está no chão e imóvel o suficiente.

### Animação de Eragon montado
O GLB local de Eragon em CARVAHALL atualmente valida apenas os clipes idle, walk, run e jump. Não há clipe de montaria confirmado. A pose montada precisa ser construída/retargetada e validada: quadril apoiado na sela, pernas envolvendo os flancos sem atravessar as asas, tronco inclinado de modo natural e mãos próximas da espinha frontal/alça da sela. Não reaproveitar a animação de caminhada como pose de cavalgada.

### Físicas e limites
- A posição do cavaleiro deve derivar do attachment do esqueleto, não de coordenadas fixas em mundo.
- A câmera deve evitar paredes, árvores, escarpa, solo e o próprio dragão.
- O corpo não pode atravessar o relevo; decolagem e pouso devem verificar a altura do terreno.
- Dismount é bloqueado no ar.
- Os controles e HUD deverão ser adaptados também para a tela móvel, preservando a cena desktop.
- Os 19 clipes do asset devem ser mapeados por nome real verificado; não supor nomes diferentes dos existentes.
- Nenhum botão de fogo/ataque é ativado nesta fase: voo e montaria primeiro, combate somente em fase separada.

## 6. Gate de aprovação e testes

Antes de adicionar o GLB ao runtime:
- [ ] abrir o GLB real no Blender/visualizador e examinar frente, perfil, costas e escala;
- [ ] confirmar four legs + two wings e que as asas não são braços dianteiros;
- [ ] conferir mandíbula, cauda, espinhas e membranas;
- [ ] verificar se o corpo pode ser retocado para azul-safira sem perder detalhe;
- [ ] confirmar nomes reais de ossos e clipes;
- [ ] inspecionar a animação de flap, glide, takeoff, hover, land e curvas;
- [ ] posicionar o assento e testar uma pose estática de Eragon antes da montagem animada;
- [ ] validar desktop e mobile landscape, sem regressão da exploração a pé.

Testes automáticos devem comprovar: asset carregado, rig/ossos e clipes encontrados, escala humana/dragão consistente, attachment movendo junto ao osso, ciclo montar/desmontar no solo, ciclo decolagem/voo/pouso, bloqueio de desmontagem no ar, colisões com terreno/edifícios e ausência de erros fatais.

## 7. Referências

- Christopher Paolini, Eragon, PDF fornecido pelo usuário, pp. 25–26, 43–44 e 64–65.
- Christopher Paolini, “Why & How I Began Writing About Dragons”: https://www.paolini.net/wp-content/uploads/2016/06/Why-How-I-Began-About-Dragons.final_.pdf
- AFK.ai Dragon Auto-rig: https://afk.ai/auto-rig/dragon
- threejs-procedural-animals: https://github.com/majidmanzarpour/threejs-procedural-animals
- XR Publisher: https://www.npmjs.com/package/@antpb/xr-publisher
- 3DDisco Blue Dragon: https://3ddisco.itch.io/realistic-blue-dragon-animated-low-poly-3d-model
- cerberies3D Fire Dragon: https://cerberies3d.itch.io/fire-dragon
- Literock Studios Emperor's War-mount: https://literock-studios.itch.io/emperors-war-mount
- Fantasy Creatures CC0: https://algumacoisaqq.itch.io/fantasy-creatures-wolf-giant-rat-spider-wasp-centipede
