# Estado de Carvahall — 30/11/2026

## Diagnóstico e evolução
A captura anterior mostrava um blockout cinza de caixas. Essa versão foi substituída por uma primeira construção visual original, modular e própria de Carvahall.

## Construído nesta etapa
- 5 residências baixas de toras com variação de telhado de palha/shingles.
- Varandas, pilares, corrimãos, degraus, portas com folhas móveis, batentes, janelas com caixilhos e chaminés.
- Interior de cada casa com piso de tábuas, lareira, mesa, cadeira, cama, prateleira e baú.
- Fachada e interior próprios para forja, Seven Sheaves e açougue.
- Fole, bigorna, recipiente de têmpera, rack de ferramentas, balcão, mesas, lareira e área dos fundos.
- Poço com manivela e balde.
- Terreno ondulado de Palancar Valley, caminho rural, curso do Anora, catarata distante, encostas, árvores, pedras e capim.
- Materiais procedurais de madeira, shingles, palha, terra e chão.
- Módulos separados por materiais, paisagem, arquitetura e orquestração.

## Cânone versus interpretação
Cânone: casas robustas de toras, baixas, com palha ou shingles, varandas largas e fumaça; Carvahall fica perto das Cataratas de Igualda, em Palancar Valley; Anora atravessa o vale; forja, taverna, açougue e poço aparecem no texto.
Interpretação: posição e dimensões dos edifícios, número de residências, plantas internas das casas genéricas, disposição do povoado, relevo procedimental, vegetação e composição de materiais.

## Ainda pendente
- QA visual real no navegador (desktop e mobile).
- Ajustar escala, câmera, colisão das paredes/portas/móveis e circulação interior.
- Rever transição de telhado/parede ao entrar, caso a câmera ainda fique obstruída.
- Adicionar variantes de edifício e props após novas referências.
- Testar e ajustar o roster autônomo de Carvahall já exposto ao runtime global ELEA; os corpos atuais são proxies cinza temporários e aguardam assets/aprovação visual.
- Arte final de Eragon e Saphira; os placeholders globais ainda não são os personagens finais.

## Asset gate
A direção arquitetônica original foi aprovada pelo usuário. A construção procedural continua sendo original. Cinco assets ambientais Tevy CC0 foram aprovados e integrados por URLs HTTPS versionadas/pinned; os binários permanecem hospedados na origem e não foram copiados para o repositório. O GLB Wooden Log Cabin da Mint permanece apenas pesquisado; não integra o cenário.


## Atualização — terreno irregular e assets ambientais (30/11/2026)

### Implementado no código
- A população do primeiro livro foi exposta em `npcPopulation` e conectada ao runtime autônomo compartilhado de ELEA. Horst, Albriech, Baldor, Sloan, Katrina, Morn, Gertrude, Elain, Gedric e moradores anônimos usam rotas locais; a aparência atual continua em proxies técnicos cinza.
- O heightfield de Palancar foi ampliado para 280 × 320 m e recebeu ondulações de múltiplas frequências, lombadas suaves, depressões e elevação progressiva nas bordas.
- O leito do Anora recebe uma depressão longitudinal; a estrada e o curso d'água continuam acompanhando a amostragem do relevo.
- Casas, pisos, paredes, telhados, portas, chaminés, fole, poço, assentos, camas e âncoras/pontos de interação passaram a receber a elevação local.
- O runtime compartilhado ajusta a altura de Eragon ao terreno a cada quadro quando está no chão; o salto usa a altura local como plano de aterrissagem. O placeholder de Saphira também é posicionado sobre o chão.
- Criado `elea/modules/natural-assets.js` com Three.js r160 GLTFLoader, KTX2Loader, Basis e MeshoptDecoder.
- Integrados por URLs versionadas/pinned os assets CC0 aprovados: Norway Spruce, Wild Grass Clump, Meadow Ground, Spruce Forest Floor e Forested Mountain Ridge.
- Materiais PBR utilizam mapas 1K; árvores e capim usam LOD por distância, com LOD0/1/2 no desktop e LOD1/2 no mobile; a cordilheira usa LOD2.
- Os materiais/vegetação procedurais anteriores permanecem como fallback quando a origem remota falhar.

### Limites de cânone
As ondulações, alturas e depressões são interpretação de produção para dar forma caminhável ao vale. O livro não fornece levantamento topográfico métrico nem coordenadas exatas. O curso do Anora, o vale, as cataratas e o caráter rural seguem o dossiê de cânone; as dimensões e o perfil de relevo não devem ser tratados como medidas do texto.

### Estado de validação
- [x] Assets aprovados pelo usuário e registrados no manifesto.
- [x] URLs remotas versionadas e loaders adicionados ao código.
- [x] Integração de altura com arquitetura, interações e movimento compartilhado.
- [ ] Abrir no navegador e inspecionar a forma do terreno, encaixe dos modelos e materiais.
- [ ] Testar portas, circulação, salto, colisões e pontos de interação em encostas.
- [ ] Medir download, FPS, memória e estabilidade no desktop e no mobile.
- [ ] Revisar visualmente o resultado final com o usuário.

**Atenção:** commits realizados não comprovam que os arquivos GLB/KTX2 foram carregados pelo navegador. A etapa de QA visual e WebGL permanece aberta.
