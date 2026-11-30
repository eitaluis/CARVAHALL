# CARVAHALL — reconstrução ELEA

Esta é a nova produção de Carvahall, construída do zero para o mundo explorável ELEA. O conteúdo antigo permanece somente na branch histórica \`legacy-archive\` e não é dependência, referência visual aprovada ou fonte de código/assets.

## Estado atual

- Cena 3D modular integrada pelo contrato ELEA.
- Blockout técnico navegável para testar circulação externa e interna.
- Três casas de teste com interior acessível.
- Forja, Seven Sheaves, açougue e poço em blockout.
- Abertura de porta por interação contextual (E); uma vez aberta, a porta permanece aberta.
- Sentar em cadeiras/bancos e deitar em cama; E novamente levanta o personagem.
- Interações de teste: puxar água no poço, bombear o fole, examinar o balcão e a bigorna.
- Nenhum asset visual final baixado, criado ou aprovado.

## Fonte de runtime

O núcleo compartilhado vive em [ELEA](https://github.com/eitaluis/ELEA). Esta localidade não implementa um segundo personagem, câmera, controlador ou sistema de interação.

## Organização

- \`elea/scene.js\`: adaptador.
- \`elea/modules/settlement.js\`: blockout e registro de pontos/interações.
- \`docs/CANONE.md\`: fatos do livro versus inferência.
- \`docs/INTERACOES.md\`: comportamento interativo solicitado.
- \`assets/manifest.json\`: estado e proveniência dos assets.

## Limite visual importante

Toda a geometria atual é **proxy temporário de blockout**, feita com primitivas Three.js apenas para escala, colisão, circulação, portas e pontos de interação. Não representa arquitetura final, acabamento, materiais, planta canônica ou posição métrica definitiva. Não substituir por modelos finais sem apresentar opções reais e receber aprovação explícita.

## Teste

A cena é carregada pelo index do ELEA. O runtime precisa estar publicado/servido em ambiente HTTP(S); abrir módulos ES diretamente via \`file://\` não é suportado.



## NPCs e população

- [Pesquisa de população de Carvahall](docs/POPULACAO-NPCS.md): cânone, inferências, recorte temporal e proposta de rotinas.
- [Sistema global de NPCs](https://github.com/eitaluis/ELEA/blob/main/docs/SISTEMA-GLOBAL-DE-NPCS.md): runtime compartilhado e regra para todas as localidades habitadas.

A população ainda não foi integrada; modelos, roupas, ferramentas e animações dependem de prévias reais e aprovação explícita.
