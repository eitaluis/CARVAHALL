# CARVAHALL — reconstrução original para ELEA

Carvahall está sendo reconstruída do zero como localidade independente de ELEA. A branch histórica \`legacy-archive\` fica fora da produção.

## Primeira construção visual

- Cinco casas residenciais construídas com módulos de toras, aberturas reais de porta, janelas, telhados baixos, varandas e chaminés com fumaça.
- Mistura de telhados de palha e shingles.
- Forja de Horst, Seven Sheaves e açougue de Sloan com fachadas identificáveis e interiores contextualizados.
- Poço de Fisk com manivela e balde.
- Palancar Valley: heightfield irregular com lombadas e depressões suaves, estrada e leito do Anora conformados ao relevo, catarata distante, rochas e transições de floresta.
- Assets ambientais CC0 aprovados: terreno PBR Meadow Ground, bordas Spruce Forest Floor, árvores Norway Spruce, capim Wild Grass Clump e cordilheira Forested Mountain Ridge; modelos usam LOD e URLs versionadas.
- Interações registradas no runtime global ELEA: abrir porta, sentar, deitar e examinar/usar objetos.
- Telhado da construção ativa é ocultado durante a entrada para permitir visualizar o interior.

## Separação de responsabilidades

- ELEA mantém player, companion, câmera, input, colisão global, interações e HUD.
- Este repositório mantém apenas a paisagem, arquitetura, interiores, materiais locais, objetos, colisores e pontos de interesse.
- Módulos separados: \`materials.js\`, \`landscape.js\`, \`architecture.js\`, \`natural-assets.js\` e \`settlement.js\`.

## Cânone e interpretação

O livro sustenta casas robustas de toras, telhados baixos (palha ou shingles), varandas largas, fumaça de chaminés, povoado remoto, Anora a oeste, forja, taverna, açougue e poço. A posição exata das construções, dimensão dos cômodos, distribuição de móveis, detalhes de portas/janelas, paisagem tridimensional e composição de materiais são interpretação de produção, não coordenadas ou plantas canônicas.

## Estado

A primeira versão modular agora combina arquitetura original, terreno irregular e assets ambientais CC0 carregados por GLTFLoader/KTX2Loader. A abertura real em navegador, inspeção visual do relevo e dos modelos, QA de colisões e teste desktop/mobile continuam pendentes. Eragon e Saphira permanecem proxies técnicos temporários do runtime central.
