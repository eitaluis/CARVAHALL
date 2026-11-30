# Saphira — pesquisa de asset, cânone e montaria

**Projeto:** CARVAHALL — Palancar Valley  
**Data da pesquisa:** 29/11/2026  
**Estado:** seleção reaberta após rejeição visual da primeira amostra. O módulo experimental js/09-saphira.js foi preservado como rascunho, mas foi desconectado de index.html; nenhum dragão está ativo no runtime.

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

### A. Primeira opção técnica anterior — AFK.ai Sample Dragon (REJEITADA VISUALMENTE)
**Página:** https://afk.ai/auto-rig/dragon
**GLB:** https://afk.ai/auto-rig-models/dragon.glb

- A página oficial atual informa 100 articulações e 4 animações: Fly Flap, Fly Glide, Idle e Walk. A descrição anterior de 19 animações estava incorreta e foi corrigida.
- A estrutura de rig é adequada em termos anatômicos (quatro patas, duas asas articuladas e cauda segmentada), e a amostra tem licença CC0.
- O usuário rejeitou a aparência apresentada; esta amostra não deve ser reutilizada como Saphira.

**Estado:** descartada como escolha visual; não carregada pelo runtime.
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
- Os clipes do asset aprovado devem ser mapeados pelos nomes reais verificados; não presumir animações de voo, pouso ou curvas que não estejam no arquivo.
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

## 8. Reavaliação visual e nova shortlist (29/11/2026)

A aparência anterior foi rejeitada. A seleção deve priorizar a anatomia de Saphira no primeiro livro, silhueta alongada, textura de escamas, cabeça triangular, olhos azul-gelo, espinhas finas e asas com dedos ósseos. A cor precisa ler como azul-safira mineral, e não como gelo, metal, fogo ou criatura de mascote. A compatibilidade técnica é um requisito, mas não substitui a aprovação visual.

### A. Melhor opção gratuita com GLB e rig — Ice Dragon, vinish.dev
**Página:** https://vinish.dev/free-3d-models/dragons
**GLB direto:** https://vinish-models.pages.dev/dragons/ice-dragon.glb

- Dragão ocidental quadrúpede, paleta azul-clara, 65.600 triângulos e cerca de 2,9 MB.
- GLB com esqueleto e cinco clipes; o catálogo informa o conjunto Idle, Walk, Fly, Roar e Attack para os dragões alados, incluindo mandíbula e asas com dedos articulados.
- CC BY 4.0: uso comercial e alterações permitidos, com crédito obrigatório a vinish.dev.
- O visual disponível tem coroa/cristais de gelo, asas congeladas e uma clava cristalina na cauda. Esses elementos afastam a criatura da Saphira literária e exigiriam remodelagem/remoção, não apenas trocar a cor.

**Avaliação:** melhor caminho gratuito e mais direto para um primeiro teste Three.js, mas ainda não aprovado visualmente. É preciso carregar o GLB real e examinar cabeça, rig, asa, mandíbula, cauda e materiais antes de decidir.

### B. Melhor silhueta azul de quatro patas — The Dragon, HiepVu / Ngchipv
**CGTrader:** https://www.cgtrader.com/3d-models/animal/other/the-dragon-4-legs-2-wings-dragon-ngchipv
**ArtStation:** https://www.artstation.com/marketplace/p/zwgoy/the-dragon-4-legs-2-wings-dragon-ngchipv

- O autor informa quatro pernas, duas asas e cinco variantes de cor, incluindo Light Blue.
- 13 animações: Idle, Idle 2, Walk, Roar, Attack, Breath Atk, Fly, Fly 2, Fly Glide, Fly Atk, Fly Breath Atk, Fly Landing e Die.
- A versão animada tem cerca de 10.618 vértices e 21.907 triângulos, um material PBR e topologia descrita como subdivisível.
- A listagem da CGTrader anuncia FBX, Blender, Maya, OBJ e Substance Painter; o FBX listado tem aproximadamente 35,4 MB. Não oferece GLB pronto.
- Preço consultado: cerca de US$ 37 na CGTrader; licença Royalty Free.
- A prévia tem corpo/escamas mais naturalistas e a variante azul-clara aproxima-se da paleta. Em contrapartida, o modelo animado é low-poly e a silhueta/ornamentos ainda precisam ser avaliados contra o livro.

**Avaliação:** candidato visual interessante, mas exige comprar, converter FBX para GLB e verificar rig/clipes em Blender antes de integração. Não comprar sem autorização explícita.

### C. Melhor pacote pronto de animações — Realistic Blue Dragon, 3DDisco
**Página:** https://3ddisco.itch.io/realistic-blue-dragon-animated-low-poly-3d-model

- GLB/GLTF, rig e 16 animações: Idle, Talk, Walk, TakeOff, IdleFlying, Fly, Glide, Land, FireFlying, FireStanding, Attack, Dive, Defend, GetHit, Sleep e Death.
- Cerca de 38.550 polígonos, 36.013 vértices e mapas PBR 4K de cor, metallic, AO, roughness e normal.
- Preço consultado: US$ 129,99.
- A prévia já é azul e mostra quatro membros e duas asas, mas a criatura é mais encorpada, com peito muito claro e cristas ciano; a aparência é mais estilizada do que a descrição de Saphira.

