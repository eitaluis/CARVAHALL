# Estado da reconstrução — 30/11/2026

## Diagnóstico honesto da imagem publicada
A imagem atual mostra somente um blockout técnico cinza, não a vila de Carvahall. Há poucas caixas de teste, três interiores simplificados e uma faixa de estrada/terreno neutra. Não há arquitetura de toras final, telhados, varandas reais, terreno do vale, vegetação, fumaça, rio modelado, cataratas ou população. O elemento de Eragon é um manequim neutro; a forma à direita é apenas marcador geométrico de Saphira. O resultado não pode ser apresentado como Carvahall visualmente construído.

## Implementado (somente protótipo funcional)
- Adaptador de cena local para o runtime ELEA.
- Blockout de três casas genéricas, forja, taverna, açougue e poço.
- Registro de interações de porta, sentar, deitar e examinar/usar objetos.
- Colisores temporários e pontos de interesse.

## Não implementado — construção visual da vila
- Palancar Valley: relevo, encostas, cataratas de Igualda e Anora.
- Casas reconhecíveis de toras com telhados baixos de palha/shingle, varandas e chaminés.
- Fachadas próprias da forja, Seven Sheaves e açougue.
- Interiores acabados e integrados à geometria externa.
- Materiais, iluminação, fumaça, vegetação, estradas/trilhas e props naturais.
- População autônoma e rotinas.
- QA visual e de navegação em desktop/mobile.

## Pesquisa de assets
Ver docs/PESQUISA-ASSETS-ETAPA-01.md. Há candidatos comparados e uma recomendação; nenhum foi aprovado, baixado ou integrado.

## Atores globais
Eragon e Saphira estão atualmente representados por proxies neutros no ELEA. Os modelos antigos da branch de arquivo permanecem excluídos pela regra clean-slate. Novos modelos devem passar por pesquisa, prévia e aprovação no repositório ELEA antes da integração.

## Estado do pipeline
1. [x] Pesquisa canônica inicial.
2. [x] Pesquisa visual/analógica inicial e comparação de opções.
3. [ ] Aprovação de arquitetura/asset pelo usuário.
4. [ ] Integração de assets e construção modular.
5. [ ] Interior, portas e objetos com acabamento final.
6. [ ] NPCs/rotinas.
7. [ ] QA desktop + mobile.
