# CARVAHALL — reconstrução original para ELEA

Carvahall está sendo reconstruída do zero como localidade independente de ELEA. A branch histórica \`legacy-archive\` fica fora da produção.

## Primeira construção visual

- Cinco casas residenciais construídas com módulos de toras, aberturas reais de porta, janelas, telhados baixos, varandas e chaminés com fumaça.
- Mistura de telhados de palha e shingles.
- Forja de Horst, Seven Sheaves e açougue de Sloan com fachadas identificáveis e interiores contextualizados.
- Poço de Fisk com manivela e balde.
- Palancar Valley: chão de vale, estrada de terra, Anora, catarata distante, encostas, árvores de borda, pedras e vegetação esparsa.
- Interações registradas no runtime global ELEA: abrir porta, sentar, deitar e examinar/usar objetos.
- Telhado da construção ativa é ocultado durante a entrada para permitir visualizar o interior.

## Separação de responsabilidades

- ELEA mantém player, companion, câmera, input, colisão global, interações e HUD.
- Este repositório mantém apenas a paisagem, arquitetura, interiores, materiais locais, objetos, colisores e pontos de interesse.
- Módulos separados: \`materials.js\`, \`landscape.js\`, \`architecture.js\`, \`settlement.js\`.

## Cânone e interpretação

O livro sustenta casas robustas de toras, telhados baixos (palha ou shingles), varandas largas, fumaça de chaminés, povoado remoto, Anora a oeste, forja, taverna, açougue e poço. A posição exata das construções, dimensão dos cômodos, distribuição de móveis, detalhes de portas/janelas, paisagem tridimensional e composição de materiais são interpretação de produção, não coordenadas ou plantas canônicas.

## Estado

Esta é a primeira versão visual construída por geometria modular original em Three.js. Ainda requer abertura real em navegador, inspeção de escala, QA de colisões, teste desktop/mobile e revisão visual. Eragon e Saphira permanecem placeholders temporários do runtime central.