**Avaliação:** a opção mais completa tecnicamente para montaria/voo, mas cara e com risco de reprovação estética. Não comprar sem autorização explícita.

### D. Referências que não entram como modelo final
- **Ashfen Dragon / Asset Yard:** GLB gratuito para jogo, quadrúpede, duas asas, 39.634 triângulos e 39 juntas; ainda sem animações. Pode ser referência técnica de rig, mas exige criar todos os movimentos e não está aprovado visualmente. https://assetyard.dev/samples/
- **Dragons and Wyverns / 3DAssets.dev:** pack CC0 com dragões adultos e juvenis em poses, mas sem rig, skinning ou animação. Útil para escala/pose, não para uma montaria animada. https://3dassets.dev/packs/dragons-and-wyverns
- **Ashwing Drake Lite:** excluído por ser wyvern — duas pernas e asas usadas como membros dianteiros —, incompatível com a anatomia canônica de Saphira. https://literock-studios.itch.io/ashwing-drake-lite
- Modelos de Saphira destinados à impressão (STL/OBJ) não são automaticamente assets de jogo: sem esqueleto, pesos de pele e animações, exigiriam reconstrução completa; versões baseadas no filme também não substituem a descrição do romance.

### Comparação resumida

| Candidato | Aparência | Rig/animações | Formato | Custo/licença | Principal bloqueio |
|---|---|---|---|---|---|
| vinish.dev Ice Dragon | Azul, mas com gelo/cristais | Rig + 5 clipes | GLB | Gratuito, CC BY 4.0 com crédito | Remodelar coroa e cauda |
| HiepVu / Ngchipv | Azul-claro; corpo alongado | Rig + 13 clipes | FBX/Blend | ~US$ 37, Royalty Free | Low-poly e conversão |
| 3DDisco Blue Dragon | Azul, encorpado/estilizado | Rig + 16 clipes | GLB | ~US$ 129,99 | Visual e preço |
| Asset Yard Ashfen | Aparência ainda a inspecionar | Rig, sem clipes | GLB | Free pack; confirmar termos | Criar animações |

**Recomendação de triagem:** testar primeiro o GLB de vinish.dev porque permite uma inspeção real sem compra e entra diretamente no Three.js; em paralelo, usar HiepVu/Ngchipv como comparação visual de anatomia e superfície. Se os dois falharem no padrão naturalista, não forçar nenhum: procurar outro asset ou planejar remodelagem/rig dedicado.

### Decisão e gate
Nenhum dos candidatos acima está aprovado. A sequência obrigatória é: (1) visualizar o GLB real em frente, perfil e costas; (2) validar quatro patas + duas asas independentes, dedos/membranas, cauda, mandíbula e ossos; (3) reproduzir azul-safira e remover adornos incompatíveis; (4) verificar cada clip pelo nome real; (5) posicionar a sela conforme Brom; (6) conferir desktop e mobile; (7) só então pedir aprovação visual para ativar o modelo no jogo.

## 9. Verificação adicional de loja e licença (30/11/2026)
A ficha atual da CGTrader mostra preço unitário de US$ 37 e identifica a licença como Royalty Free; a ficha da ArtStation mostra US$ 39 e descreve a Standard Use License como um projeto comercial, até 2.000 vendas ou 20.000 visualizações. As duas páginas descrevem o mesmo autor e o mesmo conjunto de 13 animações, mas a condição comercial não deve ser tratada como idêntica sem confirmar a página de checkout e o arquivo/licença efetivamente fornecidos. A listagem classifica a versão animada como low-poly (10.618 vértices e 21.907 triângulos).

**Decisão:** manter HiepVu/Ngchipv como referência visual preferida pelo usuário; não comprar nem integrar antes de confirmar a licença final, inspecionar a versão azul animada em alta resolução e verificar se a silhueta low-poly pode ser suavizada sem destruir a leitura das escamas e a topologia do rig.


## 10. Fire Dragon — inspeção do GLB enviado e integração experimental (30/11/2026)

**Autor e página:** https://vinish.dev/free-3d-models/dragons  
**Origem pública do GLB:** https://vinish-models.pages.dev/dragons/fire-dragon.glb  
**Arquivo recebido nesta conversa:** `fire-dragon.glb` (3.171.604 bytes)

### Inspeção direta do arquivo
O arquivo recebido foi lido como glTF 2.0 binário válido. A inspeção do JSON interno confirmou:
- Uma malha skinned com 9 primitivas de material.
- Um esqueleto com 55 joints/ossos, incluindo `Head`, `Jaw`, `Tail1`–`Tail7`, quatro cadeias de patas e duas cadeias de asas com dedos articulados.
- Cinco clipes presentes com os nomes exatos `Idle`, `Walk`, `Fly`, `Roar` e `Attack`.
- Texturas separadas para escamas, placas, membranas, chifres e olhos; mapas normais para escamas, placas, membranas e chifres.
- Materiais PBR separados: Scales, Plates, Membrane, Horn_Dark, Claw, Spike, Tooth, Tongue e Eye_Fire.

### O que a integração faz
- Reaproveita o módulo de montaria/voo já existente, substituindo a origem AFK.ai pelo CDN oficial do Fire Dragon.
- Recolore os materiais com tonalidades azul-safira, azul mais profundo nas membranas, placas azul-claras, garras e dentes em marfim e olhos azul-gelo.
- Mantém os mapas normais e as texturas de superfície para preservar relevo e leitura das escamas.
- Mapeia os nomes reais dos cinco clipes; quando o controlador pede decolagem, planar, pairar ou pouso, reutiliza `Fly` como ciclo de asas porque o GLB não contém clipes separados para esses estados.
- Mantém a interface e os controles de montaria em desktop e mobile, sem alterar o personagem Eragon.

### Limites ainda não validados
O arquivo foi armazenado em `assets/dragons/fire-dragon.glb` pelo workflow de cache do repositório. O workflow baixou a cópia do CDN do autor e validou o mesmo SHA-256 do arquivo enviado pelo usuário (`63e30802e2f83e51e7133a9e99fc17907319bcdaa411d04e95677e92c1898705`), além do cabeçalho e comprimento GLB. O runtime agora tenta primeiro o arquivo local do GitHub Pages e mantém o CDN oficial como fallback. O carregamento local, escala visual em cena, pose da sela e qualidade estética da recoloração ainda precisam de teste em navegador. A recoloração de material é experimental; a aparência final de Saphira ainda depende de aprovação visual do usuário.

### Licença e atribuição
O catálogo do autor declara CC BY 4.0. Crédito no projeto: **"Fire Dragon" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0; recoloured/modified.** A atribuição deve permanecer nos créditos do jogo.

### Gate seguinte
- [x] Armazenar no repositório o GLB verificado, com SHA-256 idêntico ao arquivo enviado.
- [ ] Confirmar o carregamento do GLB local no GitHub Pages em desktop e iOS.
- [ ] Capturar frente, perfil, costas e close da cabeça/olhos em execução.
- [ ] Ajustar a escala, orientação e posição da sela com base na silhueta real.
- [ ] Testar montagem, caminhada, decolagem, voo, descida e pouso.
- [ ] Validar mobile landscape e desktop; conferir desempenho e colisões.
- [ ] Solicitar aprovação visual antes de considerar Saphira concluída.

## 10. Integração técnica do modelo enviado e escala adulta (30/11/2026)

O GLB enviado pelo usuário (assets/dragons/fire-dragon.glb) permanece como base técnica do protótipo. A versão atual usa o arquivo local do repositório, mantém os cinco clipes originais (Idle, Walk, Fly, Roar, Attack) e não declara animações inexistentes de decolagem, planar ou pouso.

### Referência de tamanho adulto

- Christopher Paolini respondeu que Saphira, ao final de Inheritance, é maior que a maioria das casas comuns: https://www.paolini.net/2015/10/29/qas-saphiras-size/
- A enciclopédia oficial de Alagaësia informa que a envergadura de um dragão adulto pode chegar a 100 pés (aprox. 30,48 m): https://www.paolini.net/2017/06/05/encyclopedia-alagaesia-dragons/

A implementação usa 30,48 m como alvo técnico de envergadura adulta para a base 3D. Isso é uma decisão de escala para o jogo, não uma medida exata publicada para Saphira. A escala adulta substitui o antigo comprimento de 9 m.

### Correções da integração

- [x] Aumentar a escala do GLB para a referência adulta, mantendo a mesma escala em desktop e mobile.
- [x] Retunar os materiais de escamas e membranas para azul-safira visível; olhos azul-gelo, placas claras e garras/dentes marfim.
- [x] Evitar que o dragão receba a sombra estática da cena calculada antes do carregamento do GLB.
- [x] Calcular a sela e o rider socket a partir da vértebra dorsal do rig, atrás da base do pescoço.
- [x] Redimensionar o assento para um cavaleiro humano; as barrigueiras passam a envolver o tórax em vez de pender como aros isolados.
- [x] Acrescentar teste de envergadura adulta e de vínculo entre Eragon e o socket da sela.

### Limitações ainda abertas para inspeção visual

- [ ] Confirmar visualmente no desktop e no iPhone que as escamas aparecem azul-safira e que as membranas não ficam negras.
- [ ] Confirmar se a sela encosta no dorso sem atravessar as espinhas.
- [ ] Avaliar a pose montada. O asset de Eragon não tem animação específica de cavalgada; a pose atual é uma adaptação do idle e ainda pode exigir ajuste de quadril, joelhos, pernas e braços.
- [ ] Avaliar proporção visual da envergadura e comprimento no cenário de Carvahall; os 30,48 m são referência de implementação, não uma medida canônica exata de Saphira.
- [ ] Testar decolagem, voo, pouso e desmontagem após validação do encaixe visual.
